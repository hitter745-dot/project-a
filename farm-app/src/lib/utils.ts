/** Returns YYYY-MM-DD strings for Monday–Sunday of the current week. */
export function getWeekRange(): { start: string; end: string } {
  const today = new Date()
  const day = today.getDay() // 0=Sun
  const mondayOffset = day === 0 ? -6 : 1 - day

  const monday = new Date(today)
  monday.setDate(today.getDate() + mondayOffset)

  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  const fmt = (d: Date) => d.toISOString().split('T')[0]
  return { start: fmt(monday), end: fmt(sunday) }
}

export function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0]
}

/** '오늘', '내일', or '6월 16일 (월)' */
export function formatDateLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  if (date.getTime() === today.getTime()) return '오늘'
  if (date.getTime() === tomorrow.getTime()) return '내일'

  return date.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return `${d.getMonth() + 1}/${d.getDate()} (${DAYS[d.getDay()]})`
}

export function formatTime(timeStr: string | null | undefined): string {
  if (!timeStr) return ''
  const [hStr, mStr] = timeStr.split(':')
  const h = parseInt(hStr, 10)
  const period = h < 12 ? '오전' : '오후'
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${period} ${display}:${mStr}`
}

export function formatTimeRange(
  start: string | null | undefined,
  end: string | null | undefined,
): string {
  if (!start) return ''
  return end ? `${formatTime(start)} ~ ${formatTime(end)}` : formatTime(start)
}

export function isToday(dateStr: string): boolean {
  return dateStr === toDateStr(new Date())
}

export function isTomorrow(dateStr: string): boolean {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return dateStr === toDateStr(d)
}

export function isPast(dateStr: string): boolean {
  return dateStr < toDateStr(new Date())
}

export function groupByDate<T extends { task_date: string }>(items: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const item of items) {
    const key = item.task_date
    const bucket = map.get(key) ?? []
    bucket.push(item)
    map.set(key, bucket)
  }
  return map
}

// ── ISO Week utilities ────────────────────────────────────────────────────────

export function getISOWeek(date: Date): { year: number; week: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayOfWeek = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayOfWeek)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return { year: d.getUTCFullYear(), week }
}

export function getWeekStartDate(year: number, week: number): Date {
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const dayOfWeek = jan4.getUTCDay() || 7
  const start = new Date(jan4)
  start.setUTCDate(jan4.getUTCDate() - dayOfWeek + 1 + (week - 1) * 7)
  return start
}

const DAY_LABELS_KO = ['월', '화', '수', '목', '금', '토', '일'] as const

export function getWeekDays(year: number, week: number): Array<{
  date: string
  dayLabel: string
  shortDate: string
  isToday: boolean
}> {
  const start = getWeekStartDate(year, week)
  const todayStr = toDateStr(new Date())

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setUTCDate(start.getUTCDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    return {
      date: dateStr,
      dayLabel: DAY_LABELS_KO[i],
      shortDate: `${d.getUTCMonth() + 1}/${d.getUTCDate()}`,
      isToday: dateStr === todayStr,
    }
  })
}
