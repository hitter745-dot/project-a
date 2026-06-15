import Link from 'next/link'
import type { TaskWithMeta } from '@/types'
import { formatTimeRange, isToday, isTomorrow, isPast } from '@/lib/utils'

const MY_STATUS_STYLE: Record<string, string> = {
  available:   'bg-green-100 text-green-700',
  unavailable: 'bg-red-100   text-red-600',
  undecided:   'bg-amber-100 text-amber-700',
}

const MY_STATUS_LABEL: Record<string, string> = {
  available:   '참여 가능',
  unavailable: '참여 불가',
  undecided:   '미정',
}

const TASK_STATUS_CONFIG: Record<string, { label: string; style: string }> = {
  open:        { label: '모집 중',  style: 'bg-green-100 text-green-700' },
  in_progress: { label: '진행 중',  style: 'bg-blue-100  text-blue-700'  },
  done:        { label: '완료',     style: 'bg-gray-100  text-gray-500'  },
  cancelled:   { label: '취소됨',   style: 'bg-red-100   text-red-500'   },
}

export function TaskCard({ task }: { task: TaskWithMeta }) {
  const {
    id, title, task_date, start_time, end_time,
    location, zone, required_members, available_count, my_status, status,
  } = task

  const today     = isToday(task_date)
  const tomorrow  = isTomorrow(task_date)
  const past      = isPast(task_date)
  const isFull    = available_count >= required_members
  const shortage  = Math.max(0, required_members - available_count)
  const fillPct   = Math.min(100, Math.round((available_count / required_members) * 100))
  const timeRange = formatTimeRange(start_time, end_time)
  const placeName = location ?? zone?.name

  return (
    <Link href={`/tasks/${id}`}>
      <article
        className={`
          bg-white rounded-2xl p-4 shadow-sm border
          transition-all active:scale-[0.98] active:shadow-none
          ${today   ? 'border-green-400'  : 'border-gray-100'}
          ${past && status === 'open' ? 'opacity-60' : ''}
        `}
      >
        {/* ── top row: day badges + my-status ── */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {today && (
              <span className="text-xs font-bold bg-green-500 text-white px-2 py-0.5 rounded-full">
                오늘
              </span>
            )}
            {tomorrow && (
              <span className="text-xs font-bold bg-blue-500 text-white px-2 py-0.5 rounded-full">
                내일
              </span>
            )}
            {status !== 'open' && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${TASK_STATUS_CONFIG[status].style}`}>
                {TASK_STATUS_CONFIG[status].label}
              </span>
            )}
          </div>

          <span
            className={`
              shrink-0 text-xs font-medium px-2 py-0.5 rounded-full
              ${my_status ? MY_STATUS_STYLE[my_status] : 'bg-gray-100 text-gray-400'}
            `}
          >
            {my_status ? MY_STATUS_LABEL[my_status] : '미응답'}
          </span>
        </div>

        {/* ── title ── */}
        <h3 className="font-semibold text-gray-900 text-[15px] leading-snug mb-2">
          {title}
        </h3>

        {/* ── meta ── */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 mb-3">
          {timeRange && (
            <span className="flex items-center gap-1">
              <ClockIcon />
              {timeRange}
            </span>
          )}
          {placeName && (
            <span className="flex items-center gap-1">
              <PinIcon />
              {placeName}
            </span>
          )}
          {zone?.crop_type && (
            <span className="flex items-center gap-1">
              <LeafIcon />
              {zone.crop_type}
            </span>
          )}
        </div>

        {/* ── progress bar ── */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className={isFull ? 'text-green-600 font-medium' : 'text-orange-500 font-medium'}>
              {isFull ? '정원 완료' : `${shortage}명 부족`}
            </span>
            <span className="text-gray-400">{available_count} / {required_members}명</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isFull
                  ? 'bg-green-500'
                  : available_count > 0
                  ? 'bg-orange-400'
                  : 'bg-gray-200'
              }`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>
      </article>
    </Link>
  )
}

function ClockIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

function LeafIcon() {
  return (
    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3s2 9 6 12c3 2 7 1 10-1-1-6-5-10-10-11H5z" />
    </svg>
  )
}
