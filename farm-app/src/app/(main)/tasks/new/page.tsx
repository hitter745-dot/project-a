'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createTask } from '../actions'

export default function NewTaskPage() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const todayStr = new Date().toISOString().split('T')[0]

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setError('')
    const fd = new FormData(e.currentTarget)

    try {
      await createTask({
        title: fd.get('title') as string,
        task_date: fd.get('task_date') as string,
        start_time: (fd.get('start_time') as string) || null,
        end_time: (fd.get('end_time') as string) || null,
        required_members: parseInt(fd.get('required_members') as string, 10),
        description: (fd.get('description') as string) || null,
        location: (fd.get('location') as string) || null,
      })
      router.push('/schedule')
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다')
      setPending(false)
    }
  }

  return (
    <div className="min-h-full">
      {/* 헤더 */}
      <header className="bg-white px-4 pt-12 pb-3 shadow-sm flex items-center gap-3">
        <button onClick={() => router.back()} className="p-1 -ml-1">
          <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-gray-900">새 작업 만들기</h1>
      </header>

      <form onSubmit={handleSubmit} className="px-4 pt-6 pb-10 space-y-5">
        <Field label="작업명 *">
          <input
            name="title"
            required
            className={inputCls}
            placeholder="예: 방울토마토 수확"
          />
        </Field>

        <Field label="날짜 *">
          <input
            name="task_date"
            type="date"
            defaultValue={todayStr}
            required
            className={inputCls}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="시작 시간">
            <input
              name="start_time"
              type="time"
              step="1800"
              className={inputCls}
            />
          </Field>
          <Field label="종료 시간">
            <input
              name="end_time"
              type="time"
              step="1800"
              className={inputCls}
            />
          </Field>
        </div>

        <Field label="필요 인원 *">
          <input
            name="required_members"
            type="number"
            min="1"
            max="30"
            defaultValue="2"
            required
            className={inputCls}
          />
        </Field>

        <Field label="장소">
          <input
            name="location"
            className={inputCls}
            placeholder="예: 온실 내부"
          />
        </Field>

        <Field label="설명">
          <textarea
            name="description"
            rows={3}
            className={`${inputCls} resize-none`}
            placeholder="작업에 대한 추가 설명을 입력하세요"
          />
        </Field>

        {error && (
          <div className="py-2.5 px-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full py-3 bg-red-500 text-white font-bold rounded-xl disabled:opacity-50 active:scale-[0.98] transition-transform"
        >
          {pending ? '등록 중...' : '작업 등록'}
        </button>
      </form>
    </div>
  )
}

const inputCls =
  'w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
