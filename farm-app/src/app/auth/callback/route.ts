import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const errorParam = searchParams.get('error')
  const errorDesc = searchParams.get('error_description')
  const next = searchParams.get('next') ?? '/schedule'

  // Supabase 가 에러를 콜백 URL 에 담아 보낸 경우
  if (errorParam) {
    const msg = encodeURIComponent(errorDesc ?? errorParam)
    return NextResponse.redirect(new URL(`/login?error=${msg}`, origin))
  }

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(next, origin))
    }
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(error.message)}`, origin),
    )
  }

  return NextResponse.redirect(new URL('/login?error=인증+코드가+없습니다', origin))
}
