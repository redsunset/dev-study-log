---
title: 게임 엔진의 조건 분기 지옥을 훅 레지스트리(Plugin Registry) 패턴으로 리팩토링하기
date: 2026-12-17
category: Architecture
tags: [Architecture, TypeScript, DesignPattern, Refactoring, GameEngine, OCP]
summary: wow-augment-chess의 증강 분기를 onBattleStart / getExtraMoves / onMove / onCapture / onTurnStart 훅 레지스트리로 전환해 엔진 코어 수정 없이 신규 증강 3종을 확장한 사례 정리.
status: completed
---

## 1. 문제 상황: 증강이 늘어날수록 비대해지는 `engine.ts`

`wow-augment-chess`에서 초기 증강 19종을 구현할 때는 `engine.ts` 내부의 각 함수(`createStageState`, `getLegalMoves`, `applyMove`, `handlePieceDestroyed`, `startPlayerTurn`)에 `if (hasAugment(state, '...'))` 분기를 직접 추가했다.

증강이 20종을 넘어가려 하자 다음과 같은 문제가 뚜렷해졌다.

* **개방-폐쇄 원칙(OCP) 위반**: 새 증강을 1개 추가할 때마다 코어 엔진(`engine.ts`)의 여러 지점을 열어 수정해야 한다.
* **응집도 저하**: 예를 들어 `warglaives`(아지노스의 전투검)의 규칙이 전투 시작 보호막(`createStageState`)과 2칸 이동(`getLegalMoves`) 두 곳에 흩어져 있어 한눈에 파악하기 어렵다.
* **누락 위험**: `AugmentId` 타입에 새 ID를 추가해도 엔진 분기를 빠뜨리면 컴파일 에러 없이 조용히 무효화된다.

---

## 2. 해결책: 라이프사이클 훅 기반 플러그인 레지스트리

증강이 개입하는 시점을 **7개 라이프사이클 훅**으로 정규화하고, `src/game/augmentRegistry.ts`에 `Record<AugmentId, AugmentPlugin>` 맵으로 등록했다.

| 훅 이름 | 호출 시점 | 대표 증강 |
| :--- | :--- | :--- |
| `onBattleStart` | 스테이지 전투 초기화 | 강철의 의지, 천상의 보호막, 티탄의 축복 |
| `getExtraMoves` | 아군 기물 합법 수 계산 | 점멸, 돌진, 대마법사의 지혜, 영웅의 도약 |
| `getPromotionRow` | 아군 폰 승급 줄 판정 | 신성한 승천 |
| `onMove` | 아군 기물 이동 완료 직후 | 얼음 회오리, 설퍼라스 |
| `onCapture` | 아군 기물이 적 처치 직후 | 회전베기, 그림자 밟기, 바람의 격노, 소멸 |
| `onPieceDestroyed` | 비-킹 기물 파괴 시 | 영혼석, 서리한의 메아리 |
| `onTurnStart` | 아군 턴 시작 시 (2턴~) | 신병 소집, 신의 축복 |

```ts
// engine.ts: 코어는 보유 증강 플러그인을 순회 호출하기만 한다
for (const plugin of getOwnedAugmentPlugins(next)) {
  plugin.onMove?.(next, piece, moveCtx, hookHelpers);
}
if (capturedDefender) {
  for (const plugin of getOwnedAugmentPlugins(next)) {
    plugin.onCapture?.(next, piece, moveCtx, hookHelpers);
  }
}
```

### TypeScript의 `Record<AugmentId, AugmentPlugin>` 활용
* 레지스트리 타입을 `Record<AugmentId, AugmentPlugin>`으로 고정하면, `AugmentId` 유니온에 새 증강을 추가했을 때 레지스트리에 구현을 빠뜨리면 **즉시 타입 에러**가 발생한다.
* 하나의 증강(`warglaives` 등)이 여러 훅(`onBattleStart` + `getExtraMoves`)을 가지더라도 **한 객체 안에 응집**되어 가독성과 유지보수성이 크게 높아졌다.

---

## 3. 리팩토링 결과 및 확장성 검증

1. **엔진 코어 슬림화**: `engine.ts`에서 증강 조건 분기 약 140줄을 제거하고 훅 디스패치 루프로 일원화.
2. **제로-코어-수정 확장 검증**: 리팩토링 직후 신규 증강 3종(`vanish` 소멸, `heroic_leap` 영웅의 도약, `lay_on_hands` 신의 축복)을 **`engine.ts`를 단 1줄도 수정하지 않고** `types.ts` + `data.ts` + `augmentRegistry.ts` 등록만으로 추가하고 단위 테스트(19/19) 통과를 확인했다.
3. **핵심 교훈**: 규칙이 계속 늘어나는 도메인(로그라이크 특성, 결제 프로모션, 검증 파이프라인 등)에서는 분기가 15~20개를 넘기 전에 **생명주기 훅 + 타입 강제 레지스트리**로 전환하는 것이 장기 비용을 극적으로 낮춘다.
