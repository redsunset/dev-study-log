<script setup lang="ts">
import { ref } from 'vue'

const copied = ref(false)

const sampleTemplate = `---
title: 주제 제목을 입력하세요
date: 2026-12-14
category: Frontend
tags: [Vue3, TypeScript, MVVM]
summary: 한 줄로 핵심 내용을 요약합니다.
status: learning
---

## 핵심 개념
- 오늘 배운 핵심 내용을 정리합니다.

## 코드 / 예시
\`\`\`ts
const count = ref(0)
\`\`\`

## 복습 포인트
- 다음에 다시 확인해볼 내용`

async function copyTemplate() {
  try {
    await navigator.clipboard.writeText(sampleTemplate)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <section class="guide-page" aria-label="사이트 사용 가이드">
    <!-- Hero -->
    <div class="guide-hero">
      <span class="brand-badge">Quick Guide</span>
      <h2>dev-study-log 사용 가이드</h2>
      <p>
        마크다운 파일만 추가하면 자동으로 목록·검색·태그·통계가 갱신되는
        <strong>Vue 3 MVVM 학습 일지</strong>입니다.
      </p>
    </div>

    <!-- 1. Visual MVVM Architecture Diagram (Pure SVG) -->
    <div class="guide-section">
      <h3>1. 이 사이트의 MVVM 동작 구조</h3>
      <p class="guide-desc">
        데이터(Model), 상태·계산 로직(ViewModel), 화면(View)이 분리되어 있어
        일지 파일이나 상태를 바꾸면 화면이 자동으로 갱신됩니다.
      </p>

      <div class="diagram-box">
        <svg
          viewBox="0 0 860 230"
          class="mvvm-svg"
          role="img"
          aria-label="Model에서 ViewModel을 거쳐 View로 이어지는 MVVM 데이터 흐름도"
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
            </marker>
          </defs>

          <!-- Model Box -->
          <rect x="20" y="25" width="230" height="175" rx="14" class="svg-card svg-model" />
          <text x="135" y="56" text-anchor="middle" class="svg-badge">MODEL</text>
          <text x="135" y="84" text-anchor="middle" class="svg-title">데이터 &amp; 저장소</text>
          <text x="135" y="114" text-anchor="middle" class="svg-item">• src/posts/*.md (일지)</text>
          <text x="135" y="138" text-anchor="middle" class="svg-item">• studyLog.ts (파싱)</text>
          <text x="135" y="162" text-anchor="middle" class="svg-item">• localStorage (복습 상태)</text>

          <!-- Arrow Model <-> ViewModel -->
          <line x1="255" y1="95" x2="310" y2="95" class="svg-arrow" marker-end="url(#arrow)" />
          <text x="282" y="85" text-anchor="middle" class="svg-arrow-label">로드</text>
          <line x1="310" y1="135" x2="255" y2="135" class="svg-arrow" marker-end="url(#arrow)" />
          <text x="282" y="155" text-anchor="middle" class="svg-arrow-label">저장</text>

          <!-- ViewModel Box -->
          <rect x="315" y="25" width="230" height="175" rx="14" class="svg-card svg-vm" />
          <text x="430" y="56" text-anchor="middle" class="svg-badge">VIEWMODEL</text>
          <text x="430" y="84" text-anchor="middle" class="svg-title">useStudyLogViewModel</text>
          <text x="430" y="114" text-anchor="middle" class="svg-item">• ref: 검색어, 필터, 테마</text>
          <text x="430" y="138" text-anchor="middle" class="svg-item">• computed: 목록, 통계</text>
          <text x="430" y="162" text-anchor="middle" class="svg-item">• Command: 상태/태그 변경</text>

          <!-- Arrow ViewModel <-> View -->
          <line x1="550" y1="95" x2="605" y2="95" class="svg-arrow" marker-end="url(#arrow)" />
          <text x="578" y="85" text-anchor="middle" class="svg-arrow-label">바인딩</text>
          <line x1="605" y1="135" x2="550" y2="135" class="svg-arrow" marker-end="url(#arrow)" />
          <text x="578" y="155" text-anchor="middle" class="svg-arrow-label">이벤트</text>

          <!-- View Box -->
          <rect x="610" y="25" width="230" height="175" rx="14" class="svg-card svg-view" />
          <text x="725" y="56" text-anchor="middle" class="svg-badge">VIEW</text>
          <text x="725" y="84" text-anchor="middle" class="svg-title">Vue 컴포넌트 UI</text>
          <text x="725" y="114" text-anchor="middle" class="svg-item">• StatsBar (통계 카드)</text>
          <text x="725" y="138" text-anchor="middle" class="svg-item">• FilterBar / LogList</text>
          <text x="725" y="162" text-anchor="middle" class="svg-item">• LogDetail (마크다운)</text>
        </svg>
      </div>
    </div>

    <!-- 2. Visual Step-by-Step Workflow -->
    <div class="guide-section">
      <h3>2. 새 학습 일지 추가 &amp; 배포 흐름 (3단계)</h3>
      <div class="steps-grid">
        <div class="step-card">
          <div class="step-num">STEP 1</div>
          <h4>마크다운 파일 생성</h4>
          <p>
            <code>src/posts/</code> 폴더에 <code>YYYY-MM-DD-주제.md</code> 형식으로 새 파일을 만듭니다.
          </p>
        </div>

        <div class="step-card">
          <div class="step-num">STEP 2</div>
          <h4>Frontmatter &amp; 내용 작성</h4>
          <p>
            상단에 제목·날짜·카테고리·태그·상태를 적고 아래에 마크다운으로 공부 내용을 정리합니다.
          </p>
        </div>

        <div class="step-card">
          <div class="step-num">STEP 3</div>
          <h4>Git Push → 자동 배포</h4>
          <p>
            <code>main</code> 브랜치에 푸시하면 GitHub Actions가 자동 빌드해 GitHub Pages에 반영합니다.
          </p>
        </div>
      </div>
    </div>

    <!-- 3. Interactive UI Feature Cards -->
    <div class="guide-section">
      <h3>3. 대시보드 화면 기능 안내</h3>
      <div class="feature-grid">
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <h4>실시간 학습 통계</h4>
          <p>전체 기록 수, 완료율, 복습 필요 개수가 상태 변경과 동시에 자동 재계산됩니다.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔎</div>
          <h4>다중 필터 &amp; 태그 검색</h4>
          <p>키워드 검색 + 카테고리 + 학습 상태 + 태그 칩을 조합해 원하는 기록만 빠르게 찾습니다.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">✅</div>
          <h4>복습 상태 즉시 전환</h4>
          <p>글 상단의 <strong>학습 중 / 복습 필요 / 완료</strong> 버튼을 누르면 브라우저에 자동 저장됩니다.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🌗</div>
          <h4>다크 / 라이트 테마</h4>
          <p>우측 상단 버튼으로 테마를 전환할 수 있으며, 선택한 테마가 다음 방문 때도 유지됩니다.</p>
        </div>
      </div>
    </div>

    <!-- 4. Copyable Template & Local Commands -->
    <div class="guide-section">
      <div class="template-header">
        <h3>4. 새 일지 템플릿 (복사해서 바로 사용)</h3>
        <button type="button" class="btn-primary" @click="copyTemplate">
          {{ copied ? '✓ 복사 완료!' : '템플릿 복사' }}
        </button>
      </div>
      <pre class="code-block"><code>{{ sampleTemplate }}</code></pre>

      <div class="cli-grid">
        <div class="cli-card">
          <span class="cli-label">로컬 개발 서버 실행</span>
          <code>npm run dev</code>
        </div>
        <div class="cli-card">
          <span class="cli-label">타입 검사 + 프로덕션 빌드</span>
          <code>npm run build</code>
        </div>
        <div class="cli-card">
          <span class="cli-label">빌드 결과 로컬 미리보기</span>
          <code>npm run preview</code>
        </div>
      </div>
    </div>
  </section>
</template>
