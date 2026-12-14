export type StudyStatus = 'learning' | 'reviewing' | 'mastered'

export interface StudyLog {
  id: string
  title: string
  date: string
  category: string
  tags: string[]
  summary: string
  status: StudyStatus
  content: string
}

interface FrontmatterData {
  title?: string
  date?: string
  category?: string
  tags?: string[]
  summary?: string
  status?: StudyStatus
}

function parseFrontmatter(raw: string): { data: FrontmatterData; content: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return { data: {}, content: raw }
  }

  const [, yamlBlock, body] = match
  const data: FrontmatterData = {}

  for (const line of yamlBlock.split(/\r?\n/)) {
    const idx = line.indexOf(':')
    if (idx === -1) continue

    const key = line.slice(0, idx).trim()
    const rawVal = line.slice(idx + 1).trim()

    if (key === 'tags') {
      const cleaned = rawVal.replace(/^\[/, '').replace(/\]$/, '')
      data.tags = cleaned
        .split(',')
        .map((t) => t.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    } else if (key === 'status') {
      if (rawVal === 'learning' || rawVal === 'reviewing' || rawVal === 'mastered') {
        data.status = rawVal
      }
    } else if (key === 'title' || key === 'date' || key === 'category' || key === 'summary') {
      data[key] = rawVal.replace(/^['"]|['"]$/g, '')
    }
  }

  return { data, content: body.trim() }
}

const rawPostModules = import.meta.glob<string>('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function loadStudyLogs(): StudyLog[] {
  const logs: StudyLog[] = []

  for (const [path, raw] of Object.entries(rawPostModules)) {
    const filename = path.split('/').pop() ?? path
    const id = filename.replace(/\.md$/, '')
    const { data, content } = parseFrontmatter(raw)

    logs.push({
      id,
      title: data.title ?? id,
      date: data.date ?? '1970-01-01',
      category: data.category ?? 'General',
      tags: data.tags ?? [],
      summary: data.summary ?? '',
      status: data.status ?? 'learning',
      content,
    })
  }

  return logs.sort((a, b) => b.date.localeCompare(a.date))
}
