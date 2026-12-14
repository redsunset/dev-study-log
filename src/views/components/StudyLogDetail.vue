<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'
import type { StudyLog, StudyStatus } from '../../models/studyLog'
import { STATUS_LABELS } from '../../viewmodels/useStudyLogViewModel'

const props = defineProps<{
  log: StudyLog | null
  isBookmarked: boolean
}>()

const emit = defineEmits<{
  changeStatus: [id: string, status: StudyStatus]
  selectTag: [tag: string]
  toggleBookmark: [id: string]
}>()

const renderedHtml = computed(() => {
  if (!props.log) return ''
  return marked.parse(props.log.content, { async: false }) as string
})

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

      <div class="markdown-body" v-html="renderedHtml"></div>
    </template>
  </article>
</template>
