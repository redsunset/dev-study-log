---
title: MVC vs MVVM 아키텍처 패턴 정리
date: 2026-12-14
category: Architecture
tags: [MVC, MVVM, Vue3, Frontend, Architecture]
summary: MVC와 MVVM의 핵심 차이, 단순 프로젝트에서의 선택 기준, 그리고 내 사이트들(redsunset.github.io, wow-chronicles, dev-study-log)에 적용할 구조 결론 정리.
status: reviewing
---

## 1. 핵심 비교: MVC vs MVVM

| 구분 | MVC | MVVM |
| :--- | :--- | :--- |
| **핵심 중재자** | Controller | ViewModel |
| **View 갱신 방식** | Controller가 직접 View를 지정/갱신 | 데이터 바인딩 / 상태 관찰로 자동 갱신 |
| **View와의 결합도** | 비교적 높음 (Controller가 View를 앎) | 낮음 (ViewModel은 View를 모름) |
| **테스트 용이성** | 보통 | 높음 (ViewModel 단독 단위 테스트 가능) |
| **주 사용처** | 서버 사이드 웹 프레임워크 (Spring MVC 등) | 모바일 앱, 프론트엔드 SPA (Vue, Android 등) |

---

## 2. 단순한 프로젝트에서도 MVVM이 항상 좋을까?

* **꼭 그렇지는 않다.** 단순 CRUD나 정적인 화면에서는 보일러플레이트만 늘어나 오버엔지니어링이 될 수 있다.
* **그럼에도 MVVM이 유리한 경우**:
  1. 프레임워크가 기본적으로 MVVM을 권장할 때 (Vue 3, Android Jetpack, SwiftUI)
  2. 추후 기능이 확장되거나 UI 상태(검색, 필터, 계산 등)가 자주 변할 때
  3. 로직 단위 테스트 또는 패턴 학습이 목적일 때

---

## 3. 내 프로젝트별 구조 적용 결론

1. **`redsunset.github.io`** (개발자 허브)
   * 관리할 상태가 거의 없으므로 **현재의 단순 정적 HTML/CSS + 최소 Vanilla JS 유지**.
2. **`wow-chronicles`** (와우 공략 서고)
   * 현재는 **데이터 분리(`data/*.js`) 기반 정적 구조 유지**.
   * 추후 Forever/Classic 공략 확장이나 복잡한 시뮬레이터·체크리스트가 추가될 때 MVVM 계열(Vue/Svelte) 또는 Astro 검토.
3. **`dev-study-log`** (이 사이트)
   * **Vue 3 + TypeScript + Vite** 기반으로 직접 MVVM을 적용해 보며, 학습 기록과 실습을 동시에 진행!

---

## 4. 이 앱에서 MVVM이 적용된 위치

* **Model (`src/models/`)**: 마크다운 일지 파싱(`studyLog.ts`), `localStorage` 복습 상태 저장(`storage.ts`)
* **ViewModel (`src/viewmodels/useStudyLogViewModel.ts`)**: `ref` / `computed` 기반 검색·필터·통계 계산 및 상태 변경 커맨드
* **View (`src/views/`)**: ViewModel의 상태만 바인딩해 렌더링하는 Vue 컴포넌트들
