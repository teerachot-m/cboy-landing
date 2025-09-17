"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select"
import { ImageUploader } from "@/components/ui/image-uploader"

export type ProfileFormValues = {
  firstName?: string | null
  lastName?: string | null
  gender?: "MALE" | "FEMALE" | "OTHER" | string | null
  displayName?: string | null
  isConsentAccepted?: boolean
  imgUrl?: string | null
  status?: string | null
}

export function ProfileForm({ defaultValues, onSubmit, onCancel, loading, error }: {
  defaultValues?: ProfileFormValues
  onSubmit?: (values: ProfileFormValues) => void | Promise<void>
  onCancel?: () => void
  loading?: boolean
  error?: string
}) {
  const [values, setValues] = React.useState<ProfileFormValues>(() => defaultValues || {})
  React.useEffect(() => {
    if (defaultValues) setValues(defaultValues)
  }, [defaultValues])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    await onSubmit?.(values)
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      {error ? <p className="text-red-500 text-sm">{error}</p> : null}

      <div className="grid gap-2">
        <Label htmlFor="img">Image</Label>
        <ImageUploader value={values.imgUrl ?? ""} onChange={(url) => setValues(v => ({ ...v, imgUrl: url }))} disabled={loading} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2">
    <Label htmlFor="firstName">First name</Label>
    <Input id="firstName" placeholder="First name" value={values.firstName ?? ""} onChange={(e) => setValues(v => ({ ...v, firstName: e.target.value }))} disabled={loading} />
        </div>
        <div className="grid gap-2">
    <Label htmlFor="lastName">Last name</Label>
    <Input id="lastName" placeholder="Last name" value={values.lastName ?? ""} onChange={(e) => setValues(v => ({ ...v, lastName: e.target.value }))} disabled={loading} />
        </div>
      </div>

      <div className="grid gap-2">
  <Label htmlFor="displayName">Display name</Label>
  <Input id="displayName" placeholder="Display name appears on your profile" value={values.displayName ?? ""} onChange={(e) => setValues(v => ({ ...v, displayName: e.target.value }))} disabled={loading} />
      </div>

      <div className="grid gap-2">
        <Label>Gender</Label>
        <Select value={(values.gender as string) || "OTHER"} onValueChange={(val) => setValues(v => ({ ...v, gender: val }))}>
          <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="MALE">Male</SelectItem>
            <SelectItem value="FEMALE">Female</SelectItem>
            <SelectItem value="OTHER">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={String(values?.status || "").toLowerCase() === "active"}
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                status: e.target.checked ? "Active" : "Inactive",
                isConsentAccepted: e.target.checked,
              }))
            }
            disabled={loading}
          />
          <span>Accept consent</span>
        </label>
      </div>

      <div className="flex items-center gap-2">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>Cancel</Button>
        ) : null}
        <Button type="submit" disabled={loading} className="ml-auto">{loading ? "Saving..." : "Save changes"}</Button>
      </div>
    </form>
  )
}
