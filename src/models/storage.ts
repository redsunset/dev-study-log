import type { StudyStatus } from './studyLog'

const STATUS_STORAGE_KEY = 'dev-study-log:status-overrides'
const THEME_STORAGE_KEY = 'dev-study-log:theme'

export type ThemeMode = 'dark' | 'light'

export function loadStatusOverrides(): Record<string, StudyStatus> {
  try {
    const raw = localStorage.getItem(STATUS_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, StudyStatus>) : {}
  } catch {
    return {}
  }
}

export function saveStatusOverrides(overrides: Record<string, StudyStatus>): void {
  try {
    localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(overrides))
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Ignore storage access errors
  }
  return 'dark'
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage access errors
  }
}
