import type { ReactNode } from 'react'

type Size = 'sm' | 'md'
type Variant = 'filter' | 'tag'

type Props = {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  size?: Size
  /** filter = Speakers/nav pills; tag = compact green session/skill chips */
  variant?: Variant
  pressed?: boolean
  href?: string
  className?: string
  disabled?: boolean
}

const filterSizeClass: Record<Size, string> = {
  sm: 'min-h-8 px-2.5 text-xs',
  md: 'min-h-11 px-3.5 text-sm',
}

function filterTone(active: boolean, disabled: boolean) {
  if (disabled) return 'border border-line/60 bg-mist/80 text-ink/40'
  if (active) return 'border border-ink bg-ink text-leaf'
  return 'border border-line bg-white text-ink/70 active:bg-mist'
}

function tagTone(active: boolean, disabled: boolean) {
  if (disabled) return 'bg-mist/70 text-ink/40'
  if (active) return 'bg-leaf-deep text-white'
  return 'bg-mist text-leaf-deep active:bg-fog'
}

export function Chip({
  active = false,
  onClick,
  children,
  size = 'md',
  variant = 'filter',
  pressed,
  href,
  className = '',
  disabled = false,
}: Props) {
  const classes =
    variant === 'tag'
      ? `inline-flex shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition ${tagTone(active, disabled)} ${className}`
      : `inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition ${filterSizeClass[size]} ${filterTone(active, disabled)} ${className}`

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${classes} underline-offset-2 hover:underline`}
      >
        {children}
      </a>
    )
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onClick()
        }}
        disabled={disabled}
        aria-pressed={pressed ?? active}
        className={classes}
      >
        {children}
      </button>
    )
  }

  return <span className={classes}>{children}</span>
}

/** Horizontal scrolling chip row for filter-style chips. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  )
}
