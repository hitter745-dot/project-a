import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { BoardForm } from './BoardClient'
import type { AnonymousPost } from '@/types'

export default async function BoardPage() {
  let posts: AnonymousPost[] = []

  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('anonymous_posts')
      .select('id, content, created_at')
      .order('created_at', { ascending: false })
      .limit(50)
    posts = (data ?? []) as AnonymousPost[]
  } catch {
    // Supabase 미설정 시 무시
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="p-1 -ml-1 text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-lg font-black text-gray-900">동아리장에게 전하는 말</h1>
            <p className="text-xs text-gray-400">익명 게시판 · Red Flavor Lab Crew</p>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* 글쓰기 폼 */}
        <BoardForm />

        {/* 게시글 목록 */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 mb-3">
            전체 메시지 {posts.length > 0 ? `(${posts.length}개)` : ''}
          </h2>

          {posts.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">💬</p>
              <p className="text-sm">아직 메시지가 없습니다</p>
              <p className="text-xs mt-1">첫 번째로 메시지를 남겨보세요!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((post, i) => (
                <PostCard key={post.id} post={post} index={posts.length - i} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function PostCard({ post, index }: { post: AnonymousPost; index: number }) {
  const date = new Date(post.created_at)
  const label = date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
  const time = date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start gap-3">
        <div className="shrink-0 w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-xs font-bold text-red-400">
          {index}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap break-words">
            {post.content}
          </p>
          <p className="text-xs text-gray-400 mt-2">
            {label} {time}
          </p>
        </div>
      </div>
    </div>
  )
}
