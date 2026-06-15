'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function postAnonymousMessage(content: string): Promise<void> {
  const trimmed = content.trim()
  if (!trimmed || trimmed.length < 1 || trimmed.length > 500) {
    throw new Error('내용을 1~500자로 입력해주세요.')
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from('anonymous_posts')
    .insert({ content: trimmed })

  if (error) throw new Error(error.message)
  revalidatePath('/board')
  revalidatePath('/')
}
