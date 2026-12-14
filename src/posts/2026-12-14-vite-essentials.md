---
title: Vite 핵심 개념과 프로젝트 설정 정리
date: 2026-12-14
category: Frontend
tags: [Vite, BuildTool, Frontend]
summary: Vite의 개발 서버(ESM/HMR)와 프로덕션 빌드(dist) 동작 원리, npm 스크립트, vite.config.ts의 base·plugins, import.meta.glob 활용법 정리.
status: learning
---

## 1. Vite가 필요한 이유

브라우저는 `.vue` 파일이나 `.ts` 파일을 직접 실행할 수 없다. Vite는 이 파일들을 **브라우저가 이해하는 표준 HTML / CSS / JS로 변환**해 주는 빌드 도구다.

* **개발 시 (`npm run dev`)**: 전체를 미리 묶지 않고, 브라우저가 요청한 파일만 네이티브 ES 모듈(ESM)로 즉시 변환해 제공한다. 파일이 많아져도 서버 시작이 빠르고, 수정 시 바뀐 컴포넌트만 교체(**HMR**, Hot Module Replacement)된다.
* **배포 시 (`npm run build`)**: 내부적으로 Rollup을 사용해 코드를 압축·최적화하고 정적 파일 묶음(`dist/`)을 생성한다.

---

## 2. 자주 쓰는 `package.json` 스크립트

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

| 명령어 | 역할 | 언제 쓰나? |
| :--- | :--- | :--- |
| `npm run dev` | 로컬 개발 서버 실행 (HMR 활성화) | 코드를 작성·수정하며 실시간 확인할 때 |
| `npm run build` | 타입 검사(`vue-tsc`) 후 `dist/` 번들 생성 | 배포 전 오류 검증 및 GitHub Actions 빌드 시 |
| `npm run preview` | 빌드된 `dist/` 결과물을 로컬 서버로 미리보기 | 배포 후 실제 동작을 로컬에서 최종 점검할 때 |

> **포인트**: Vite 자체는 속도 때문에 TypeScript 타입 검사를 하지 않고 타입 구문만 제거(transpile)한다. 그래서 `build` 스크립트 앞에 `vue-tsc -b`를 붙여 타입 오류를 확실히 잡는다.

---

## 3. `vite.config.ts` 핵심 설정

`dev-study-log`의 실제 설정 파일은 단 7줄이다.

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ command }) => ({
  plugins: [vue()],
  base: command === 'build' ? '/dev-study-log/' : '/',
}))
```

1. **`plugins: [vue()]`**: `@vitejs/plugin-vue` 플러그인을 연결해 `.vue` 파일(SFC)을 컴파일할 수 있게 한다.
2. **`base`**: 배포될 사이트의 기본 URL 경로다.
   * 로컬 개발(`serve`)에서는 `http://localhost:5173/` → `'/'`
   * GitHub Pages 프로젝트 사이트(`build`)에서는 `https://username.github.io/dev-study-log/` → `'/dev-study-log/'`
   * `base`가 틀리면 배포 후 JS/CSS 경로가 404로 깨져 빈 화면이 뜬다.

---

## 4. 앱 진입점과 로딩 흐름

Vite는 `index.html`을 프로젝트 루트의 **진입점(Entry Point)**으로 사용한다.

```text
index.html (<div id="app"> + <script type="module" src="/src/main.ts">)
    │
    ▼
src/main.ts (createApp(App).mount('#app') + 전역 CSS import)
    │
    ▼
src/App.vue (최상위 루트 컴포넌트 렌더링)
```

* `index.html`에 `<script type="module" src="/src/main.ts">`가 있으면 Vite가 자동으로 의존성 그래프를 따라 모든 `.ts`, `.vue`, `.css`를 처리한다.

---

## 5. 실전 기능: `import.meta.glob`

Vite는 특정 폴더의 여러 파일을 한 번에 불러오는 `import.meta.glob` 기능을 제공한다. `dev-study-log`가 `src/posts/*.md`를 자동으로 읽어오는 핵심 원리다.

```ts
// src/models/studyLog.ts
const rawPostModules = import.meta.glob<string>('../posts/*.md', {
  query: '?raw',      // 마크다운을 JS 코드가 아닌 순수 문자열로 로드
  import: 'default',  // default export 값만 추출
  eager: true,        // 비동기 로딩 대신 빌드 시점에 즉시 포함
})
```

* 이 덕분에 새 `.md` 파일만 `src/posts/`에 추가하면 별도 목록 파일을 수정하지 않아도 자동으로 앱에 반영된다.

---

## 6. 알아두면 좋은 환경변수 규칙

Vite 프로젝트에서 `.env` 파일의 값을 클라이언트 코드에서 읽으려면 반드시 **`VITE_` 접두사**가 붙어야 한다.

```env
VITE_API_BASE_URL=https://api.example.com
```

```ts
const apiUrl = import.meta.env.VITE_API_BASE_URL
```

* `VITE_`가 없는 변수는 보안상 브라우저 번들에 노출되지 않는다.

---

## 7. 복습 체크리스트

- [ ] `npm run dev`와 `npm run build`의 내부 동작 차이를 설명할 수 있다.
- [ ] `build` 명령어에 `vue-tsc -b`가 함께 들어있는 이유를 안다.
- [ ] GitHub Pages 배포 시 `vite.config.ts`의 `base` 설정이 왜 필요한지 설명할 수 있다.
- [ ] `import.meta.glob`으로 `src/posts/*.md`를 자동 수집하는 흐름을 이해한다.
