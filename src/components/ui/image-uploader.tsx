"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { apiPost } from "@/apis/client"

export type ImageUploaderProps = {
  value?: string | null
  onChange?: (url: string) => void
  uploadUrl?: string
  disabled?: boolean
  label?: string
}

export function ImageUploader({ value, onChange, uploadUrl = "files/upload", disabled, label = "Upload image" }: ImageUploaderProps) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | undefined>()
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const currentUrl = value || ""

  const pick = () => inputRef.current?.click()

  const handleFile = async (file: File) => {
    setBusy(true)
    setError(undefined)
    try {
      const fd = new FormData()
      fd.append("file", file)
      const res = await apiPost(uploadUrl, fd)
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
      let url = ""
      const ct = res.headers.get("content-type") || ""
      if (ct.includes("application/json")) {
        const data: any = await res.json()
        url = data?.url || data?.path || data?.location || data?.file?.url || data?.data?.url || ""
      } else {
        url = (await res.text()).trim()
      }
      if (!url) throw new Error("Upload response missing URL")
      onChange?.(url)
    } catch (e: any) {
      setError(e?.message || "Upload failed")
    } finally {
      setBusy(false)
    }
  }

  const onInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) await handleFile(f)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="grid gap-2">
      {currentUrl ? (
        <img src={currentUrl} alt="avatar" className="h-24 w-24 rounded object-cover border" />
      ) : (
        <div className="h-24 w-24 rounded border bg-muted/30 grid place-items-center text-xs text-muted-foreground">No image</div>
      )}
      <div className="flex items-center gap-2">
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onInput} />
        <Button type="button" variant="secondary" onClick={pick} disabled={disabled || busy}>
          {busy ? "Uploading..." : label}
        </Button>
        {currentUrl ? (
          <Button type="button" variant="ghost" onClick={() => onChange?.("")} disabled={disabled || busy}>Remove</Button>
        ) : null}
      </div>
      {error ? <p className="text-xs text-red-500">{error}</p> : null}
    </div>
  )
}
