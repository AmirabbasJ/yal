/* The server's half of the Persian-only app (frontend/src/lib/app-lang.ts): while APP_LANG names a
 * language, everything the server words itself (push notifications) and everything it asks the
 * Coach for is in it, whatever language the profile stored, the app that asked says it shows or
 * DEFAULT_LANG names. Applied where the language is read; the profile keeps what it stored.
 * APP_LANG= (empty) in the environment gives every profile its own language back. */
export const APP_LANG = process.env.APP_LANG ?? 'fa';

/** The app's name as people read it (frontend/src/lib/brand.ts has the frontend's half). */
export const APP_NAME = 'یل';

/** The language to use for something in `lang` (a profile's own, or none). */
export const shownLang = lang => APP_LANG || lang;
