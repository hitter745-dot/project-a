'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ResponseStatus } from '@/types'

export async function upsertTaskResponse(
  taskId: string,
  farmId: string,
  status: ResponseStatus,
): Promise<void> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) throw new Error('로그인이 필요합니다.')

  const { error } = await supabase.from('task_responses').upsert(
    { task_id: taskId, farm_id: farmId, user_id: user.id, status },
    { onConflict: 'task_id,user_id' },
  )

  if (error) throw new Error(error.message)

  revalidatePath('/tasks')
  revalidatePath(`/tasks/${taskId}`)
}

export async function createTask(data: {
  title: string
  task_date: string
  start_time: string | null
  end_time: string | null
  required_members: number
  description: string | null
  location: string | null
}): Promise<void> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()
  if (authError || !user) throw new Error('로그인이 필요합니다.')

  const { data: membership } = await supabase
    .from('memberships')
    .select('farm_id, role')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!membership) throw new Error('농장에 참여하지 않았습니다.')
  if (membership.role !== 'admin' && membership.role !== 'manager') {
    throw new Error('작업을 생성할 권한이 없습니다.')
  }

  const { error } = await supabase.from('tasks').insert({
    ...data,
    farm_id: membership.farm_id,
    created_by: user.id,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/schedule')
  revalidatePath('/tasks')
}
