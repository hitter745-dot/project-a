'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const supabaseConfigured =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith('http') ?? false

function LoginContent() {
  const [loading, setLoading] = useState(false)
  const searchParams = useSearchParams()
  const errorMsg = searchParams.get('error')

  const handleGoogleLogin = async () => {
    setLoading(true)
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-white px-4">
      <div className="w-full max-w-sm">
        {/* 로고 */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🍅</div>
          <h1 className="text-2xl font-black text-gray-900">Red Flavor Lab Crew</h1>
          <p className="text-sm text-gray-400 mt-1">빨간맛연구소 경작 동아리</p>
        </div>

        {supabaseConfigured ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-center font-bold text-gray-800 mb-6">로그인</h2>

            {/* 오류 메시지 */}
            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-600 text-center">
                <p className="font-semibold mb-0.5">로그인 실패</p>
                <p className="opacity-80">{decodeURIComponent(errorMsg)}</p>
              </div>
            )}

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="
                w-full flex items-center justify-center gap-3
                py-3 px-4 rounded-xl border border-gray-200
                font-semibold text-gray-700 text-sm
                hover:bg-gray-50 active:bg-gray-100
                disabled:opacity-50 transition-colors
              "
            >
              {loading ? (
                <span className="text-gray-400">Google로 이동 중...</span>
              ) : (
                <>
                  <GoogleIcon />
                  Google 계정으로 로그인
                </>
              )}
            </button>
            <p className="text-center text-xs text-gray-400 mt-4">
              동아리원만 사용할 수 있습니다
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-amber-200 overflow-hidden">
            <div className="bg-amber-50 px-4 py-3 border-b border-amber-200">
              <p className="text-sm font-semibold text-amber-700">
                ⚙️ Supabase 설정이 필요합니다
              </p>
            </div>
            <div className="p-4 space-y-3 text-sm text-gray-600">
              <Step n={1} text="supabase.com 에서 무료 계정 만들기" />
              <Step n={2} text="New project 클릭 → 프로젝트 생성" />
              <Step n={3} text="Settings → API Keys 에서 Publishable key 복사" />
              <Step n={4} text="Settings → Data API 에서 Project URL 복사" />
              <Step n={5} text="farm-app/.env.local 파일에 두 값 붙여넣기" />
              <Step n={6} text="Authentication → Providers → Google 활성화" />
              <Step n={7} text="터미널에서 npm run dev 다시 실행" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 002.38-5.88c0-.57-.05-.66-.15-1.18z" />
      <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 01-7.18-2.54H1.83v2.07A8 8 0 008.98 17z" />
      <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 010-3.04V5.41H1.83a8 8 0 000 7.18l2.67-2.07z" />
      <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 001.83 5.4L4.5 7.49a4.77 4.77 0 014.48-3.3z" />
    </svg>
  )
}

function Step({ n, text }: { n: number; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="shrink-0 w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs font-bold flex items-center justify-center mt-0.5">
        {n}
      </span>
      <span>{text}</span>
    </div>
  )
}
