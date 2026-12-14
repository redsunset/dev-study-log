# dev-study-log

Vue 3 + TypeScript + Vite 기반의 **MVVM 아키텍처 학습 일지 대시보드**입니다.

- **라이브 URL (예정)**: https://redsunset.github.io/dev-study-log/
- **메인 허브**: https://redsunset.github.io/

## MVVM 구조

```text
src/
├── models/       # 마크다운 일지 로딩/파싱(studyLog.ts), localStorage 저장(storage.ts)
├── viewmodels/   # 검색·필터·통계 계산 및 상태 변경 커맨드(useStudyLogViewModel.ts)
├── views/        # ViewModel에 바인딩되는 UI 컴포넌트(StudyDashboardView.vue 등)
└── posts/        # 학습 일지 마크다운(.md) 파일
```

## 새 학습 일지 추가 방법

`src/posts/YYYY-MM-DD-slug.md` 파일을 추가하면 자동으로 목록과 통계에 반영됩니다.

```markdown
---
title: 주제 제목
date: 2026-12-14
category: Frontend
tags: [Vue3, TypeScript]
summary: 한 줄 요약
status: learning
---

본문 마크다운 내용
```

## 로컬 실행

```bash
npm install
npm run dev
npm run build
```
