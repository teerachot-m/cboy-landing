import "@/css/globals.css"
import type { ReactNode } from "react"
import { headers } from "next/headers"
import { isLocale } from "@/libs/i18n"
import { ThemeProvider } from "@/components/layouts/Navbar/theme-provider"
import { Toaster } from "@/components/ui/sonner"

export default async function RootLayout({ children }: { children: ReactNode }) {
  const h = await headers()
  const lc = h.get("x-locale") || undefined
  const lang = isLocale(lc) ? lc : "en"

  return (
    <html lang={lang} suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}
