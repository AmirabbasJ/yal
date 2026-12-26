// Short labels that are the same Latin letters in every language that can be picked ("1M", "PR"), so
// no pack carries them. The Persian-only app has words for them (lib/fa-extra.ts).
import { t } from './i18n-core.ts'

const RANGES: Record<string, string> = { d30: '30d', d90: '90d', m1: '1M', m3: '3M', y1: '1Y' }
/** The label of a chart range. */
export const rangeLabel = (key: string): string => { const label = RANGES[key] || key; return t(label) }

const PR = 'PR'
/** "PR", the badge of a personal record. */
export const prLabel = (): string => t(PR)
