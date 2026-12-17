<script setup lang="ts">
import { ref } from 'vue'
import { useStudyLogViewModel } from '../viewmodels/useStudyLogViewModel'
import StatsBar from './components/StatsBar.vue'
import FilterBar from './components/FilterBar.vue'
import StudyLogList from './components/StudyLogList.vue'
import StudyLogDetail from './components/StudyLogDetail.vue'
import UsageGuideView from './UsageGuideView.vue'

const vm = useStudyLogViewModel()
const activeTab = ref<'logs' | 'guide'>('logs')
const isFocusMode = ref(false)
</script>

<template>
  <div class="app-shell">
    <header class="top-nav">
      <div class="brand">
        <span class="brand-badge">MVVM · Vue 3</span>
        <h1>dev-study-log</h1>
      </div>

      <nav class="nav-actions">
        <div class="view-tabs" role="tablist" aria-label="화면 전환">
          <button
            type="button"
            role="tab"
            class="tab-btn"
            :class="{ active: activeTab === 'logs' }"
            :aria-selected="activeTab === 'logs'"
            @click="activeTab = 'logs'"
          >
            학습 일지
          </button>
          <button
            type="button"
            role="tab"
            class="tab-btn"
            :class="{ active: activeTab === 'guide' }"
            :aria-selected="activeTab === 'guide'"
            @click="activeTab = 'guide'"
          >
            사용 가이드
          </button>
        </div>

        <a href="https://redsunset.github.io/" class="nav-link">Hub</a>
        <a href="https://github.com/redsunset/dev-study-log" target="_blank" rel="noreferrer" class="nav-link">
          GitHub
        </a>
        <button type="button" class="btn-ghost" @click="vm.toggleTheme">
          {{ vm.theme.value === 'dark' ? '☀️ 라이트' : '🌙 다크' }}
        </button>
      </nav>
    </header>

    <main class="container">
      <template v-if="activeTab === 'logs'">
        <StatsBar
          :total="vm.stats.value.total"
          :mastered="vm.stats.value.mastered"
          :reviewing="vm.stats.value.reviewing"
          :learning="vm.stats.value.learning"
          :completion-rate="vm.stats.value.completionRate"
          :tag-count="vm.stats.value.tagCount"
          :selected-status="vm.selectedStatus.value"
          @select-status="vm.selectStatusFilter"
        />

        <FilterBar
          v-model:search-query="vm.searchQuery.value"
          v-model:selected-category="vm.selectedCategory.value"
          v-model:selected-status="vm.selectedStatus.value"
          :selected-tag="vm.selectedTag.value"
          :only-bookmarked="vm.onlyBookmarked.value"
          :bookmark-count="vm.bookmarkedIds.value.length"
          :categories="vm.categories.value"
          :tags="vm.allTags.value"
          @toggle-tag="vm.toggleTag"
          @toggle-only-bookmarked="vm.toggleOnlyBookmarked"
          @reset="vm.resetFilters"
        />

        <section class="workspace-grid" :class="{ 'focus-mode': isFocusMode }">
          <StudyLogList
            v-if="!isFocusMode"
            :logs="vm.filteredLogs.value"
            :selected-id="vm.selectedLog.value?.id ?? null"
            :bookmarked-ids="vm.bookmarkedIds.value"
            @select="vm.selectLog"
          />

          <StudyLogDetail
            :log="vm.selectedLog.value"
            :is-bookmarked="Boolean(vm.selectedLog.value && vm.bookmarkedIds.value.includes(vm.selectedLog.value.id))"
            :is-focus-mode="isFocusMode"
            @change-status="vm.setStatus"
            @select-tag="vm.toggleTag"
            @toggle-bookmark="vm.toggleBookmark"
            @toggle-focus="isFocusMode = !isFocusMode"
          />
        </section>
      </template>

      <UsageGuideView v-else />
    </main>
  </div>
</template>
