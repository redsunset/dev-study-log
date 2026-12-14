---
title: Vue 3에서 바로 쓰는 TypeScript 핵심 정리
date: 2026-12-14
category: Frontend
tags: [TypeScript, Vue3, Frontend]
summary: 기본 타입 추론, interface vs type, 유니온·리터럴 타입, 제네릭(ref<T>), Vue의 defineProps/defineEmits 타입 지정까지 실전 위주로 정리.
status: learning
---

## 1. 기본 타입과 타입 추론

TypeScript는 초기값을 보고 타입을 자동으로 추론한다. **뻔한 타입은 생략하고, 추론이 안 되거나 명확해야 하는 곳에 타입을 명시**한다.

```ts
// 타입 추론으로 충분한 경우
const title = 'Vue 3'      // string
const count = 0            // number
const isReady = true       // boolean

// 명시하는 것이 좋은 경우 (빈 배열, null 가능, 함수 매개변수)
const tags: string[] = []
let selectedId: string | null = null

function selectLog(id: string): void {
  selectedId = id
}
```

---

## 2. 객체 모양 정의: `interface` vs `type`

데이터 구조를 미리 약속해 두면 오타나 필드 누락을 에디터 단계에서 즉시 잡아낸다.

```ts
// src/models/studyLog.ts 예시
export type StudyStatus = 'learning' | 'reviewing' | 'mastered'

export interface StudyLog {
  id: string
  title: string
  date: string
  category: string
  tags: string[]
  summary: string
  status: StudyStatus
  content: string
}
```

| 구분 | `interface` | `type` |
| :--- | :--- | :--- |
| **주 용도** | 객체(모델)의 구조 정의 | 유니온(`\|`), 리터럴, 별칭, 조합 타입 |
| **확장 방식** | `extends` | `&` (인터섹션) |
| **추천 기준** | 객체 형태는 `interface` | 값의 집합·유니온은 `type` |

* **선택적 속성(`?`)**: 있어도 되고 없어도 되는 필드는 `title?: string`처럼 `?`를 붙인다.

---

## 3. 유니온 타입(`|`)과 `null` 안전 처리

허용되는 값의 범위를 정확히 제한하면 런타임 버그가 크게 줄어든다.

```ts
// 지정된 3가지 문자열 외에는 컴파일 에러 발생
export type StudyStatus = 'learning' | 'reviewing' | 'mastered'

// 필터에서 'ALL'까지 허용
const selectedStatus = ref<StudyStatus | 'ALL'>('ALL')

// 선택된 항목이 없을 수도 있음을 명시
const selectedLogId = ref<string | null>(null)
```

### 옵셔널 체이닝(`?.`)과 Null 병합(`??`)
`null` 또는 `undefined`일 수 있는 값을 안전하게 다룰 때 자주 함께 쓴다.

```ts
// 배열이 비어 있으면 undefined → ?? 로 기본값 null 지정
const firstId = baseLogs.value[0]?.id ?? null

// statusOverrides에 값이 없으면 원래 log.status 사용
const status = statusOverrides.value[log.id] ?? log.status
```

---

## 4. 제네릭(`<T>`)과 유틸리티 타입 `Record`

제네릭은 **“안에 들어갈 타입을 나중에 지정하는 틀”**이다. Vue에서는 `ref<T>()`와 `computed<T>()`에서 매일 만난다.

```ts
// 빈 배열이나 null 초기값일 때 제네릭으로 정확한 타입을 알려준다
const baseLogs = ref<StudyLog[]>([])
const selectedTag = ref<string | null>(null)
const filteredLogs = computed<StudyLog[]>(() => { ... })
```

### `Record<Key, Value>` — 딕셔너리/맵 객체 타입
```ts
// StudyStatus의 모든 키가 빠짐없이 string 값을 가져야 함을 보장
export const STATUS_LABELS: Record<StudyStatus, string> = {
  learning: '학습 중',
  reviewing: '복습 필요',
  mastered: '완료',
}

// id(string)별 상태(StudyStatus) 매핑
const statusOverrides = ref<Record<string, StudyStatus>>({})
```

---

## 5. Vue 컴포넌트에서의 타입 지정

`<script setup lang="ts">`에서는 제네릭 문법으로 `props`와 `emit`을 깔끔하게 타이핑한다.

```ts
// Props 타입 지정
const props = defineProps<{
  log: StudyLog | null
  isBookmarked: boolean
}>()

// Emits 타입 지정 (이벤트명: [인자1, 인자2, ...])
const emit = defineEmits<{
  changeStatus: [id: string, status: StudyStatus]
  selectTag: [tag: string]
  reset: [] // 인자 없는 이벤트
}>()
```

* 부모 컴포넌트에서 필수 `prop`을 빠뜨리거나 잘못된 타입을 넘기면 `vue-tsc` 빌드 단계에서 즉시 오류가 잡힌다.

---

## 6. `import type`과 이벤트 타입 단언(`as`)

### `import type`
타입만 가져올 때 사용하면, JS로 컴파일될 때 해당 `import`가 깔끔히 제거되어 번들 크기에 영향을 주지 않는다.

```ts
import type { StudyLog, StudyStatus } from '../models/studyLog'
```

### DOM 이벤트의 `as` 타입 단언
HTML 이벤트의 `$event.target`은 기본 타입이 `EventTarget | null`이라 `.value`에 바로 접근하면 TS 에러가 난다. 이럴 때 구체적인 엘리먼트 타입을 알려준다.

```html
<input
  :value="searchQuery"
  @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
/>
```

---

## 7. 복습 체크리스트

- [ ] `ref<string | null>(null)`에서 제네릭 `<string | null>`을 명시하는 이유를 안다.
- [ ] `StudyStatus = 'learning' | 'reviewing' | 'mastered'` 같은 유니온 타입의 장점을 설명할 수 있다.
- [ ] `Record<StudyStatus, string>`이 어떤 객체 구조를 강제하는지 이해한다.
- [ ] `defineProps<{ ... }>()`와 `defineEmits<{ ... }>()`로 컴포넌트 인터페이스를 정의할 수 있다.
