'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { insertNutrientRecord, insertHarvestRecord } from '../actions'

type Tab = 'nutrient' | 'harvest'

export default function NewRecordPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('nutrient')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const todayStr = new Date().toISOString().split('T')[0]

  async function handleNutrient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setError('')
    const fd = new FormData(e.currentTarget)

    const parseNum = (key: string) => {
      const v = fd.get(key) as string
      return v ? parseFloat(v) : null
    }

    try {
      await insertNutrientRecord({
        record_date: fd.get('record_date') as string,
        supply_ec: parseNum('supply_ec'),
        supply_ph: parseNum('supply_ph'),
        drain_ec: parseNum('drain_ec'),
        drain_ph: parseNum('drain_ph'),
        notes: (fd.get('notes') as string) || null,
      })
      setSuccess(true)
      setTimeout(() => router.push('/records'), 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다')
    } finally {
      setPending(false)
    }
  }

  async function handleHarvest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setError('')
    const fd = new FormData(e.currentTarget)

    try {
      await insertHarvestRecord({
        harvest_date: fd.get('harvest_date') as string,
        crop_name: (fd.get('crop_name') as string) || '방울토마토',
        quantity: parseFloat(fd.get('quantity') as string),
        unit: 'kg',
        notes: (fd.get('notes') as string) || null,
      })
      setSuccess(true)
      setTimeout(() => router.push('/records'), 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다')
    } finally {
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
        <h1 className="text-xl font-bold text-gray-900">기록 추가</h1>
      </header>

      {/* 탭 */}
      <div className="flex border-b border-gray-100 bg-white">
        {(['nutrient', 'harvest'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setError(''); setSuccess(false) }}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              tab === t
                ? 'text-red-500 border-b-2 border-red-500'
                : 'text-gray-400'
            }`}
          >
            {t === 'nutrient' ? '🧪 EC / pH' : '🍅 수확량'}
          </button>
        ))}
      </div>

      <div className="px-4 pt-6 pb-10">
        {success && (
          <div className="mb-4 py-3 px-4 bg-green-50 text-green-700 rounded-xl text-sm font-medium text-center border border-green-100">
            ✅ 기록이 저장되었습니다
          </div>
        )}

        {tab === 'nutrient' ? (
          <form onSubmit={handleNutrient} className="space-y-5">
            <Field label="측정 날짜 *">
              <input
                name="record_date"
                type="date"
                defaultValue={todayStr}
                required
                className={inputCls}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="급액 EC (mS/cm)">
                <input name="supply_ec" type="number" step="0.01" min="0" max="10" className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="급액 pH">
                <input name="supply_ph" type="number" step="0.01" min="0" max="14" className={inputCls} placeholder="0.0" />
              </Field>
              <Field label="배액 EC (mS/cm)">
                <input name="drain_ec" type="number" step="0.01" min="0" max="10" className={inputCls} placeholder="0.00" />
              </Field>
              <Field label="배액 pH">
                <input name="drain_ph" type="number" step="0.01" min="0" max="14" className={inputCls} placeholder="0.0" />
              </Field>
            </div>

            <Field label="메모">
              <textarea name="notes" rows={2} className={`${inputCls} resize-none`} placeholder="특이사항" />
            </Field>

            {error && <ErrorMsg msg={error} />}

            <SubmitBtn pending={pending} label="EC/pH 기록 저장" />
          </form>
        ) : (
          <form onSubmit={handleHarvest} className="space-y-5">
            <Field label="수확 날짜 *">
              <input
                name="harvest_date"
                type="date"
                defaultValue={todayStr}
                required
                className={inputCls}
              />
            </Field>

            <Field label="품종">
              <input
                name="crop_name"
                defaultValue="방울토마토"
                className={inputCls}
                placeholder="방울토마토"
              />
            </Field>

            <Field label="수확량 (kg) *">
              <div className="relative">
                <input
                  name="quantity"
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  className={`${inputCls} pr-12`}
                  placeholder="0.0"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                  kg
                </span>
              </div>
            </Field>

            <Field label="메모">
              <textarea name="notes" rows={2} className={`${inputCls} resize-none`} placeholder="특이사항" />
            </Field>

            {error && <ErrorMsg msg={error} />}

            <SubmitBtn pending={pending} label="수확 기록 저장" />
          </form>
        )}
      </div>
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

function ErrorMsg({ msg }: { msg: string }) {
  return (
    <div className="py-2.5 px-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
      {msg}
    </div>
  )
}

function SubmitBtn({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full py-3 bg-red-500 text-white font-bold rounded-xl disabled:opacity-50 active:scale-[0.98] transition-transform"
    >
      {pending ? '저장 중...' : label}
    </button>
  )
}
