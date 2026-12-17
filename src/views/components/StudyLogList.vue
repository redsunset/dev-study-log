<script setup lang="ts">
import type { StudyLog } from '../../models/studyLog'
import { STATUS_LABELS } from '../../viewmodels/useStudyLogViewModel'

defineProps<{
  logs: StudyLog[]
  selectedId: string | null
  bookmarkedIds: string[]
}>()

const emit = defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <aside class="log-list" aria-label="학습 일지 목록">
    <div class="log-list-header">
      <span>학습 일지</span>
      <span class="log-list-count">{{ logs.length }}건</span>
    </div>

    <p v-if="logs.length === 0" class="empty-state">조건에 맞는 학습 일지가 없습니다.</p>

    <button
      v-for="log in logs"
      :key="log.id"
      type="button"
      class="log-card"
      :class="{ active: log.id === selectedId }"
      @click="emit('select', log.id)"
    >
      <div class="log-card-meta">
        <span class="category-badge">{{ log.category }}</span>
        <span class="log-card-badges">
          <span
            v-if="bookmarkedIds.includes(log.id)"
            class="bookmark-star"
            title="북마크됨"
            aria-label="북마크됨"
          >
            ★
          </span>
          <span class="status-badge" :data-status="log.status">
            {{ STATUS_LABELS[log.status] }}
          </span>
        </span>
      </div>
      <h3 class="log-card-title">{{ log.title }}</h3>
      <p v-if="log.summary" class="log-card-summary">{{ log.summary }}</p>
      <div class="log-card-footer">
        <time>{{ log.date }}</time>
        <span class="card-tags">{{ log.tags.slice(0, 2).map((t) => `#${t}`).join(' ') }}</span>
      </div>
    </button>
  </aside>
</template>
