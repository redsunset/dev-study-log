<script setup lang="ts">
import type { StudyStatus } from '../../models/studyLog'
import { STATUS_LABELS } from '../../viewmodels/useStudyLogViewModel'

defineProps<{
  searchQuery: string
  selectedCategory: string
  selectedTag: string | null
  selectedStatus: StudyStatus | 'ALL'
  onlyBookmarked: boolean
  bookmarkCount: number
  categories: string[]
  tags: string[]
}>()

const emit = defineEmits<{
  'update:searchQuery': [value: string]
  'update:selectedCategory': [value: string]
  'update:selectedStatus': [value: StudyStatus | 'ALL']
  toggleTag: [tag: string]
  toggleOnlyBookmarked: []
  reset: []
}>()

const statusOptions: Array<StudyStatus | 'ALL'> = ['ALL', 'learning', 'reviewing', 'mastered']
</script>

<template>
  <section class="filter-panel" aria-label="검색 및 필터">
    <div class="filter-row">
      <input
        type="search"
        class="search-input"
        placeholder="제목, 본문, 태그 검색..."
        :value="searchQuery"
        @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
      />

      <select
        class="filter-select"
        aria-label="카테고리 선택"
        :value="selectedCategory"
        @change="emit('update:selectedCategory', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="cat in categories" :key="cat" :value="cat">
          {{ cat === 'ALL' ? '전체 카테고리' : cat }}
        </option>
      </select>

      <select
        class="filter-select"
        aria-label="학습 상태 선택"
        :value="selectedStatus"
        @change="emit('update:selectedStatus', ($event.target as HTMLSelectElement).value as StudyStatus | 'ALL')"
      >
        <option v-for="st in statusOptions" :key="st" :value="st">
          {{ st === 'ALL' ? '전체 상태' : STATUS_LABELS[st] }}
        </option>
      </select>

      <button
        type="button"
        class="btn-ghost bookmark-filter-btn"
        :class="{ active: onlyBookmarked }"
        :aria-pressed="onlyBookmarked"
        @click="emit('toggleOnlyBookmarked')"
      >
        {{ onlyBookmarked ? '★' : '☆' }} 북마크 ({{ bookmarkCount }})
      </button>

      <button type="button" class="btn-ghost" @click="emit('reset')">초기화</button>
    </div>

    <div v-if="tags.length" class="tag-list">
      <button
        v-for="tag in tags"
        :key="tag"
        type="button"
        class="tag-chip"
        :class="{ active: selectedTag === tag }"
        @click="emit('toggleTag', tag)"
      >
        #{{ tag }}
      </button>
    </div>
  </section>
</template>
