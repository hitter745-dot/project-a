import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { BottomNav } from '@/components/layout/BottomNav'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
  } catch {
    // Supabase 미설정 또는 연결 오류 → 로그인 페이지로 이동
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto relative min-h-screen">
        <main className="pb-20">{children}</main>
        <BottomNav />
      </div>
    </div>
  )
}
