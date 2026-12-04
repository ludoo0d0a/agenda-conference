type Props = {
  active: boolean
  onToggle: () => void
  label: string
}

export function FavoriteButton({ active, onToggle, label }: Props) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remove ${label} from favorites` : `Add ${label} to favorites`}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
      className={`grid size-11 shrink-0 place-items-center rounded-full border transition duration-200 active:scale-95 sm:size-10 ${
        active
          ? 'border-leaf-deep bg-leaf text-ink pop-once'
          : 'border-line bg-white text-ink/45 active:border-leaf-deep active:text-leaf-deep'
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          d="M12 17.3 6.2 20.5l1.2-6.5L2.5 9.6l6.6-.9L12 2.8l2.9 5.9 6.6.9-4.9 4.4 1.2 6.5Z"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
