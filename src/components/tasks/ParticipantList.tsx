import type { TaskResponseWithUser } from '@/types'

interface Props {
  responses: TaskResponseWithUser[]
  requiredMembers: number
}

export function ParticipantList({ responses, requiredMembers }: Props) {
  // Sort 'available' by updated_at ascending (earlier = higher priority for slots)
  const allAvailable = [...responses]
    .filter(r => r.status === 'available')
    .sort((a, b) => a.updated_at.localeCompare(b.updated_at))

  const confirmed  = allAvailable.slice(0, requiredMembers)
  const waitlisted = allAvailable.slice(requiredMembers)
  const unavailable = responses.filter(r => r.status === 'unavailable')
  const undecided   = responses.filter(r => r.status === 'undecided')

  if (responses.length === 0) {
    return (
      <p className="text-sm text-gray-400 py-4 text-center">아직 응답한 구성원이 없습니다</p>
    )
  }

  return (
    <div className="space-y-5">
      <Section
        title="참여 확정"
        count={confirmed.length}
        total={requiredMembers}
        badgeClass="bg-green-100 text-green-700"
        emptyText="아직 참여 확정 인원이 없습니다"
      >
        {confirmed.map((r, i) => (
          <PersonRow key={r.id} user={r.user} rank={i + 1} />
        ))}
      </Section>

      {waitlisted.length > 0 && (
        <Section
          title="대기 중"
          count={waitlisted.length}
          badgeClass="bg-amber-100 text-amber-700"
        >
          {waitlisted.map((r, i) => (
            <PersonRow
              key={r.id}
              user={r.user}
              rank={confirmed.length + i + 1}
              rankLabel="대기"
              rankClass="text-amber-500"
            />
          ))}
        </Section>
      )}

      {undecided.length > 0 && (
        <Section
          title="미정"
          count={undecided.length}
          badgeClass="bg-gray-100 text-gray-500"
          muted
        >
          {undecided.map(r => (
            <PersonRow key={r.id} user={r.user} muted />
          ))}
        </Section>
      )}

      {unavailable.length > 0 && (
        <Section
          title="참여 불가"
          count={unavailable.length}
          badgeClass="bg-red-100 text-red-500"
          muted
        >
          {unavailable.map(r => (
            <PersonRow key={r.id} user={r.user} muted />
          ))}
        </Section>
      )}
    </div>
  )
}

/* ── sub-components ─────────────────────────────────────────────────── */

interface SectionProps {
  title: string
  count: number
  total?: number
  badgeClass: string
  emptyText?: string
  muted?: boolean
  children: React.ReactNode
}

function Section({ title, count, total, badgeClass, emptyText, muted, children }: SectionProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <h4 className={`text-xs font-semibold uppercase tracking-wide ${muted ? 'text-gray-400' : 'text-gray-600'}`}>
          {title}
        </h4>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badgeClass}`}>
          {total !== undefined ? `${count} / ${total}` : count}
        </span>
      </div>

      <div className="space-y-1">
        {count === 0 && emptyText
          ? <p className="text-sm text-gray-400 py-1">{emptyText}</p>
          : children
        }
      </div>
    </div>
  )
}

interface PersonRowProps {
  user: { id: string; name: string; avatar_url: string | null }
  rank?: number
  rankLabel?: string
  rankClass?: string
  muted?: boolean
}

function PersonRow({ user, rank, rankLabel, rankClass = 'text-gray-400', muted }: PersonRowProps) {
  const initials = user.name.slice(0, 2)

  return (
    <div className={`flex items-center gap-3 py-1 ${muted ? 'opacity-50' : ''}`}>
      {/* avatar */}
      <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-semibold shrink-0 overflow-hidden">
        {user.avatar_url
          ? <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
          : initials
        }
      </div>

      <span className="text-sm font-medium text-gray-800 flex-1 min-w-0 truncate">
        {user.name}
      </span>

      {rank !== undefined && (
        <span className={`text-xs shrink-0 ${rankClass}`}>
          #{rank}{rankLabel ? ` ${rankLabel}` : ''}
        </span>
      )}
    </div>
  )
}
