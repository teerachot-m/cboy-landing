import { NextResponse, type NextRequest } from "next/server"
import { isLocale, locales, type Locale } from "./src/libs/i18n"

function detectPreferredLocale(request: NextRequest): Locale {
  const header = request.headers.get("accept-language") || ""
  const candidates = header.split(",")
    .map((part) => part.trim().split(";q=")[0]?.toLowerCase())
    .filter(Boolean) as string[]
  for (const c of candidates) {
    // try exact match
    if (isLocale(c)) return c
    // try base language like th-TH -> th
    const base = c.split("-")[0]
    if (isLocale(base)) return base
  }
  return "en"
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const preferred = detectPreferredLocale(request)

  // Redirect root to preferred locale
  if (pathname === "/") {
    const url = request.nextUrl.clone()
    url.pathname = `/${preferred}`
    return NextResponse.redirect(url)
  }

  const segments = pathname.split("/").filter(Boolean)
  const maybeLocale = segments[0]
  const lc = isLocale(maybeLocale) ? (maybeLocale as typeof locales[number]) : undefined

  // If path doesn't start with a supported locale, redirect by prefixing preferred
  if (!lc) {
    const url = request.nextUrl.clone()
    url.pathname = `/${preferred}${pathname.startsWith("/") ? pathname : `/${pathname}`}`
    return NextResponse.redirect(url)
  }

  // Pass locale to the app via request headers
  const headers = new Headers(request.headers)
  headers.set("x-locale", lc)
  return NextResponse.next({ request: { headers } })
}

export const config = {
  matcher: "/:path*",
}
