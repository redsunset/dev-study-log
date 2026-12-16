---
title: 헤드리스 게임 엔진 + 단방향 흐름 vs MVC / MVVM 비교
date: 2026-12-16
category: Architecture
tags: [Architecture, MVC, MVVM, Flux, React, GameEngine]
summary: WoW 증강 체스(wow-augment-chess)를 구현하며 적용한 순수 함수형 헤드리스 엔진 + React 단방향 데이터 흐름 구조와 MVC/MVVM 패턴의 차이 정리.
status: learning
---

## 1. 배경

`wow-augment-chess`를 React + TypeScript + Vite로 구현하면서 게임 규칙(증강 19종, 보호막, 빙결, 보스 기믹, 2-ply AI)을 UI와 분리해 설계했다. 이 구조가 기존에 정리한 **MVC / MVVM**과 어떻게 다른지 비교해 두었다.

---

## 2. MVC vs MVVM vs 헤드리스 엔진(단방향 흐름)

| 구분 | MVC | MVVM | 헤드리스 엔진 + 단방향 흐름 (Flux/TEA 계열) |
| :--- | :--- | :--- | :--- |
| **핵심 흐름** | User → Controller → Model(수정) → View | View ↔ ViewModel(바인딩) ↔ Model | `State → View → Action → 순수 함수 → 새 State` |
| **상태 변경 방식** | 가변(Mutable) Model 직접 수정 | 반응형 프로퍼티(양방향/관찰 바인딩) | 불변(Immutable) 상태 복제 후 새 스냅샷 반환 |
| **UI 결합도** | Controller가 View를 직접 갱신 | ViewModel은 View를 모름 | `src/game/` 엔진이 React/DOM을 전혀 모름 |
| **적합한 도메인** | 전통적 서버 웹, 단순 CRUD | 폼·대시보드·상태 바인딩이 많은 앱 | 턴제 게임, 시뮬레이터, Undo/리플레이가 필요한 앱 |

---

## 3. `wow-augment-chess`에서의 계층 매핑

1. **도메인/엔진 계층 (`src/game/`)** — MVC의 Model에 해당하되 **순수 함수형**으로 구성
   * `types.ts`: `GameState`, `Piece`, `TileHazard` 등 상태 스키마
   * `data.ts`: 진영·보스·증강 19종을 선언적 데이터 테이블로 분리 (Data-Driven)
   * `engine.ts`: `applyMove(state, ...)`처럼 원본을 변경하지 않고 새 `GameState`를 반환
   * `ai.ts`: 엔진의 `getLegalMoves`, `applyMove`를 그대로 호출해 2-ply 탐색 수행
2. **상태 컨테이너 (`src/App.tsx`)** — Controller / ViewModel 역할 일부
   * `phase` (`faction_select` → `augment_draft` → `battle`)와 `gameState`를 단일 진실 공급원(Single Source of Truth)으로 관리
   * `useEffect`로 `turn === 'boss'` 전이를 감지해 AI 턴 실행
3. **프레젠테이션 (`src/components/`)** — 순수 View
   * `ChessBoard`, `AugmentModal`, `FactionSelect`는 props로 받은 상태를 그리기만 하고 클릭 이벤트를 콜백으로 전달

---

## 4. 체스·AI 게임에서 불변 헤드리스 엔진이 유리한 이유

* **안전한 AI 탐색**: `ai.ts`가 수십 개의 후보 수를 시뮬레이션할 때, 가변 모델이었다면 매번 `undoMove()`를 구현해야 한다. 불변 상태 전이에서는 `applyMove(state, ...)` 호출만으로 원본 훼손 없이 미래 상태를 평가할 수 있다.
* **빠른 단위 테스트**: 브라우저나 컴포넌트 렌더링 없이 Vitest로 규칙·증강·AI를 밀리초 단위로 검증할 수 있다.
* **확장 시 고려점**: 증강이 20종 안팎일 때는 엔진 내부 조건 분기로 충분하지만, 수십~백여 종으로 커지면 `onMove` / `onCapture` / `onTurnStart` 같은 **훅 기반 전략 패턴(Strategy / Plugin Registry)** 으로 분리하는 것이 유지보수에 유리하다.
