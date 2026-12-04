import type { Speaker, SpeakerGroupBy } from '../types'
import { Chip, ChipRow } from './Chip'

type Props = {
  groups: Array<{ key: string; label: string; speakers: Speaker[] }>
  groupBy: SpeakerGroupBy
  onGroupByChange: (value: SpeakerGroupBy) => void
  speakerCount: number
  onSpeakerSelect: (speakerId: string) => void
  onCompanySelect?: (company: string) => void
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
  onCompanySelect,
  skillsById,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChipRow>
          <Chip active={groupBy === 'company'} onClick={() => onGroupByChange('company')}>
            Company
          </Chip>
          <Chip active={groupBy === 'skills'} onClick={() => onGroupByChange('skills')}>
            Skills
          </Chip>
        </ChipRow>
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
              <header
                className="sticky z-10 -mx-3 mb-2 flex items-end justify-between gap-3 border-b border-line/70 bg-paper/95 px-3 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
                style={{ top: 'var(--filters-sticky-offset, 0px)' }}
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-leaf-deep uppercase">
                    {groupBy === 'company' ? 'Company' : 'Skill'}
                  </p>
                  {groupBy === 'company' && onCompanySelect ? (
                    <button
                      type="button"
                      onClick={() => onCompanySelect(group.label)}
                      className="font-display truncate text-left text-lg font-bold text-ink underline-offset-2 hover:text-leaf-deep hover:underline sm:text-xl"
                    >
                      {group.label}
                    </button>
                  ) : (
                    <h2 className="font-display truncate text-lg font-bold text-ink sm:text-xl">
                      {group.label}
                    </h2>
                  )}
                </div>
                <p className="shrink-0 text-sm text-ink/50">{group.speakers.length}</p>
              </header>

              <ul className="grid gap-2.5 sm:grid-cols-2">
                {group.speakers.map((speaker) => {
                  const skills = skillsById.get(speaker.id) ?? []

                  return (
                    <li key={`${group.key}-${speaker.id}`}>
                      <div className="rounded-2xl border border-line/80 bg-white/90 p-3 shadow-[0_10px_30px_-24px_rgba(11,15,12,0.55)] sm:p-3.5">
                        <button
                          type="button"
                          onClick={() => onSpeakerSelect(speaker.id)}
                          className="flex w-full items-start gap-3 text-left transition active:opacity-80"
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
                            {speaker.title ? (
                              <span className="mt-0.5 block truncate text-sm text-ink/55">
                                {speaker.title}
                              </span>
                            ) : null}
                          </span>
                        </button>
                        {groupBy === 'skills' && speaker.company && onCompanySelect ? (
                          <button
                            type="button"
                            onClick={() => onCompanySelect(speaker.company)}
                            className="mt-2 ml-[3.75rem] text-sm font-medium text-leaf-deep underline-offset-2 hover:underline sm:ml-[4.25rem]"
                          >
                            {speaker.company}
                          </button>
                        ) : null}
                        {groupBy === 'company' && skills.length > 0 ? (
                          <div className="mt-1.5 ml-[3.75rem] flex flex-wrap gap-1 sm:ml-[4.25rem]">
                            {skills.slice(0, 3).map((skill) => (
                              <Chip key={skill}>{skill}</Chip>
                            ))}
                            {skills.length > 3 ? (
                              <Chip disabled>{`+${skills.length - 3}`}</Chip>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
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
