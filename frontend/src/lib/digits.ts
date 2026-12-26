// Persian digits. The app counts, stores, syncs and sends everything in Latin digits; what a
// Persian page shows is turned here, at the last moment, and what is typed is turned back.
// Pure: whether the app is in Persian right now is asked in i18n-core.ts (locDigits).

// Every decimal digit block a keyboard can produce (Arabic-Indic, Persian, Devanagari, Bengali,
// Thai, full-width): the zero of each, nine more follow it.
const ZEROS = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0e50, 0xff10]

/** Digits of any keyboard as Latin ones. Everything else is left as it is. */
export const latinDigits = (s: unknown): string => String(s ?? '').replace(/[٠-٩۰-۹०-९০-৯๐-๙０-９]/g, c => {
  const cp = c.codePointAt(0)!
  return String(cp - ZEROS.find(z => cp >= z && cp <= z + 9)!)
})

/**
 * What was typed into a text field that is read as numbers ("۲۵:۰۰", "۶۲٫۵x۶"): Latin digits, "." for
 * the Persian decimal sign and "," for the Persian comma.
 */
export const readTyped = (s: unknown): string => latinDigits(s).replace(/٫/g, '.').replace(/،/g, ',')

/** Latin digits as Persian ones, nothing else touched. */
export const persianDigits = (s: unknown): string => String(s ?? '').replace(/[0-9]/g, d => String.fromCharCode(0x06f0 + Number(d)))

// "80.5" reads "۸۰٫۵" and "1,234" "۱٬۲۳۴", the signs Intl writes for Persian.
const number = (s: string): string => persianDigits(s.replace(/,/g, '٬').replace(/(\d)\.(?=\d)/g, '$1٫'))

// A number with its unit written against it ("100kg", "45s", "12.3k").
const WITH_UNIT = /^(\d[\d.-]*)(kg|lbs?|cm|mm|km|mi|min|m|sec|s|ms|hrs?|h|in|ft|kcal|g|kJ|W|bpm|k|t|d|am|pm)$/

// What a line of text is cut into. In front of the plain words and numbers come the things that
// are never a number to read: a placeholder t() has yet to fill, a link, an e-mail address, a
// version or an IP address with its port, the programme 5/3/1.
const TOKEN = /\{\d+\}|[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]+|localhost:\d+|\d+(?:\.\d+){2,}(?::\d+)?|\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])|5\/3\/1(?![\d/])|[A-Za-z0-9_]+(?:[.-][A-Za-z0-9_]+)*/g

/**
 * A text as a Persian page shows it: its numbers in Persian digits. A digit that belongs to a
 * Latin word stays (1RM, MP3, 5x5, v1.4.7, claude-opus-5-6), and so do links, addresses, versions
 * and days written as YYYY-MM-DD, which are codes. Doing it twice changes nothing.
 */
export function faDigits(text: string): string {
  if (!/[0-9]/.test(text)) return text
  return text.replace(TOKEN, tok => {
    if (!/[0-9]/.test(tok) || tok[0] === '{' || tok === '5/3/1' || /:\/\/|@|:/.test(tok)) return tok
    if (/[A-Za-z_]/.test(tok)) {
      const m = WITH_UNIT.exec(tok)
      return m && !/\..*\./.test(m[1]!) ? number(m[1]!) + m[2]! : tok
    }
    if (/^\d{4}-\d{2}(-\d{2})?$/.test(tok) || /^\d+(\.\d+){2,}$/.test(tok)) return tok
    return number(tok)
  })
}

/** The same for a finished HTML page: the text between the tags, never a tag or its attributes. */
export const faHtml = (html: string): string => html.replace(/>([^<]+)</g, (_, text: string) => '>' + faDigits(text) + '<')
