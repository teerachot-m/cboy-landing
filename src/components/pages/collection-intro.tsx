"use client"

import type { Locale } from "@/libs/i18n"
import { t } from "@/libs/i18n"

export function CollectionIntro({ locale }: { locale: Locale }) {
  const L = (key: string) => t(locale, key)

  return (
    <section className="container py-6 ml-5">
      <div className="flex items-baseline gap-3">
        <h2 className="text-lg font-semibold">{L("home.intro.title")}</h2>
      </div>

      <p className="mt-2 max-w-4xl text-sm leading-6 text-muted-foreground">
        {L("home.intro.description")}
      </p>
    </section>
  )
}
