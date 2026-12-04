import { normalizeCompany } from './speakers'

/** Known company → website domain for logo lookup. */
const COMPANY_DOMAINS: Record<string, string> = {
  Advisely: 'advisely.com',
  Airalo: 'airalo.com',
  Airbnb: 'airbnb.com',
  Aircall: 'aircall.io',
  'Allica Bank': 'allica.bank',
  Amplivibes: 'amplivibes.com',
  Appdome: 'appdome.com',
  Apptaura: 'apptaura.com',
  bitdrift: 'bitdrift.io',
  Bitrise: 'bitrise.io',
  'BPCE SI': 'groupebpce.com',
  Buffer: 'buffer.com',
  BugScreen: 'bugscreen.com',
  Capgemini: 'capgemini.com',
  'Deloitte Digital': 'deloittedigital.com',
  Evinced: 'evinced.com',
  'Faster Builds, LLC': 'fasterbuilds.com',
  'Flo Health': 'flo.health',
  Google: 'google.com',
  'Google, Firebase': 'firebase.google.com',
  Gradle: 'gradle.org',
  Guardsquare: 'guardsquare.com',
  Hellsoft: 'hellsoft.se',
  JetBrains: 'jetbrains.com',
  'Learn Build Share': 'learnbuildshare.com',
  Licel: 'licelus.com',
  Limrun: 'limrun.com',
  'Lloyds Banking Group': 'lloydsbankinggroup.com',
  'Match Group LLC (Tinder)': 'tinder.com',
  'measure.sh': 'measure.sh',
  Meta: 'meta.com',
  "Monkey's Thumb": 'monkeysthumb.co.uk',
  Monzo: 'monzo.com',
  novibet: 'novibet.com',
  Novibet: 'novibet.com',
  OpenAI: 'openai.com',
  'Perry Street Software': 'scruff.com',
  Qonto: 'qonto.com',
  Reddit: 'reddit.com',
  RevenueCat: 'revenuecat.com',
  Skroutz: 'skroutz.gr',
  Slack: 'slack.com',
  'staffplusengineer.com': 'staffplusengineer.com',
  Stripe: 'stripe.com',
  'Super Technologies': 'super.tech',
  SymTerra: 'symterra.com',
  'Tech Ethic Mobile Limited': 'techethic.co.uk',
  Tesco: 'tesco.com',
  'The Trade Desk': 'thetradedesk.com',
  Tinder: 'tinder.com',
  Touchlab: 'touchlab.co',
  'University of Malta': 'um.edu.mt',
  'Vay GmbH': 'vay.io',
  Wheely: 'wheely.com',
  Zebra: 'zebra.com',
  Zimperium: 'zimperium.com',
  Zopa: 'zopa.com',
}

export function companyDomain(company: string | undefined): string | null {
  const label = normalizeCompany(company)
  if (!label || label === 'Independent') return null

  const known = COMPANY_DOMAINS[label]
  if (known) return known

  // Company name is already a domain (e.g. measure.sh).
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(label)) {
    return label.toLowerCase()
  }

  return null
}

/** Public favicon/logo URL for a company, or null when unknown. */
export function companyLogoUrl(company: string | undefined): string | null {
  const domain = companyDomain(company)
  if (!domain) return null
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`
}

export function companyInitials(company: string): string {
  const label = normalizeCompany(company)
  const parts = label.split(/[\s,/]+/).filter(Boolean)
  if (parts.length >= 2) {
    return parts
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
  }
  return label.slice(0, 2).toUpperCase()
}
