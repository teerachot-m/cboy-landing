"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type LoginFormValues = { email: string; password: string }

export function LoginForm({ onSubmit, loading, error, defaultEmail }: {
  onSubmit?: (values: LoginFormValues) => void | Promise<void>
  loading?: boolean
  error?: string
  defaultEmail?: string
}) {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const values: LoginFormValues = {
      email: String(fd.get("email") || ""),
      password: String(fd.get("password") || ""),
    }
    await onSubmit?.(values)
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="account" placeholder="you@example.com" required disabled={loading} defaultValue={defaultEmail} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required disabled={loading} />
      </div>
      <Button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
    </form>
  )
}
