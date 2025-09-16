"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function EmailOtpRequestForm({ onSubmit, loading, error, defaultEmail }: {
  onSubmit?: (identifier: string) => void | Promise<void>
  loading?: boolean
  error?: string
  defaultEmail?: string
}) {
  const [identifier, setIdentifier] = React.useState<string>(defaultEmail || "")
  const [localError, setLocalError] = React.useState<string | undefined>()

  const isEmail = (v: string) => /.+@.+\..+/.test(v)
  const isPhone = (v: string) => /^[+]?[- ()\d]{7,}$/.test(v)
  const normalizePhone = (v: string) => v.replace(/[^+\d]/g, "")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const raw = identifier.trim()
    if (!raw) {
      setLocalError("Please enter email or phone number")
      return
    }
    const value = isEmail(raw) ? raw : isPhone(raw) ? normalizePhone(raw) : ""
    if (!value) {
      setLocalError("Enter a valid email or phone number")
      return
    }
    setLocalError(undefined)
    await onSubmit?.(value)
  }

  const looksEmail = /@/.test(identifier)
  const inputMode = looksEmail ? "email" : "tel"
  const autoComplete = looksEmail ? "email" : "tel"

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}
      {localError ? <p className="text-red-500 text-sm">{localError}</p> : null}
      <div className="grid gap-2">
        <Label htmlFor="identifier">Email or phone number</Label>
        <Input
          id="identifier"
          name="identifier"
          type="text"
          inputMode={inputMode as any}
          autoComplete={autoComplete}
          placeholder="email or phone number"
          required
          disabled={loading}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={loading}>{loading ? "Sending..." : "Continue"}</Button>
    </form>
  )
}
