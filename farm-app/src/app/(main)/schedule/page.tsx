import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { WeeklyTimetable } from '@/components/schedule/WeeklyTimetable'
import { getISOWeek, getWeekDays } from '@/lib/utils'

interface Props {
  searchParams: Promise<{ year?: string; week?: string }>
}

export default async function SchedulePage({ searchParams }: Props) {
  const params = await searchParams
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date()
  const defaultWeek = getISOWeek(today)
  const year = parseInt(params.year ?? String(defaultWeek.year), 10)
  const week = parseInt(params.week ?? String(defaultWeek.week), 10)

  const { data: membership } = await supabase
    .from('memberships')
    .select('farm_id, role')
    .eq('user_id', user.id)
    .maybeSingle()

  const weekDays = getWeekDays(year, week)
  const startDate = weekDays[0].date
  const endDate = weekDays[6].date

  type TaskRow = {
    id: string
    title: string
    task_date: string
    start_time: string | null
    end_time: string | null
    required_members: number
    available_count: number
    my_status: string | null
  }
  let tasks: TaskRow[] = []

  if (membership) {
    const { data: rawTasks } = await supabase
      .from('tasks')
      .select('id, title, task_date, start_time, end_time, required_members, responses:task_responses(user_id, status)')
      .eq('farm_id', membership.farm_id)
      .gte('task_date', startDate)
      .lte('task_date', endDate)
      .neq('status', 'cancelled')
      .order('task_date')
      .order('start_time')

    tasks = (rawTasks ?? []).map(task => {
      const responses = (task.responses ?? []) as Array<{ user_id: string; status: string }>
      return {
        id: task.id,
        title: task.title,
        task_date: task.task_date,
        start_time: task.start_time,
        end_time: task.end_time,
        required_members: task.required_members,
        available_count: responses.filter(r => r.status === 'available').length,
        my_status: responses.find(r => r.user_id === user.id)?.status ?? null,
      }
    })
  }

  const isManager =
    membership?.role === 'admin' || membership?.role === 'manager'
  const weekLabel = `${year}년 ${week}주차`

  return (
    <div className="min-h-full">
      {/* 헤더 */}
      <header className="bg-white px-4 pt-12 pb-3 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">작업 시간표</h1>
          {isManager && (
            <Link
              href="/tasks/new"
              className="w-9 h-9 rounded-full bg-red-500 text-white flex items-center justify-center shadow active:scale-90 transition-transform"
              aria-label="새 작업 추가"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </Link>
          )}
        </div>
      </header>

      {!membership ? (
        <div className="text-center py-24 px-4">
          <p className="text-5xl mb-4">🌱</p>
          <p className="text-gray-500 font-medium">농장에 참여하지 않았습니다</p>
          <p className="text-sm text-gray-400 mt-1">관리자에게 초대 코드를 받아 가입해 주세요</p>
        </div>
      ) : (
        <>
          <WeeklyTimetable
            tasks={tasks}
            weekDays={weekDays}
            weekLabel={weekLabel}
            year={year}
            week={week}
          />

          {/* 범례 */}
          <div className="px-4 py-4 flex flex-wrap gap-4 text-xs text-gray-500 border-t border-gray-100">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500 inline-block" />
              참여 신청 완료
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-100 border border-red-200 inline-block" />
              신청 가능
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-gray-100 border border-gray-200 inline-block" />
              마감
            </span>
          </div>

          {tasks.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm">이번 주 등록된 작업이 없습니다</p>
              {isManager && (
                <Link
                  href="/tasks/new"
                  className="inline-block mt-3 text-sm text-red-500 font-semibold"
                >
                  + 작업 추가하기
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
