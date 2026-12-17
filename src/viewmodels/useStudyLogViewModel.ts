import { computed, ref, watch } from 'vue'
import { loadStudyLogs, type StudyLog, type StudyStatus } from '../models/studyLog'
import {
  loadBookmarks,
  loadStatusOverrides,
  loadTheme,
  saveBookmarks,
  saveStatusOverrides,
  saveTheme,
  type ThemeMode,
} from '../models/storage'

export const STATUS_LABELS: Record<StudyStatus, string> = {
  learning: '학습 중',
  reviewing: '복습 필요',
  mastered: '완료',
}

export function useStudyLogViewModel() {
  // --- Model data ---
  const baseLogs = ref<StudyLog[]>(loadStudyLogs())
  const statusOverrides = ref<Record<string, StudyStatus>>(loadStatusOverrides())
  const bookmarkedIds = ref<string[]>(loadBookmarks())

  // --- UI / Filter State ---
  const searchQuery = ref('')
  const selectedCategory = ref<string>('ALL')
  const selectedTag = ref<string | null>(null)
  const selectedStatus = ref<StudyStatus | 'ALL'>('ALL')
  const onlyBookmarked = ref<boolean>(false)
  const selectedLogId = ref<string | null>(baseLogs.value[0]?.id ?? null)
  const theme = ref<ThemeMode>(loadTheme())

  // --- Derived State (ViewModel Computed Properties) ---
  const logs = computed<StudyLog[]>(() =>
    baseLogs.value.map((log) => ({
      ...log,
      status: statusOverrides.value[log.id] ?? log.status,
    })),
  )

  const categories = computed<string[]>(() => {
    const set = new Set(logs.value.map((l) => l.category))
    return ['ALL', ...Array.from(set).sort()]
  })

  const allTags = computed<string[]>(() => {
    const set = new Set<string>()
    for (const log of logs.value) {
      for (const tag of log.tags) set.add(tag)
    }
    return Array.from(set).sort()
  })

  const filteredLogs = computed<StudyLog[]>(() => {
    const q = searchQuery.value.trim().toLowerCase()

    return logs.value.filter((log) => {
      if (selectedCategory.value !== 'ALL' && log.category !== selectedCategory.value) {
        return false
      }
      if (selectedTag.value && !log.tags.includes(selectedTag.value)) {
        return false
      }
      if (selectedStatus.value !== 'ALL' && log.status !== selectedStatus.value) {
        return false
      }
      if (onlyBookmarked.value && !bookmarkedIds.value.includes(log.id)) {
        return false
      }
      if (q) {
        const haystack = [log.title, log.summary, log.category, ...log.tags, log.content]
          .join(' ')
          .toLowerCase()
        return haystack.includes(q)
      }
      return true
    })
  })

  const selectedLog = computed<StudyLog | null>(() => {
    if (!selectedLogId.value) return filteredLogs.value[0] ?? null
    return (
      filteredLogs.value.find((l) => l.id === selectedLogId.value) ??
      filteredLogs.value[0] ??
      null
    )
  })

  const stats = computed(() => {
    const total = logs.value.length
    const mastered = logs.value.filter((l) => l.status === 'mastered').length
    const reviewing = logs.value.filter((l) => l.status === 'reviewing').length
    const learning = logs.value.filter((l) => l.status === 'learning').length
    const completionRate = total === 0 ? 0 : Math.round((mastered / total) * 100)

    return { total, mastered, reviewing, learning, completionRate, tagCount: allTags.value.length }
  })

  // --- Commands (ViewModel Actions) ---
  function selectLog(id: string) {
    selectedLogId.value = id
  }

  function setStatus(id: string, status: StudyStatus) {
    statusOverrides.value = {
      ...statusOverrides.value,
      [id]: status,
    }
    saveStatusOverrides(statusOverrides.value)
  }

  function toggleTag(tag: string) {
    selectedTag.value = selectedTag.value === tag ? null : tag
  }

  function selectStatusFilter(status: StudyStatus | 'ALL') {
    if (status === 'ALL') {
      selectedStatus.value = 'ALL'
    } else {
      selectedStatus.value = selectedStatus.value === status ? 'ALL' : status
    }
  }

  function toggleBookmark(id: string) {
    if (bookmarkedIds.value.includes(id)) {
      bookmarkedIds.value = bookmarkedIds.value.filter((item) => item !== id)
    } else {
      bookmarkedIds.value = [...bookmarkedIds.value, id]
    }
    saveBookmarks(bookmarkedIds.value)
  }

  function toggleOnlyBookmarked() {
    onlyBookmarked.value = !onlyBookmarked.value
  }

  function resetFilters() {
    searchQuery.value = ''
    selectedCategory.value = 'ALL'
    selectedTag.value = null
    selectedStatus.value = 'ALL'
    onlyBookmarked.value = false
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  // Sync theme to document root & localStorage
  watch(
    theme,
    (next) => {
      document.documentElement.setAttribute('data-theme', next)
      saveTheme(next)
    },
    { immediate: true },
  )

  return {
    // State
    searchQuery,
    selectedCategory,
    selectedTag,
    selectedStatus,
    bookmarkedIds,
    onlyBookmarked,
    theme,

    // Computed
    logs,
    categories,
    allTags,
    filteredLogs,
    selectedLog,
    stats,

    // Commands
    selectLog,
    setStatus,
    selectStatusFilter,
    toggleTag,
    toggleBookmark,
    toggleOnlyBookmarked,
    resetFilters,
    toggleTheme,
  }
}
