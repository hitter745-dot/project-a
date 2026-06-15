import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { AnonymousPost } from '@/types'

export default async function HomePage() {
  let isLoggedIn = false
  let recentPosts: AnonymousPost[] = []

  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    isLoggedIn = !!user

    const { data } = await supabase
      .from('anonymous_posts')
      .select('id, content, created_at')
      .order('created_at', { ascending: false })
      .limit(3)
    recentPosts = (data ?? []) as AnonymousPost[]
  } catch {
    // Supabase 미설정 시 무시
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ── 상단 헤더 ── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🍅</span>
            <span className="font-black text-gray-900 text-sm tracking-tight">
              Red Flavor Lab Crew
            </span>
          </div>
          <Link
            href={isLoggedIn ? '/schedule' : '/login'}
            className="px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-full transition-colors"
          >
            {isLoggedIn ? '대시보드' : '로그인'}
          </Link>
        </div>
      </header>

      {/* ── 히어로 ── */}
      <section className="relative bg-gradient-to-br from-red-800 via-red-700 to-red-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-white translate-x-20 -translate-y-20" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white -translate-x-16 translate-y-16" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="text-6xl mb-4">🍅</div>
          <h1 className="text-4xl font-black mb-2 tracking-tight">Red Flavor Lab Crew</h1>
          <p className="text-red-200 text-lg font-medium mb-1">빨간맛연구소</p>
          <p className="text-red-300 text-sm">학교 온실 방울토마토 경작 동아리</p>
          <div className="mt-8 flex gap-3 justify-center flex-wrap">
            <Link
              href={isLoggedIn ? '/schedule' : '/login'}
              className="px-6 py-3 bg-white text-red-700 font-bold rounded-xl text-sm hover:bg-red-50 transition-colors shadow-lg"
            >
              {isLoggedIn ? '📅 작업 시간표 보기' : '🔐 로그인하기'}
            </Link>
            <Link
              href="/board"
              className="px-6 py-3 bg-white/20 text-white font-bold rounded-xl text-sm hover:bg-white/30 transition-colors border border-white/30"
            >
              💬 동아리장에게 전하는 말
            </Link>
          </div>
        </div>
      </section>

      {/* ── 이 웹을 만든 이유 ── */}
      <section className="max-w-3xl mx-auto px-4 py-14">
        <SectionTitle>이 웹을 만든 이유</SectionTitle>
        <div className="mt-6 space-y-4 text-gray-700 leading-relaxed text-sm sm:text-base">
          <p>
            우리 빨간맛연구소는 이전에{' '}
            <strong className="text-gray-900">배지 함수율 모니터링 장치</strong>를 시중가의{' '}
            <strong className="text-gray-900">1/10 비용</strong>으로 자체 제작해 온실을
            성공적으로 운영한 경험이 있습니다. 직접 만든 센서가 배지의 수분 상태를 실시간으로
            알려주는 것을 보며, 기술로 농업 문제를 해결할 수 있다는 자신감을 얻었습니다.
          </p>
          <p>
            이번에는{' '}
            <strong className="text-gray-900">인력 관리의 비효율</strong>을 발견했습니다.
            동아리원들이 어떤 작업이 언제 있는지 매번 공지를 확인해야 하고, 참여 신청 과정도
            번거로웠습니다. 이를 해결하기 위해 온실 작업 타임라인 시스템을 만들었습니다.
          </p>
          <p>
            이제 모든 동아리원이{' '}
            <strong className="text-gray-900">이번 주 작업 일정을 한눈에 파악</strong>하고,
            Google 계정으로 로그인해 손쉽게 참여 신청을 할 수 있습니다.
          </p>
        </div>
      </section>

      {/* ── 현재 재배 현황 ── */}
      <section className="bg-red-50 px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <SectionTitle>현재 재배 현황</SectionTitle>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <StatCard label="재배 면적" value="200 m²" sub="약 60평" />
            <StatCard label="총 재배 주수" value="380주" sub="19열 × 5주 × 4열" />
            <StatCard label="식물 밀도" value="1.9주/m²" sub="면적당 주수" />
            <StatCard label="재배 품종" value="2종" sub="TY 노나리 · 레모나 케이" />
            <StatCard label="정식일" value="2025년 9월" sub="방울토마토" />
            <StatCard label="재배 구역" value="1구역" sub="60평 직사각형 온실" />
          </div>
        </div>
      </section>

      {/* ── 주요 기능 ── */}
      <section className="max-w-3xl mx-auto px-4 py-14">
        <SectionTitle>주요 기능</SectionTitle>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FeatureCard
            href={isLoggedIn ? '/schedule' : '/login'}
            emoji="📅"
            title="작업 시간표"
            desc="08:00~20:00 구간의 이번 주 작업을 한눈에 확인하고 참여 신청을 할 수 있습니다."
            cta={isLoggedIn ? '시간표 보기' : '로그인하여 보기'}
          />
          <FeatureCard
            href={isLoggedIn ? '/records' : '/login'}
            emoji="📊"
            title="재배 기록"
            desc="급액·배액 EC/pH와 수확량을 날짜별로 기록하고 추이를 확인할 수 있습니다."
            cta={isLoggedIn ? '기록 보기' : '로그인하여 보기'}
          />
          <FeatureCard
            href="https://yareli-overtrue-scourgingly.ngrok-free.dev/"
            emoji="💧"
            title="배지 함수율 모니터링"
            desc="자체 제작 센서로 온실 배지의 수분 상태를 실시간으로 확인합니다. (시중가 1/10 비용)"
            cta="실시간 모니터링 보기"
            external
          />
          <FeatureCard
            href="/board"
            emoji="💬"
            title="동아리장에게 전하는 말"
            desc="익명으로 동아리장에게 건의사항이나 의견을 전달할 수 있습니다."
            cta="게시판 보기"
          />
        </div>
      </section>

      {/* ── 배지 함수율 모니터링 강조 ── */}
      <section className="bg-slate-900 text-white px-4 py-12">
        <div className="max-w-3xl mx-auto text-center">
          <div className="text-4xl mb-4">💧</div>
          <h2 className="text-xl font-black mb-3">배지 함수율 실시간 모니터링</h2>
          <p className="text-slate-300 text-sm mb-6 max-w-lg mx-auto leading-relaxed">
            자체 제작한 센서가 24시간 온실 배지의 수분 상태를 측정합니다.
            시중 제품의 1/10 비용으로 만들었으며, 현재도 온실에서 운영 중입니다.
          </p>
          <a
            href="https://yareli-overtrue-scourgingly.ngrok-free.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl text-sm transition-colors"
          >
            <span>실시간 데이터 보기</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </div>
      </section>

      {/* ── 게시판 미리보기 ── */}
      <section className="max-w-3xl mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-6">
          <SectionTitle>동아리장에게 전하는 말</SectionTitle>
          <Link href="/board" className="text-sm text-red-500 font-semibold hover:text-red-600">
            전체 보기 →
          </Link>
        </div>

        {recentPosts.length > 0 ? (
          <div className="space-y-3">
            {recentPosts.map(post => (
              <div key={post.id} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <p className="text-gray-700 text-sm leading-relaxed">{post.content}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(post.created_at).toLocaleDateString('ko-KR', {
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-3xl mb-2">💬</p>
            <p className="text-sm">아직 게시글이 없습니다</p>
            <Link
              href="/board"
              className="inline-block mt-3 text-sm text-red-500 font-medium hover:text-red-600"
            >
              첫 번째 메시지 남기기 →
            </Link>
          </div>
        )}
      </section>

      {/* ── 푸터 ── */}
      <footer className="bg-gray-900 text-center py-10 px-4">
        <p className="text-white font-black text-lg mb-1">🍅 Red Flavor Lab Crew</p>
        <p className="text-gray-400 text-xs">빨간맛연구소 · 학교 온실 방울토마토 경작 동아리</p>
        <p className="text-gray-600 text-xs mt-2">인력관리 시스템 v1.0</p>
      </footer>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-black text-gray-900 flex items-center gap-3">
      <span className="w-1 h-6 bg-red-500 rounded-full" />
      {children}
    </h2>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-red-100">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-xl font-black text-red-600">{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
    </div>
  )
}

function FeatureCard({
  href,
  emoji,
  title,
  desc,
  cta,
  external,
}: {
  href: string
  emoji: string
  title: string
  desc: string
  cta: string
  external?: boolean
}) {
  const cls =
    'block bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:border-red-200 hover:shadow-md transition-all'
  const content = (
    <>
      <div className="text-3xl mb-3">{emoji}</div>
      <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed mb-4">{desc}</p>
      <span className="text-sm text-red-500 font-semibold">
        {cta} {external ? '↗' : '→'}
      </span>
    </>
  )

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {content}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  )
}
