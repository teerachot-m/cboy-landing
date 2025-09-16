"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { t, type Locale } from "@/libs/i18n"
import { LoginForm } from "@/components/modules/auth/login-form"
import { EmailOtpRequestForm } from "@/components/modules/auth/otp-request-form"
import { VerifyOtpForm } from "@/components/modules/auth/verify-otp-form"
import { isLoggedIn, registerByEmail, verifyEmailOtp, logout, loginWithPassword, getSession } from "@/apis/auth"
import { updateUser } from "@/apis/users"
import { ProfileForm, type ProfileFormValues } from "@/components/modules/auth/profile-form"

export type AuthSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  locale: Locale
}

type View = "email" | "verify" | "login" | "register" | "profile"

export function AuthSheet({ open, onOpenChange, locale }: AuthSheetProps) {
  const L = (key: string) => t(locale, key)
  const withLc = (path: string) => `/${locale}${path}`

  const [auth, setAuth] = useState<{ loading: boolean; loggedIn: boolean }>({ loading: true, loggedIn: false })
  const [view, setView] = useState<View>("email")
  const [emailForOtp, setEmailForOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [isNewUser, setIsNewUser] = useState<boolean>(false)
  const [verifiedUserId, setVerifiedUserId] = useState<string | number | undefined>()
  const [profileDefaults, setProfileDefaults] = useState<ProfileFormValues | undefined>()

  const notifyAuthChange = (loggedIn: boolean) => {
    try {
      window.dispatchEvent(new CustomEvent("auth:changed", { detail: { loggedIn } }))
    } catch {}
  }

  const forceAuthFlow = view === "verify" || view === "register" || view === "profile"

  useEffect(() => {
    let mounted = true
    isLoggedIn()
      .then((logged) => mounted && setAuth({ loading: false, loggedIn: logged }))
      .catch(() => mounted && setAuth({ loading: false, loggedIn: false }))
    return () => { mounted = false }
  }, [])

  async function handleRequestEmail(email: string) {
    setLoading(true)
    setError(undefined)
    try {
      const res = await registerByEmail(email)
      setEmailForOtp(email)
      const newUser = Boolean(res?.newUser)
      setIsNewUser(newUser)
      setView("verify")
    } catch (e: any) {
      setError(e?.message || "Failed to continue")
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp(otp: string) {
    setLoading(true)
    setError(undefined)
    try {
      const res = await verifyEmailOtp(emailForOtp, otp)
      if ((res?.success ?? true) !== false) {
        setAuth({ loading: false, loggedIn: true })
        notifyAuthChange(true)
        let uid: string | number | undefined = (res as any)?.userId
        try {
          const session = await getSession()
          if (!uid) uid = (session.user?.userId as any) || undefined
          const needsProfile = session.user?.isProfileCompleted === false
          if (needsProfile) {
            setVerifiedUserId(uid)
            try { if (uid != null) window.localStorage.setItem("userId", String(uid)) } catch {}
            const u = session.user || {}
            setProfileDefaults({
              firstName: (u as any).firstName ?? null,
              lastName: (u as any).lastName ?? null,
              displayName: (u as any).displayName ?? null,
              gender: (u as any).gender ?? "OTHER",
              isConsentAccepted: Boolean((u as any).isConsentAccepted),
              img: (u as any).img ?? (u as any).imgUrl ?? null,
            })
            setView("register")
            return
          }
        } catch { /* ignore session fetch failure */ }
        if (isNewUser) {
          setVerifiedUserId(uid)
          try { if (uid != null) window.localStorage.setItem("userId", String(uid)) } catch {}
          setProfileDefaults({})
          setView("register")
          return
        }
        try { if (uid != null) window.localStorage.setItem("userId", String(uid)) } catch {}
        const target = uid != null ? withLc(`/profile?userId=${encodeURIComponent(String(uid))}`) : withLc("/profile")
        window.location.href = target
      } else {
        setError(res?.message || "Verification failed")
      }
    } catch (e: any) {
      const msg = String(e?.message || "")
      // If backend /authen/verify responds with status 500, show password login
      if (msg.includes(": 500") || /\b500\b/.test(msg)) {
        setView("login")
        setError(undefined)
      } else {
        setError(e?.message || "Verification failed")
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleResendOtp() {
    if (!emailForOtp) return
    setLoading(true)
    setError(undefined)
    try {
      await registerByEmail(emailForOtp)
      setView("verify")
    } catch (e: any) {
      setError(e?.message || "Failed to resend code")
    } finally {
      setLoading(false)
    }
  }

  async function handlePasswordLogin(values: { email: string; password: string }) {
    setLoading(true)
    setError(undefined)
    try {
      const res = await loginWithPassword(values.email, values.password)
      if ((res?.success ?? true) !== false) {
        setAuth({ loading: false, loggedIn: true })
        notifyAuthChange(true)
        const uid = (res as any)?.userId
        try { if (uid != null) window.localStorage.setItem("userId", String(uid)) } catch {}
        const target = uid != null ? withLc(`/profile?userId=${encodeURIComponent(String(uid))}`) : withLc("/profile")
        window.location.href = target
      } else {
        setError(res?.message || "Sign in failed")
      }
    } catch (e: any) {
      setError(e?.message || "Sign in failed")
    } finally {
      setLoading(false)
    }
  }

  async function handleCompleteProfile(values: ProfileFormValues) {
    setLoading(true)
    setError(undefined)
    try {
      let uid: string | number | undefined = verifiedUserId
      if (!uid) {
        const session = await getSession()
        uid = (session.user?.userId as any) || undefined
      }
      if (!uid) throw new Error("Missing user id")
      const payload: Record<string, unknown> = {
        firstName: values.firstName ?? null,
        lastName: values.lastName ?? null,
        gender: values.gender ?? null,
        displayName: values.displayName ?? null,
        isConsentAccepted: Boolean(values.isConsentAccepted),
        isProfileCompleted: true,
        img: values.img ?? null,
      }
      await updateUser(uid as any, payload)
      notifyAuthChange(true)
      const target = uid != null ? withLc(`/profile?userId=${encodeURIComponent(String(uid))}`) : withLc("/profile")
      window.location.href = target
    } catch (e: any) {
      setError(e?.message || "Failed to save profile")
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await logout()
    } catch {}
    try { window.localStorage.removeItem("userId") } catch {}
    setAuth({ loading: false, loggedIn: false })
    notifyAuthChange(false)
    onOpenChange(false)
    window.location.href = withLc("")
  }

  async function handleOpenProfile() {
    setError(undefined)
    setLoading(true)
    try {
      const session = await getSession()
      const u = session.user || {}
      setProfileDefaults({
        firstName: (u as any).firstName ?? null,
        lastName: (u as any).lastName ?? null,
        displayName: (u as any).displayName ?? null,
        gender: (u as any).gender ?? "OTHER",
        isConsentAccepted: Boolean((u as any).isConsentAccepted),
        img: (u as any).img ?? (u as any).imgUrl ?? null,
      })
      setView("profile")
    } catch (e: any) {
      setError(e?.message || "Failed to load profile")
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveProfile(values: ProfileFormValues) {
    setLoading(true)
    setError(undefined)
    try {
      let uid: string | number | undefined = verifiedUserId
      if (!uid) {
        const session = await getSession()
        uid = (session.user?.userId as any) || undefined
      }
      if (!uid) throw new Error("Missing user id")
      const payload: Record<string, unknown> = {
        firstName: values.firstName ?? null,
        lastName: values.lastName ?? null,
        gender: values.gender ?? null,
        displayName: values.displayName ?? null,
        isConsentAccepted: Boolean(values.isConsentAccepted),
        img: values.img ?? null,
      }
      await updateUser(uid as any, payload)
      notifyAuthChange(true)
      // stay on the form with updated defaults
      setProfileDefaults(values)
    } catch (e: any) {
      setError(e?.message || "Failed to save profile")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-80 sm:w-96">
        <SheetTitle className="m-5">{
          forceAuthFlow
            ? (view === "verify" ? "Verify code" : view === "register" ? "Complete your profile" : "Account settings")
            : auth.loggedIn
              ? "Profile"
              : view === "login"
                ? "Sign in"
                : "Continue with email"
        }</SheetTitle>
        {(auth.loggedIn && !forceAuthFlow) ? (
          <div className="m-5 grid gap-4 text-sm">
            <Link href={withLc("/profile")} className="hover:opacity-80">Member area</Link>
            <button className="justify-self-start hover:opacity-80" onClick={handleOpenProfile}>Account settings</button>
            <button className="h-9 rounded bg-secondary px-3 text-sm" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        ) : (
          <div className="m-5 grid gap-3">
            {view === "email" ? (
              <EmailOtpRequestForm onSubmit={handleRequestEmail} loading={loading} error={error} />
            ) : view === "verify" ? (
              <VerifyOtpForm email={emailForOtp} onSubmit={handleVerifyOtp} loading={loading} error={error} onBack={() => setView("email")} onResend={handleResendOtp} />
            ) : view === "login" ? (
              <>
                <LoginForm onSubmit={handlePasswordLogin} loading={loading} error={error} defaultEmail={emailForOtp} />
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:opacity-80 justify-self-start"
                  onClick={() => setView("email")}
                >
                  Use email code instead
                </button>
              </>
            ) : view === "register" ? (
              <ProfileForm defaultValues={profileDefaults} onSubmit={handleCompleteProfile} loading={loading} error={error} />
            ) : (
              <ProfileForm defaultValues={profileDefaults} onSubmit={handleSaveProfile} onCancel={() => setView("email")} loading={loading} error={error} />
            )}
            <div className="h-px bg-border my-2" />
            {!auth.loggedIn || view === "login" || view === "email" ? (
              <button
                type="button"
                className="text-xs text-muted-foreground hover:opacity-80 justify-self-start"
                onClick={() => setView(view === "register" ? "email" : (verifiedUserId ? "register" : "email"))}
              >
                {view === "register" ? "Have an account? Sign in" : "New here? Create account"}
              </button>
            ) : null}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
