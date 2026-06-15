import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { TaskCard } from '@/components/tasks/TaskCard'
import { getWeekRange, formatDateLabel, groupByDate, isToday } from '@/lib/utils'
import type { TaskWithMeta } from '@/types'

export default async function TasksPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch first farm membership
  const { data: membership } = await supabase
    .from('memberships')
    .select('farm_id, role, farm:farms(id, name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (!membership) {
    return <NoFarmState />
  }

  const farmId = membership.farm_id
  const isManager = membership.role === 'admin' || membership.role === 'manager'
  const { start, end } = getWeekRange()

  const { data: rawTasks } = await supabase
    .from('tasks')
    .select(`
      *,
      zone:zones(id, name, crop_type, is_active),
      responses:task_responses(user_id, status)
    `)
    .eq('farm_id', farmId)
    .gte('task_date', start)
    .lte('task_date', end)
    .neq('status', 'cancelled')
    .order('task_date', { ascending: true })
    .order('start_time', { ascending: true, nullsFirst: false })

  const tasks: TaskWithMeta[] = (rawTasks ?? []).map(task => {
    const responses = task.responses as Array<{ user_id: string; status: string }>
    return {
      ...task,
      zone: task.zone ?? null,
      available_count: responses.filter(r => r.status === 'available').length,
      my_status: (responses.find(r => r.user_id === user.id)?.status ?? null) as TaskWithMeta['my_status'],
    }
  })

  const grouped  = groupByDate(tasks)
  const dateKeys = Array.from(grouped.keys())
  const farmRaw  = membership.farm
  const farm     = (Array.isArray(farmRaw) ? farmRaw[0] : farmRaw) as { name: string } | null

  return (
    <div className="min-h-full">
      {/* ── sticky header ── */}
      <header className="bg-white px-4 pt-12 pb-3 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            {farm && (
              <p className="text-xs text-gray-400 mb-0.5 leading-none">{farm.name}</p>
            )}
            <h1 className="text-xl font-bold text-gray-900">이번 주 작업</h1>
          </div>

          {isManager && (
            <Link
              href="/tasks/new"
              aria-label="새 작업 만들기"
              className="
                w-9 h-9 rounded-full bg-green-500 text-white
                flex items-center justify-center shadow
                active:scale-90 transition-transform
              "
            >
              <PlusIcon />
            </Link>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-1">
          {start.replace(/-/g, '.')} ~ {end.replace(/-/g, '.')}
        </p>
      </header>

      {/* ── task list ── */}
      <div className="px-4 pt-4 pb-8 space-y-6">
        {tasks.length === 0 ? (
          <div className="text-center py-24">
            <span className="text-5xl">📋</span>
            <p className="mt-4 text-gray-400 font-medium text-sm">
              이번 주 등록된 작업이 없습니다
            </p>
            {isManager && (
              <Link
                href="/tasks/new"
                className="
                  inline-block mt-4 px-5 py-2.5
                  bg-green-500 text-white text-sm font-semibold
                  rounded-xl active:scale-95 transition-transform
                "
              >
                첫 작업 만들기
              </Link>
            )}
          </div>
        ) : (
          dateKeys.map(date => {
            const dayTasks = grouped.get(date)!
            const label    = formatDateLabel(date)
            const today    = isToday(date)

            return (
              <section key={date}>
                <h2 className={`text-sm font-semibold mb-2.5 ${today ? 'text-green-600' : 'text-gray-400'}`}>
                  {label}
                </h2>
                <div className="space-y-3">
                  {dayTasks.map(task => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                </div>
              </section>
            )
          })
        )}
      </div>
    </div>
  )
}

function NoFarmState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
      <span className="text-6xl mb-5">🌱</span>
      <h2 className="text-lg font-bold text-gray-800 mb-2">농장에 참여하지 않았습니다</h2>
      <p className="text-sm text-gray-500">관리자에게 초대 코드를 받아 가입해 주세요</p>
    </div>
  )
}

function PlusIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  )
}
