<script setup lang="ts">
defineProps<{
  total: number
  mastered: number
  reviewing: number
  learning: number
  completionRate: number
  tagCount: number
}>()
</script>

<template>
  <section class="stats-grid" aria-label="학습 통계">
    <div class="stat-card">
      <span class="stat-label">전체 기록</span>
      <strong class="stat-value">{{ total }}</strong>
    </div>
    <div class="stat-card">
      <span class="stat-label">완료</span>
      <strong class="stat-value accent-green">{{ mastered }}</strong>
      <span class="stat-sub">완료율 {{ completionRate }}%</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">복습 필요</span>
      <strong class="stat-value accent-amber">{{ reviewing }}</strong>
    </div>
    <div class="stat-card">
      <span class="stat-label">학습 중 / 태그</span>
      <strong class="stat-value accent-sky">{{ learning }} <small>/ {{ tagCount }} tags</small></strong>
    </div>
  </section>
</template>
