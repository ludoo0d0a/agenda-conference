import type { ReactNode } from 'react'

type Size = 'sm' | 'md'

type Props = {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  size?: Size
  pressed?: boolean
  href?: string
  className?: string
  disabled?: boolean
}

const sizeClass: Record<Size, string> = {
  sm: 'min-h-8 px-2.5 text-xs',
  md: 'min-h-11 px-3.5 text-sm',
}

function chipTone(active: boolean, disabled: boolean) {
  if (disabled) return 'border border-line/60 bg-mist/80 text-ink/40'
  if (active) return 'bg-ink text-leaf border border-ink'
  return 'border border-line bg-white text-ink/70 active:bg-mist'
}

export function Chip({
  active = false,
  onClick,
  children,
  size = 'md',
  pressed,
  href,
  className = '',
  disabled = false,
}: Props) {
  const classes = `inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition ${sizeClass[size]} ${chipTone(active, disabled)} ${className}`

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

/** Horizontal scrolling chip row, matching Speakers filters. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  )
}
