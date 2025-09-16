"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function VerifyOtpForm({ email, onSubmit, loading, error, onBack, onResend }: {
  email: string
  onSubmit?: (otp: string) => void | Promise<void>
  loading?: boolean
  error?: string
  onBack?: () => void
  onResend?: () => void | Promise<void>
}) {
  const [secondsLeft, setSecondsLeft] = React.useState<number>(60)

  React.useEffect(() => {
    setSecondsLeft(60)
  }, [email])

  React.useEffect(() => {
    if (secondsLeft <= 0) return
    const t = window.setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => window.clearInterval(t)
  }, [secondsLeft])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const otp = String(fd.get("otp") || "")
    await onSubmit?.(otp)
  }

  const handleResend = async () => {
    if (!onResend || loading || secondsLeft > 0) return
    await onResend()
    setSecondsLeft(60)
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}
      <div className="grid gap-1 text-xs text-muted-foreground">
        <span>We sent a code to</span>
        <span className="font-medium">{email}</span>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="otp">One-time code</Label>
        <Input id="otp" name="otp" inputMode="numeric" pattern="[0-9]*" placeholder="123456" required disabled={loading} />
      </div>
      <div className="flex items-center gap-2">
        {onBack ? (
          <Button type="button" variant="ghost" onClick={onBack} disabled={loading}>Change email</Button>
        ) : null}
        {onResend ? (
          <button
            type="button"
            className="text-xs text-muted-foreground hover:opacity-80 disabled:opacity-50"
            onClick={handleResend}
            disabled={loading || secondsLeft > 0}
            aria-disabled={loading || secondsLeft > 0}
          >
            {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend code"}
          </button>
        ) : null}
        <Button type="submit" disabled={loading} className="ml-auto">{loading ? "Verifying..." : "Verify"}</Button>
      </div>
    </form>
  )
}
