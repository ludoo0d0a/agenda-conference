import type { ReactNode } from 'react'

type Size = 'xs' | 'sm' | 'md'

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
  xs: 'min-h-5 px-1.5 text-[9px] leading-none',
  sm: 'min-h-6 px-2 text-[11px] leading-none',
  md: 'min-h-8 px-2.5 text-xs',
}

function chipTone(active: boolean, disabled: boolean) {
  if (disabled) return 'border border-line/60 bg-mist/80 text-ink/40'
  if (active) return 'border border-ink bg-ink text-leaf'
  return 'border border-line bg-white text-ink/70 active:bg-mist'
}

export function Chip({
  active = false,
  onClick,
  children,
  size = 'sm',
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

/** Horizontal scrolling chip row. */
export function ChipRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {children}
    </div>
  )
}
