import type { Speaker, SpeakerGroupBy } from '../types'

type Props = {
  groups: Array<{ key: string; label: string; speakers: Speaker[] }>
  groupBy: SpeakerGroupBy
  onGroupByChange: (value: SpeakerGroupBy) => void
  speakerCount: number
  onSpeakerSelect: (speakerId: string) => void
  skillsById: Map<string, string[]>
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
}

export function SpeakersView({
  groups,
  groupBy,
  onGroupByChange,
  speakerCount,
  onSpeakerSelect,
  skillsById,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <GroupChip active={groupBy === 'company'} onClick={() => onGroupByChange('company')}>
            Company
          </GroupChip>
          <GroupChip active={groupBy === 'skills'} onClick={() => onGroupByChange('skills')}>
            Skills
          </GroupChip>
        </div>
        <p className="text-sm text-ink/55">
          <span className="font-semibold text-ink">{speakerCount}</span> speakers
        </p>
      </div>

      {groups.length === 0 ? (
        <div className="rise-in rounded-3xl border border-dashed border-fog bg-white/60 px-5 py-12 text-center">
          <p className="font-display text-xl font-bold text-ink sm:text-2xl">No speakers match</p>
          <p className="mt-2 text-sm text-ink/55">Try another search or clear the query.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map((group, index) => (
            <section
              key={group.key}
              className="rise-in"
              style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
            >
              <header className="mb-3 flex items-end justify-between gap-3 border-b border-line pb-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
                    {groupBy === 'company' ? 'Company' : 'Skill'}
                  </p>
                  <h2 className="font-display truncate text-xl font-bold text-ink sm:text-2xl">
                    {group.label}
                  </h2>
                </div>
                <p className="shrink-0 text-sm text-ink/50">{group.speakers.length}</p>
              </header>

              <ul className="grid gap-2.5 sm:grid-cols-2">
                {group.speakers.map((speaker) => {
                  const subtitle = [speaker.title, groupBy === 'skills' ? speaker.company : null]
                    .filter(Boolean)
                    .join(' · ')
                  const skills = skillsById.get(speaker.id) ?? []

                  return (
                    <li key={`${group.key}-${speaker.id}`}>
                      <button
                        type="button"
                        onClick={() => onSpeakerSelect(speaker.id)}
                        className="flex w-full items-start gap-3 rounded-2xl border border-line/80 bg-white/90 p-3 text-left shadow-[0_10px_30px_-24px_rgba(11,15,12,0.55)] transition active:border-leaf-deep/50 sm:p-3.5"
                      >
                        {speaker.photo ? (
                          <img
                            src={speaker.photo}
                            alt=""
                            className="size-12 shrink-0 rounded-xl object-cover ring-2 ring-mist sm:size-14"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mist font-display text-sm font-bold text-leaf-deep sm:size-14 sm:text-base">
                            {initials(speaker.name)}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="font-display block text-base leading-snug font-bold text-ink sm:text-lg">
                            {speaker.name}
                          </span>
                          {subtitle ? (
                            <span className="mt-0.5 block truncate text-sm text-ink/55">
                              {subtitle}
                            </span>
                          ) : null}
                          {groupBy === 'company' && skills.length > 0 ? (
                            <span className="mt-2 flex flex-wrap gap-1.5">
                              {skills.slice(0, 3).map((skill) => (
                                <span
                                  key={skill}
                                  className="rounded-md bg-mist px-1.5 py-0.5 text-[11px] font-medium text-leaf-deep"
                                >
                                  {skill}
                                </span>
                              ))}
                              {skills.length > 3 ? (
                                <span className="rounded-md px-1.5 py-0.5 text-[11px] text-ink/40">
                                  +{skills.length - 3}
                                </span>
                              ) : null}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function GroupChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 shrink-0 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition ${
        active
          ? 'bg-ink text-leaf'
          : 'border border-line bg-white text-ink/70 active:bg-mist'
      }`}
    >
      {children}
    </button>
  )
}
