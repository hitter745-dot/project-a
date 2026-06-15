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
