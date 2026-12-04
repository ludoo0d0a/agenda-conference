import { useState } from 'react'
import { companyInitials, companyLogoUrl } from '../lib/companyLogo'
import { normalizeCompany } from '../lib/speakers'

type Props = {
  company: string
  className?: string
}

export function CompanyLogo({ company, className = 'size-16 rounded-2xl' }: Props) {
  const label = normalizeCompany(company)
  const src = companyLogoUrl(label)
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <span
        className={`grid shrink-0 place-items-center bg-mist font-display text-xl font-bold text-leaf-deep ring-2 ring-mist ${className}`}
        aria-hidden="true"
      >
        {companyInitials(label)}
      </span>
    )
  }

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden bg-white ring-2 ring-mist ${className}`}
    >
      <img
        src={src}
        alt=""
        className="size-[70%] object-contain"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  )
}
