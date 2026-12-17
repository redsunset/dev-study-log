<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import type { StudyLog, StudyStatus } from '../../models/studyLog'
import { STATUS_LABELS } from '../../viewmodels/useStudyLogViewModel'

const props = defineProps<{
  log: StudyLog | null
  isBookmarked: boolean
  isFocusMode: boolean
}>()

const emit = defineEmits<{
  changeStatus: [id: string, status: StudyStatus]
  selectTag: [tag: string]
  toggleBookmark: [id: string]
  toggleFocus: []
}>()

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const renderer = new marked.Renderer()
renderer.code = ({ text, lang }) => {
  const language = (lang ?? '').trim().split(/\s+/)[0] || 'text'
  const escapedCode = escapeHtml(text)
  return `
    <div class="md-code-block">
      <div class="md-code-header">
        <span class="md-code-lang">${escapeHtml(language)}</span>
        <button type="button" class="md-code-copy" data-copy-code>복사</button>
      </div>
      <pre><code class="language-${escapeHtml(language)}">${escapedCode}</code></pre>
    </div>
  `
}

const renderedHtml = computed(() => {
  if (!props.log) return ''
  const html = marked.parse(props.log.content, { async: false, renderer }) as string
  return html
    .replace(/<table>/g, '<div class="md-table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>')
})

async function handleMarkdownClick(event: MouseEvent) {
  const target = event.target as HTMLElement | null
  const button = target?.closest<HTMLButtonElement>('[data-copy-code]')
  if (!button) return

  const codeEl = button.closest('.md-code-block')?.querySelector('pre code')
  const codeText = codeEl?.textContent ?? ''
  if (!codeText) return

  try {
    await navigator.clipboard.writeText(codeText)
    const original = button.textContent
    button.textContent = '복사됨 ✓'
    button.classList.add('copied')
    window.setTimeout(() => {
      button.textContent = original
      button.classList.remove('copied')
    }, 1500)
  } catch {
    button.textContent = '복사 실패'
    window.setTimeout(() => {
      button.textContent = '복사'
    }, 1500)
  }
}

const statuses: StudyStatus[] = ['learning', 'reviewing', 'mastered']
</script>

<template>
  <article class="log-detail">
    <div v-if="!log" class="empty-state">선택된 학습 일지가 없습니다.</div>

    <template v-else>
      <header class="detail-header">
        <div class="detail-meta">
          <span class="category-badge">{{ log.category }}</span>
          <div class="detail-meta-right">
            <time class="detail-date">{{ log.date }}</time>
            <button
              type="button"
              class="bookmark-btn"
              :class="{ active: isBookmarked }"
              :aria-pressed="isBookmarked"
              @click="emit('toggleBookmark', log.id)"
            >
              {{ isBookmarked ? '★ 북마크됨' : '☆ 북마크' }}
            </button>
            <button
              type="button"
              class="focus-btn"
              :class="{ active: isFocusMode }"
              :aria-pressed="isFocusMode"
              :title="isFocusMode ? '목록 다시 보기' : '목록 접고 넓게 읽기'"
              @click="emit('toggleFocus')"
            >
              {{ isFocusMode ? '▤ 목록 보기' : '⇔ 집중 모드' }}
            </button>
          </div>
        </div>

        <h2 class="detail-title">{{ log.title }}</h2>
        <p v-if="log.summary" class="detail-summary">{{ log.summary }}</p>

        <div class="detail-controls">
          <div class="status-switcher" role="group" aria-label="학습 상태 변경">
            <button
              v-for="st in statuses"
              :key="st"
              type="button"
              class="status-btn"
              :class="{ active: log.status === st }"
              :data-status="st"
              @click="emit('changeStatus', log.id, st)"
            >
              {{ STATUS_LABELS[st] }}
            </button>
          </div>

          <div class="detail-tags">
            <button
              v-for="tag in log.tags"
              :key="tag"
              type="button"
              class="tag-chip"
              @click="emit('selectTag', tag)"
            >
              #{{ tag }}
            </button>
          </div>
        </div>
      </header>

      <div class="markdown-body" v-html="renderedHtml" @click="handleMarkdownClick"></div>
    </template>
  </article>
</template>
