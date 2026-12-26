// The one switch that makes this a Persian-only app. While APP_LANG names a language, every copy
// is shown in it: whatever the profile stored or synced, the browser speaks or the instance's
// DEFAULT_LANG says. It is only ever applied where a language is used (lib/default-lang.js
// effectiveLang, lib/i18n.js setLang) and never written into the profile, which keeps what it had.
// The pickers and the English-name switches hide themselves while it is on.
//
// api/app-lang.js is the server's half (push texts, the Coach). To give the choice back, set both
// to ''. A build can also do it with VITE_APP_LANG= (empty), which is how the test suite runs
// (vite.config.js); a test that wants the lock mocks this module.
//
// Written out as import.meta.env so Vite finds and inlines it. Plain Node has none: the default.
declare global { interface ImportMeta { readonly env?: Record<string, string | undefined> } }
export const APP_LANG: string = import.meta.env?.VITE_APP_LANG ?? 'fa'
