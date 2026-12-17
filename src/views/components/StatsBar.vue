<script setup lang="ts">
import type { StudyStatus } from '../../models/studyLog'

defineProps<{
  total: number
  mastered: number
  reviewing: number
  learning: number
  completionRate: number
  tagCount: number
  selectedStatus: StudyStatus | 'ALL'
}>()

const emit = defineEmits<{
  selectStatus: [status: StudyStatus | 'ALL']
}>()
</script>

<template>
  <section class="stats-bar" aria-label="학습 통계 및 상태 빠른 필터">
    <div class="stats-pills" role="group" aria-label="상태별 필터">
      <button
        type="button"
        class="stat-pill"
        :class="{ active: selectedStatus === 'ALL' }"
        @click="emit('selectStatus', 'ALL')"
      >
        <span class="stat-pill-label">전체</span>
        <strong class="stat-pill-value">{{ total }}</strong>
      </button>

      <button
        type="button"
        class="stat-pill"
        :class="{ active: selectedStatus === 'mastered' }"
        data-status="mastered"
        @click="emit('selectStatus', 'mastered')"
      >
        <span class="stat-pill-dot accent-green"></span>
        <span class="stat-pill-label">완료</span>
        <strong class="stat-pill-value accent-green">{{ mastered }}</strong>
      </button>

      <button
        type="button"
        class="stat-pill"
        :class="{ active: selectedStatus === 'reviewing' }"
        data-status="reviewing"
        @click="emit('selectStatus', 'reviewing')"
      >
        <span class="stat-pill-dot accent-amber"></span>
        <span class="stat-pill-label">복습 필요</span>
        <strong class="stat-pill-value accent-amber">{{ reviewing }}</strong>
      </button>

      <button
        type="button"
        class="stat-pill"
        :class="{ active: selectedStatus === 'learning' }"
        data-status="learning"
        @click="emit('selectStatus', 'learning')"
      >
        <span class="stat-pill-dot accent-sky"></span>
        <span class="stat-pill-label">학습 중</span>
        <strong class="stat-pill-value accent-sky">{{ learning }}</strong>
      </button>
    </div>

    <div class="stats-progress-wrap">
      <span class="stats-progress-label">완료율 <strong>{{ completionRate }}%</strong></span>
      <div class="stats-progress-track" role="progressbar" :aria-valuenow="completionRate" aria-valuemin="0" aria-valuemax="100">
        <div class="stats-progress-fill" :style="{ width: `${completionRate}%` }"></div>
      </div>
      <span class="stats-tag-meta">{{ tagCount }} tags</span>
    </div>
  </section>
</template>
