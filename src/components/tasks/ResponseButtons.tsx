'use client'

import { useOptimistic, useTransition } from 'react'
import { upsertTaskResponse } from '@/app/(main)/tasks/actions'
import type { ResponseStatus } from '@/types'

interface ButtonDef {
  status: ResponseStatus
  label: string
  symbol: string
  activeClass: string
  hoverClass: string
}

const BUTTONS: ButtonDef[] = [
  {
    status:      'available',
    label:       '참여 가능',
    symbol:      '✓',
    activeClass: 'bg-green-500 border-green-500 text-white shadow-green-200 shadow-md',
    hoverClass:  'border-gray-200 text-gray-500 hover:border-green-400 hover:text-green-600',
  },
  {
    status:      'undecided',
    label:       '미정',
    symbol:      '?',
    activeClass: 'bg-amber-400 border-amber-400 text-white shadow-amber-200 shadow-md',
    hoverClass:  'border-gray-200 text-gray-500 hover:border-amber-400 hover:text-amber-600',
  },
  {
    status:      'unavailable',
    label:       '참여 불가',
    symbol:      '✕',
    activeClass: 'bg-red-500 border-red-500 text-white shadow-red-200 shadow-md',
    hoverClass:  'border-gray-200 text-gray-500 hover:border-red-400 hover:text-red-600',
  },
]

interface Props {
  taskId: string
  farmId: string
  initialStatus: ResponseStatus | null
  disabled?: boolean
}

export function ResponseButtons({ taskId, farmId, initialStatus, disabled }: Props) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(
    initialStatus,
    (_: ResponseStatus | null, next: ResponseStatus | null) => next,
  )
  const [isPending, startTransition] = useTransition()

  function handleClick(status: ResponseStatus) {
    if (disabled || isPending) return
    startTransition(async () => {
      setOptimisticStatus(status)
      await upsertTaskResponse(taskId, farmId, status)
    })
  }

  return (
    <div
      className={`
        flex gap-2 w-full
        ${isPending ? 'pointer-events-none' : ''}
      `}
      aria-label="참여 응답"
    >
      {BUTTONS.map(({ status, label, symbol, activeClass, hoverClass }) => {
        const isActive = optimisticStatus === status
        return (
          <button
            key={status}
            onClick={() => handleClick(status)}
            disabled={disabled}
            aria-pressed={isActive}
            className={`
              flex-1 flex flex-col items-center gap-1 py-3 rounded-xl border-2
              text-sm font-medium transition-all duration-150
              active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
              ${isActive ? activeClass : `bg-white ${hoverClass}`}
            `}
          >
            <span className={`text-lg font-bold leading-none ${isActive ? '' : 'opacity-70'}`}>
              {symbol}
            </span>
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
