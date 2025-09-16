"use client"

import React, { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { getUser, updateUser, type User } from "@/apis/users"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

export default function MemberPage() {
  const search = useSearchParams()
  const router = useRouter()
  const [userId, setUserId] = useState<string | number | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [user, setUser] = useState<User | undefined>()

  useEffect(() => {
    const fromQuery = search?.get("userId") || undefined
    const fromStorage = typeof window !== "undefined" ? window.localStorage.getItem("userId") || undefined : undefined
    const id = fromQuery ?? fromStorage ?? undefined
    if (id) setUserId(id)
  }, [search])

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!userId) { setLoading(false); return }
      setLoading(true)
      setError(undefined)
      try {
        const u = await getUser(userId)
        if (!cancelled) setUser(u)
      } catch (e: any) {
        if (!cancelled) setError(e?.message || "Failed to load user")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [userId])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!userId) return
    const fd = new FormData(e.currentTarget)
    const payload = Object.fromEntries(fd.entries())
    setSaving(true)
    setError(undefined)
    try {
      await updateUser(userId, payload)
      router.replace("./")
    } catch (e: any) {
      setError(e?.message || "Failed to update")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container max-w-xl mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Update your information</h1>
      {error ? <p className="text-sm text-red-500 mb-3">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : !userId ? (
        <p className="text-sm text-muted-foreground">Missing userId. Please sign in again.</p>
      ) : (
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={user?.email} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" type="text" defaultValue={user?.name} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" type="tel" defaultValue={user?.phone} />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={() => router.back()} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving} className="ml-auto">{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      )}
    </div>
  )
}
