import type { ReactNode } from "react"
import { TopNavbar } from "@/components/layouts/Navbar/top-navbar"
import type { Locale } from "@/libs/i18n"
import { cookies } from "next/headers"
import { SessionProvider } from "@/components/modules/session-provider"

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: Locale }>
}) {
  const { locale } = await params
  const jar = await cookies()
  const initialLoggedIn = Boolean(jar.get("dev.cboy.sid")?.value)
  return (
    <SessionProvider initialLoggedIn={initialLoggedIn}>
      <TopNavbar locale={locale} initialLoggedIn={initialLoggedIn} />
      {children}
    </SessionProvider>
  )
}
