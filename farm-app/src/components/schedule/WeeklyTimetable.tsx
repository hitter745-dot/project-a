'use client'

import { useRouter } from 'next/navigation'

const HOUR_HEIGHT = 56
const START_HOUR = 8
const END_HOUR = 20
const TOTAL_HEIGHT = (END_HOUR - START_HOUR) * HOUR_HEIGHT
const HOUR_LABELS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i)

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function getTopPx(time: string): number {
  const mins = timeToMinutes(time) - START_HOUR * 60
  return Math.max(0, (mins / 60) * HOUR_HEIGHT)
}

function getHeightPx(start: string, end: string): number {
  const dur = timeToMinutes(end) - timeToMinutes(start)
  return Math.max(24, (dur / 60) * HOUR_HEIGHT)
}

function getLastISOWeek(year: number): number {
  const dec28 = new Date(Date.UTC(year, 11, 28))
  const day = dec28.getUTCDay() || 7
  dec28.setUTCDate(dec28.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(dec28.getUTCFullYear(), 0, 1))
  return Math.ceil(((dec28.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

interface TimetableTask {
  id: string
  title: string
  task_date: string
  start_time: string | null
  end_time: string | null
  required_members: number
  available_count: number
  my_status: string | null
}

interface WeekDay {
  date: string
  dayLabel: string
  shortDate: string
  isToday: boolean
}

interface Props {
  tasks: TimetableTask[]
  weekDays: WeekDay[]
  weekLabel: string
  year: number
  week: number
}

export function WeeklyTimetable({ tasks, weekDays, weekLabel, year, week }: Props) {
  const router = useRouter()

  const navigate = (dir: -1 | 1) => {
    let newWeek = week + dir
    let newYear = year
    if (newWeek < 1) {
      newYear -= 1
      newWeek = getLastISOWeek(newYear)
    } else if (newWeek > getLastISOWeek(year)) {
      newYear += 1
      newWeek = 1
    }
    router.push(`/schedule?year=${newYear}&week=${newWeek}`)
  }

  return (
    <div>
      {/* 주 이동 바 */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-gray-100">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
          aria-label="이전 주"
        >
          <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-center">
          <p className="font-bold text-gray-900 text-sm">{weekLabel}</p>
          <p className="text-xs text-gray-400">
            {weekDays[0]?.shortDate} ~ {weekDays[6]?.shortDate}
          </p>
        </div>
        <button
          onClick={() => navigate(1)}
          className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
          aria-label="다음 주"
        >
          <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* 시간표 */}
      <div className="overflow-x-auto">
        <div style={{ minWidth: '520px' }}>
          {/* 요일 헤더 */}
          <div
            className="grid border-b border-gray-100 bg-white"
            style={{ gridTemplateColumns: '36px repeat(7, 1fr)' }}
          >
            <div className="py-2" />
            {weekDays.map((day, i) => (
              <div
                key={i}
                className={`py-2 text-center border-l border-gray-100 ${day.isToday ? 'bg-red-50' : ''}`}
              >
                <p
                  className={`text-xs font-bold ${
                    day.isToday ? 'text-red-500' : i >= 5 ? 'text-blue-400' : 'text-gray-600'
                  }`}
                >
                  {day.dayLabel}
                </p>
                <p className={`text-[10px] ${day.isToday ? 'text-red-400' : 'text-gray-400'}`}>
                  {day.shortDate}
                </p>
              </div>
            ))}
          </div>

          {/* 바디 */}
          <div
            className="grid relative"
            style={{ gridTemplateColumns: '36px repeat(7, 1fr)' }}
          >
            {/* 시간 레이블 열 */}
            <div className="relative border-r border-gray-100" style={{ height: `${TOTAL_HEIGHT}px` }}>
              {HOUR_LABELS.map(hour => (
                <div
                  key={hour}
                  className="absolute right-1 text-[9px] text-gray-400 leading-none select-none"
                  style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT - 5}px` }}
                >
                  {hour < 10 ? `0${hour}` : hour}
                </div>
              ))}
            </div>

            {/* 요일 열 */}
            {weekDays.map((day, colIndex) => {
              const dayTasks = tasks.filter(
                t => t.task_date === day.date && t.start_time && t.end_time,
              )

              return (
                <div
                  key={colIndex}
                  className={`relative border-l border-gray-100 ${day.isToday ? 'bg-red-50/20' : ''}`}
                  style={{ height: `${TOTAL_HEIGHT}px` }}
                >
                  {/* 시간 격자선 */}
                  {HOUR_LABELS.map(hour => (
                    <div
                      key={hour}
                      className="absolute w-full border-t border-gray-100"
                      style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT}px` }}
                    />
                  ))}
                  {/* 30분 격자선 */}
                  {HOUR_LABELS.slice(0, -1).map(hour => (
                    <div
                      key={`${hour}h`}
                      className="absolute w-full border-t border-gray-50"
                      style={{ top: `${(hour - START_HOUR) * HOUR_HEIGHT + HOUR_HEIGHT / 2}px` }}
                    />
                  ))}

                  {/* 작업 블록 */}
                  {dayTasks.map(task => {
                    const top = getTopPx(task.start_time!)
                    const height = getHeightPx(task.start_time!, task.end_time!)
                    const isFull = task.available_count >= task.required_members
                    const isJoined = task.my_status === 'available'

                    return (
                      <a
                        key={task.id}
                        href={`/tasks/${task.id}`}
                        className={`
                          absolute left-0.5 right-0.5 rounded px-1 py-0.5 overflow-hidden
                          text-[10px] leading-tight cursor-pointer hover:opacity-80 transition-opacity
                          ${isJoined
                            ? 'bg-red-500 text-white border border-red-600'
                            : isFull
                              ? 'bg-gray-100 text-gray-500 border border-gray-200'
                              : 'bg-red-100 text-red-800 border border-red-200'
                          }
                        `}
                        style={{ top: `${top}px`, height: `${height}px` }}
                      >
                        <div className="font-semibold truncate">{task.title}</div>
                        {height > 30 && (
                          <div className="opacity-70">{task.available_count}/{task.required_members}명</div>
                        )}
                      </a>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
