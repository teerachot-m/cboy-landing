export const locales = ["en", "th"] as const
export type Locale = typeof locales[number]

import en from "./locales/en"
import th from "./locales/th"

export const dictionary = {
  en,
  th,
} as const

export type Messages = typeof dictionary["en"]

export function isLocale(input: string | undefined): input is Locale {
  return !!input && (locales as readonly string[]).includes(input)
}

export function t(locale: Locale, key: string): string {
  const parts = key.split(".")
  let current: any = dictionary[locale]
  for (const p of parts) {
    if (current && typeof current === "object" && p in current) {
      current = current[p]
    } else {
      return key
    }
  }
  return typeof current === "string" ? current : key
}
