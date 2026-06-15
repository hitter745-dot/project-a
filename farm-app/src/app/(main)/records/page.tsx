import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { NutrientRecord, HarvestRecord } from '@/types'

const DAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

function fmtDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return `${d.getMonth() + 1}/${d.getDate()} (${DAYS[d.getDay()]})`
}

export default async function RecordsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership } = await supabase
    .from('memberships')
    .select('farm_id, role')
    .eq('user_id', user.id)
    .maybeSingle()

  let nutrientRecords: NutrientRecord[] = []
  let harvestRecords: HarvestRecord[] = []

  if (membership) {
    const [nuRes, hvRes] = await Promise.all([
      supabase
        .from('nutrient_records')
        .select('id, farm_id, record_date, record_time, supply_ec, supply_ph, drain_ec, drain_ph, notes, created_at')
        .eq('farm_id', membership.farm_id)
        .order('record_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('harvest_records')
        .select('id, farm_id, harvest_date, crop_name, quantity, unit, notes, created_at')
        .eq('farm_id', membership.farm_id)
        .order('harvest_date', { ascending: false })
        .limit(30),
    ])
    nutrientRecords = (nuRes.data ?? []) as NutrientRecord[]
    harvestRecords = (hvRes.data ?? []) as HarvestRecord[]
  }

  const isManager =
    membership?.role === 'admin' || membership?.role === 'manager'
  const totalHarvest = harvestRecords.reduce((s, r) => s + (r.quantity ?? 0), 0)

  return (
    <div className="min-h-full">
      {/* 헤더 */}
      <header className="bg-white px-4 pt-12 pb-3 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">재배 기록</h1>
          {isManager && (
            <Link
              href="/records/new"
              className="px-3 py-1.5 bg-red-500 text-white text-sm font-bold rounded-lg"
            >
              + 기록 추가
            </Link>
          )}
        </div>
      </header>

      <div className="px-4 pt-5 pb-10 space-y-8">
        {/* EC/pH 기록 */}
        <section>
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-blue-400 rounded-full" />
            EC / pH 기록
          </h2>
          {nutrientRecords.length === 0 ? (
            <EmptyState emoji="🧪" text="아직 EC/pH 기록이 없습니다" />
          ) : (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div
                className="grid text-[11px] font-semibold text-gray-500 bg-gray-50 border-b border-gray-100"
                style={{ gridTemplateColumns: '80px repeat(4, 1fr)' }}
              >
                <div className="py-2.5 px-3">날짜</div>
                <div className="py-2.5 text-center">급액 EC</div>
                <div className="py-2.5 text-center">급액 pH</div>
                <div className="py-2.5 text-center">배액 EC</div>
                <div className="py-2.5 text-center">배액 pH</div>
              </div>
              {nutrientRecords.map((r, i) => (
                <div
                  key={r.id}
                  className={`grid text-xs ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}
                  style={{ gridTemplateColumns: '80px repeat(4, 1fr)' }}
                >
                  <div className="py-2 px-3 text-gray-500 font-medium">
                    {fmtDate(r.record_date)}
                  </div>
                  <Cell val={r.supply_ec} unit="mS" />
                  <Cell val={r.supply_ph} />
                  <Cell val={r.drain_ec} unit="mS" />
                  <Cell val={r.drain_ph} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 수확 기록 */}
        <section>
          <h2 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-1 h-4 bg-red-400 rounded-full" />
            수확 기록
          </h2>
          {harvestRecords.length === 0 ? (
            <EmptyState emoji="🍅" text="아직 수확 기록이 없습니다" />
          ) : (
            <div className="space-y-2">
              {harvestRecords.map(r => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-gray-600">{fmtDate(r.harvest_date)}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{r.crop_name}</p>
                    {r.notes && <p className="text-xs text-gray-400 mt-0.5">{r.notes}</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-black text-red-600 text-xl">{r.quantity}</p>
                    <p className="text-xs text-gray-400">{r.unit}</p>
                  </div>
                </div>
              ))}
              {/* 합계 */}
              <div className="bg-red-50 rounded-2xl p-4 flex items-center justify-between border border-red-100">
                <p className="text-sm font-bold text-red-700">총 수확량</p>
                <p className="font-black text-red-600 text-2xl">
                  {totalHarvest.toFixed(1)}{' '}
                  <span className="text-sm font-semibold">kg</span>
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function Cell({ val, unit }: { val: number | null; unit?: string }) {
  return (
    <div className="py-2 text-center text-gray-700">
      {val != null ? (unit ? `${val} ${unit}` : String(val)) : '-'}
    </div>
  )
}

function EmptyState({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="text-center py-10 text-gray-400 bg-gray-50 rounded-2xl border border-gray-100">
      <p className="text-4xl mb-2">{emoji}</p>
      <p className="text-sm">{text}</p>
    </div>
  )
}
