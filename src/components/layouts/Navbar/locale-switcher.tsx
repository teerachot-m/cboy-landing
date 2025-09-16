"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { locales, type Locale } from "@/libs/i18n"
import { cn } from "@/libs/utils"

function getPathWithoutLocale(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean)
  if (segments.length === 0) return ""
  if ((locales as readonly string[]).includes(segments[0]!)) {
    return "/" + segments.slice(1).join("/")
  }
  return pathname
}

export function LocaleSwitcher({ current, onDark = false }: { current: Locale; onDark?: boolean }) {
  const pathname = usePathname()
  const rest = getPathWithoutLocale(pathname || "/")

  return (
    <div className={cn("flex items-center gap-2 text-xs", onDark ? "text-white" : "text-foreground")}> 
      {locales.map((lc) => {
        const href = `/${lc}${rest}`.replace(/\/$/, "") || "/"
        const active = lc === current
        return (
          <Link
            key={lc}
            href={href}
            className={cn("opacity-60 hover:opacity-100", active && "font-semibold opacity-100")}
            prefetch={false}
          >
            {lc.toUpperCase()}
          </Link>
        )
      })}
    </div>
  )
}
