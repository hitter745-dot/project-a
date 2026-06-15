import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ResponseButtons } from '@/components/tasks/ResponseButtons'
import { ParticipantList } from '@/components/tasks/ParticipantList'
import { formatDateLabel, formatTimeRange, isPast, toDateStr } from '@/lib/utils'
import type { TaskDetail } from '@/types'

const TASK_STATUS_LABEL: Record<string, string> = {
  open:        '모집 중',
  in_progress: '진행 중',
  done:        '완료',
  cancelled:   '취소됨',
}

const TASK_STATUS_STYLE: Record<string, string> = {
  open:        'bg-green-100 text-green-700',
  in_progress: 'bg-blue-100  text-blue-700',
  done:        'bg-gray-100  text-gray-500',
  cancelled:   'bg-red-100   text-red-500',
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function TaskDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch task + zone + all responses (with user info)
  const { data: taskData } = await supabase
    .from('tasks')
    .select(`
      *,
      zone:zones(id, name, crop_type, is_active),
      responses:task_responses(
        *,
        user:users(id, name, avatar_url)
      )
    `)
    .eq('id', id)
    .single()

  if (!taskData) notFound()

  const task = taskData as unknown as TaskDetail

  // Verify viewer is a farm member
  const { data: membership } = await supabase
    .from('memberships')
    .select('role')
    .eq('farm_id', task.farm_id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (!membership) notFound()

  const isManager = membership.role === 'admin' || membership.role === 'manager'
  const isClosed  = task.status === 'done' || task.status === 'cancelled'
  const past      = isPast(task.task_date)
  const isTaskDay = task.task_date <= toDateStr(new Date())

  const myResponse      = task.responses.find(r => r.user_id === user.id)
  const availableCount  = task.responses.filter(r => r.status === 'available').length
  const undecidedCount  = task.responses.filter(r => r.status === 'undecided').length
  const unavailableCount= task.responses.filter(r => r.status === 'unavailable').length
  const isFull          = availableCount >= task.required_members
  const shortage        = Math.max(0, task.required_members - availableCount)
  const fillPct         = Math.min(100, Math.round((availableCount / task.required_members) * 100))

  const dateLabel = formatDateLabel(task.task_date)
  const timeRange = formatTimeRange(task.start_time, task.end_time)
  const placeName = task.location ?? task.zone?.name

  return (
    <div className="min-h-full bg-gray-50">

      {/* ── header ── */}
      <header className="bg-white px-4 pt-12 pb-5">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-1 text-sm text-gray-500 mb-4 -ml-0.5"
        >
          <ChevronLeftIcon />
          작업 목록
        </Link>

        {/* status badge */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${TASK_STATUS_STYLE[task.status]}`}>
            {TASK_STATUS_LABEL[task.status]}
          </span>
          {past && task.status === 'open' && (
            <span className="text-xs text-gray-400">마감됨</span>
          )}
        </div>

        <h1 className="text-xl font-bold text-gray-900 leading-snug mb-4">{task.title}</h1>

        {/* meta rows */}
        <dl className="space-y-1.5">
          <MetaRow icon="📅">
            <span>{dateLabel}</span>
            {timeRange && <span className="text-gray-500 ml-1">· {timeRange}</span>}
          </MetaRow>
          {placeName && (
            <MetaRow icon="📍">
              <span>{task.location}</span>
              {task.zone?.name && (
                <span className="text-gray-500">
                  {task.location ? ` (${task.zone.name})` : task.zone.name}
                </span>
              )}
            </MetaRow>
          )}
          {task.zone?.crop_type && (
            <MetaRow icon="🌿">{task.zone.crop_type}</MetaRow>
          )}
        </dl>
      </header>

      {/* ── body ── */}
      <div className={`px-4 pt-4 space-y-3 ${isClosed ? 'pb-8' : 'pb-36'}`}>

        {/* description */}
        {task.description && (
          <section className="bg-white rounded-2xl p-4">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              작업 내용
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {task.description}
            </p>
          </section>
        )}

        {/* member count */}
        <section className="bg-white rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              인원 현황
            </h2>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
              isFull ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'
            }`}>
              {isFull ? '정원 완료' : `${shortage}명 부족`}
            </span>
          </div>

          {/* progress bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>참여 가능</span>
              <span>{availableCount} / {task.required_members}명</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isFull ? 'bg-green-500' : 'bg-orange-400'
                }`}
                style={{ width: `${fillPct}%` }}
              />
            </div>
          </div>

          {/* stats grid */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: '참여 가능', value: availableCount,   color: 'text-green-600' },
              { label: '미정',       value: undecidedCount,   color: 'text-amber-500' },
              { label: '참여 불가',  value: unavailableCount, color: 'text-red-500'   },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-gray-50 rounded-xl py-3">
                <div className={`text-xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-gray-400 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* participant list */}
        <section className="bg-white rounded-2xl p-4">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            참여자 목록
          </h2>
          <ParticipantList
            responses={task.responses}
            requiredMembers={task.required_members}
          />
        </section>

        {/* attendance button (admin/manager, task day or after) */}
        {isManager && isTaskDay && (
          <Link
            href={`/tasks/${id}/attendance`}
            className="
              block w-full py-3.5
              bg-gray-800 text-white text-sm font-bold
              rounded-2xl text-center
              active:scale-95 transition-transform
            "
          >
            출석 체크
          </Link>
        )}
      </div>

      {/* ── fixed bottom: response buttons ── */}
      {!isClosed && (
        <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-gray-100">
          <div className="max-w-md mx-auto px-4 pt-3 pb-8">
            <p className="text-xs text-center text-gray-400 mb-2">나의 참여 응답</p>
            <ResponseButtons
              taskId={task.id}
              farmId={task.farm_id}
              initialStatus={myResponse?.status ?? null}
              disabled={past && task.status !== 'open'}
            />
          </div>
        </div>
      )}
    </div>
  )
}

/* ── helpers ──────────────────────────────────────────────────────────── */

function MetaRow({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-700">
      <span className="w-5 text-center shrink-0">{icon}</span>
      <span>{children}</span>
    </div>
  )
}

function ChevronLeftIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  )
}
