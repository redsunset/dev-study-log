---
title: 아키텍처 패턴 비교: MVC vs MVVM vs 헤드리스 엔진
date: 2026-12-16
category: Architecture
tags: [Architecture, MVC, MVVM, Flux, Vue3, React, GameEngine]
summary: MVC, MVVM, 불변 헤드리스 엔진(단방향 흐름)의 핵심 차이와 선택 기준, 그리고 내 프로젝트 4곳(redsunset.github.io, wow-chronicles, dev-study-log, wow-augment-chess)에 적용한 구조 정리.
status: reviewing
---

## 1. 핵심 비교: MVC vs MVVM vs 헤드리스 엔진(단방향 흐름)

| 구분 | MVC | MVVM | 헤드리스 엔진 + 단방향 흐름 (Flux/TEA 계열) |
| :--- | :--- | :--- | :--- |
| **핵심 중재자 / 흐름** | `User → Controller → Model → View` | `View ↔ ViewModel(바인딩) ↔ Model` | `State → View → Action → 순수 함수 → 새 State` |
| **상태 변경 방식** | 가변(Mutable) Model 직접 수정 | 반응형 프로퍼티(관찰/데이터 바인딩) | 불변(Immutable) 상태 복제 후 새 스냅샷 반환 |
| **View 갱신 방식** | Controller가 직접 View를 지정/갱신 | 상태 변화 시 데이터 바인딩으로 자동 갱신 | 새 `State`가 내려오면 View가 선언적으로 재렌더링 |
| **UI 결합도** | 비교적 높음 (Controller가 View를 앎) | 낮음 (ViewModel은 View를 모름) | 매우 낮음 (엔진이 React/DOM을 전혀 모름) |
| **테스트 용이성** | 보통 | 높음 (ViewModel 단독 단위 테스트) | 매우 높음 (순수 함수 입출력 검증) |
| **적합한 도메인** | 서버 사이드 웹(Spring MVC 등), 단순 CRUD | 폼·대시보드·상태 바인딩이 많은 앱 (Vue, Android, SwiftUI) | 턴제 게임, 시뮬레이터, AI 탐색·Undo/리플레이가 필요한 앱 |

---

## 2. 패턴 선택 기준

### 단순한 프로젝트에서도 MVVM이 항상 좋을까?
* **꼭 그렇지는 않다.** 단순 CRUD나 정적인 화면에서는 보일러플레이트만 늘어나 오버엔지니어링이 될 수 있다.
* **그럼에도 MVVM이 유리한 경우**:
  1. 프레임워크가 기본적으로 MVVM을 권장할 때 (Vue 3, Android Jetpack, SwiftUI)
  2. 검색·필터·통계 등 UI 상태가 자주 변하거나 추후 기능이 확장될 때
  3. 로직 단위 테스트 또는 패턴 학습이 목적일 때

### 체스·AI 게임에서 불변 헤드리스 엔진이 유리한 이유
* **안전한 AI 탐색**: `ai.ts`가 수십 개의 후보 수를 시뮬레이션할 때, 가변 모델이었다면 매번 `undoMove()`를 구현해야 한다. 불변 상태 전이에서는 `applyMove(state, ...)` 호출만으로 원본 훼손 없이 미래 상태를 평가할 수 있다.
* **빠른 단위 테스트**: 브라우저나 컴포넌트 렌더링 없이 Vitest로 규칙·증강·AI를 밀리초 단위로 검증할 수 있다.
* **확장 시 주의점**: 규칙(증강 등)이 20종을 넘어가기 시작하면 엔진 내부 조건 분기 대신 **라이프사이클 훅 기반 플러그인 레지스트리(Plugin Registry)**로 분리하는 것이 유지보수에 유리하다. *(→ `게임 엔진의 조건 분기 지옥을 훅 레지스트리 패턴으로 리팩토링하기` 참고)*

---

## 3. 내 프로젝트별 구조 적용 정리

### 1) `redsunset.github.io` (개발자 허브)
* 관리할 UI 상태가 거의 없으므로 패턴을 억지 도입하지 않고 **단순 정적 HTML/CSS + 최소 Vanilla JS 구조 유지**.

### 2) `wow-chronicles` (와우 공략 서고)
* 현재는 **데이터 분리(`data/*.js`) 기반 정적 구조 유지**.
* 추후 Forever/Classic 공략 확장이나 복잡한 시뮬레이터·체크리스트가 추가될 때 MVVM 계열(Vue/Svelte) 또는 Astro 검토.

### 3) `dev-study-log` (이 사이트 — Vue 3 MVVM)
* **Model (`src/models/`)**: 마크다운 일지 파싱(`studyLog.ts`), `localStorage` 복습 상태 저장(`storage.ts`)
* **ViewModel (`src/viewmodels/useStudyLogViewModel.ts`)**: `ref` / `computed` 기반 검색·필터·통계 계산 및 상태 변경 커맨드
* **View (`src/views/`)**: ViewModel의 상태만 바인딩해 렌더링하는 Vue 컴포넌트들

### 4) `wow-augment-chess` (WoW 증강 체스 — 헤드리스 엔진 + React 단방향 흐름)
* **도메인/엔진 계층 (`src/game/`)** — 순수 함수형 Model
  * `types.ts`: `GameState`, `Piece`, `TileHazard` 등 상태 스키마
  * `data.ts`: 진영·보스·증강 데이터를 선언적 테이블로 분리 (Data-Driven)
  * `engine.ts`: `applyMove(state, ...)`처럼 원본을 변경하지 않고 새 `GameState`를 반환
  * `ai.ts`: 엔진의 `getLegalMoves`, `applyMove`를 그대로 호출해 2-ply 탐색 수행
* **상태 컨테이너 (`src/App.tsx`)** — Controller / ViewModel 역할 일부
  * `phase` (`faction_select` → `augment_draft` → `battle`)와 `gameState`를 단일 진실 공급원(Single Source of Truth)으로 관리
  * `useEffect`로 `turn === 'boss'` 전이를 감지해 AI 턴 실행
* **프레젠테이션 (`src/components/`)** — 순수 View
  * `ChessBoard`, `AugmentModal`, `FactionSelect`는 props로 받은 상태를 그리기만 하고 클릭 이벤트를 콜백으로 전달
