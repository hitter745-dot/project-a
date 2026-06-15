'use client'

import { useState, useTransition } from 'react'
import { postAnonymousMessage } from './actions'

const MAX = 500

export function BoardForm() {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setDone(false)

    startTransition(async () => {
      try {
        await postAnonymousMessage(content)
        setContent('')
        setDone(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류가 발생했습니다')
      }
    })
  }

  if (done) {
    return (
      <div className="bg-green-50 border border-green-100 rounded-2xl p-5 text-center">
        <p className="text-2xl mb-2">💌</p>
        <p className="text-green-700 font-semibold text-sm">메시지가 전달되었습니다!</p>
        <button
          onClick={() => setDone(false)}
          className="mt-3 text-sm text-green-600 underline underline-offset-2"
        >
          또 보내기
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <label className="block text-sm font-bold text-gray-800 mb-3">
        동아리장에게 익명으로 메시지 보내기
      </label>
      <textarea
        value={content}
        onChange={e => setContent(e.target.value.slice(0, MAX))}
        rows={3}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
        placeholder="건의사항, 의견, 하고 싶은 말 무엇이든 괜찮아요!"
        disabled={isPending}
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-gray-400">{content.length} / {MAX}</span>
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
      <button
        type="submit"
        disabled={isPending || content.trim().length === 0}
        className="mt-3 w-full py-2.5 bg-red-500 text-white font-bold rounded-xl text-sm disabled:opacity-40 active:scale-[0.98] transition-transform"
      >
        {isPending ? '전송 중...' : '익명으로 보내기'}
      </button>
    </form>
  )
}
