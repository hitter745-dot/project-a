'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

async function getAuthAndFarm() {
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
  return { supabase, user, membership }
}

export async function insertNutrientRecord(data: {
  record_date: string
  supply_ec: number | null
  supply_ph: number | null
  drain_ec: number | null
  drain_ph: number | null
  notes: string | null
}): Promise<void> {
  const { supabase, user, membership } = await getAuthAndFarm()

  const { error } = await supabase.from('nutrient_records').insert({
    ...data,
    farm_id: membership.farm_id,
    recorded_by: user.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/records')
}

export async function insertHarvestRecord(data: {
  harvest_date: string
  crop_name: string
  quantity: number
  unit: string
  notes: string | null
}): Promise<void> {
  const { supabase, user, membership } = await getAuthAndFarm()

  const { error } = await supabase.from('harvest_records').insert({
    ...data,
    farm_id: membership.farm_id,
    recorded_by: user.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/records')
}
