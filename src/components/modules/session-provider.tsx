"use client"

import React from "react"

export type SessionContextValue = {
  loggedIn: boolean
  setLoggedIn: (v: boolean) => void
}

const SessionContext = React.createContext<SessionContextValue | undefined>(undefined)

export function SessionProvider({ initialLoggedIn = false, children }: { initialLoggedIn?: boolean; children: React.ReactNode }) {
  const [loggedIn, setLoggedIn] = React.useState<boolean>(Boolean(initialLoggedIn))

  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "userId") setLoggedIn(Boolean(e.newValue))
    }
    const onAuthChanged = (e: Event) => {
      try {
        const detail = (e as CustomEvent).detail as { loggedIn?: boolean }
        if (typeof detail?.loggedIn === "boolean") setLoggedIn(detail.loggedIn)
      } catch {}
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener("auth:changed", onAuthChanged as any)
    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener("auth:changed", onAuthChanged as any)
    }
  }, [])

  const value = React.useMemo(() => ({ loggedIn, setLoggedIn }), [loggedIn])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionContextValue {
  const ctx = React.useContext(SessionContext)
  if (!ctx) throw new Error("useSession must be used within a SessionProvider")
  return ctx
}
