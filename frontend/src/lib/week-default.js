// The first day of the week for a Persian profile: Saturday, unless someone picked another.
//
// S.weekStart is 1 (Monday) in every new copy (store DEF), so the value alone cannot say whether it
// was picked. Its stamp can: `edited.weekStart` is there once the setting has been changed
// (lib/sync-merge.js stampEdits). The default is written into the profile rather than read out of the
// language, because the server counts weeks too (streaks, reminders, the trainer's view) and has
// to agree with the screen. Written once, it is stamped, and picking Monday afterwards stays.
import { MONDAY, SATURDAY } from './format.ts'

export const wantsSaturday = (S, lang) => lang === 'fa' && (S?.weekStart ?? MONDAY) === MONDAY && !S?.edited?.weekStart
export const applyWeekDefault = s => { s.weekStart = SATURDAY }
