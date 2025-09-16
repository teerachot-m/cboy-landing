"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type RegisterFormValues = { name?: string; email: string; password: string }

export function RegisterForm({ onSubmit, loading, error, defaultEmail, disableEmail }: {
  onSubmit?: (values: RegisterFormValues) => void | Promise<void>
  loading?: boolean
  error?: string
  defaultEmail?: string
  disableEmail?: boolean
}) {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const values: RegisterFormValues = {
      name: String(fd.get("name") || ""),
      email: String(fd.get("email") || ""),
      password: String(fd.get("password") || ""),
    }
    await onSubmit?.(values)
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" type="text" placeholder="John Doe" disabled={loading} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="you@example.com" required disabled={loading || disableEmail} defaultValue={defaultEmail} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required disabled={loading} />
      </div>
      <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create account"}</Button>
    </form>
  )
}
