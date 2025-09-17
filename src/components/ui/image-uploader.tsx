"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { apiPost } from "@/apis/client"
import { cn } from "@/libs/utils"

export type ImageUploaderProps = {
  value?: string | null
  onChange?: (url: string | null) => void
  uploadUrl?: string
  disabled?: boolean
  label?: string
  removable?: boolean
  confirmDelete?: boolean
  recommendText?: string
  helperText?: string
  error?: boolean | string
  width?: number | string
  height?: number | string
  borderRadius?: number | string
  ratio?: number | string
  className?: string
}

function firstUrl(data: any, text: string): string | null {
  const candidates = [
    data?.imgUrl,
    data?.url,
    data?.path,
    data?.location,
    data?.file?.url,
    data?.data?.url,
  ]
  for (const c of candidates) if (typeof c === "string" && c) return c
  const m = (text || "").match(/https?:\/\/\S+/)
  return m ? m[0] : null
}

export function ImageUploader({
  value,
  onChange,
  uploadUrl = "/files",
  disabled,
  label = "Upload image",
  removable = true,
  confirmDelete = false,
  recommendText = "PNG/JPG under 5MB",
  helperText,
  error,
  width = "100%",
  height,
  borderRadius = 12,
  ratio,
  className,
}: ImageUploaderProps) {
  const [busy, setBusy] = React.useState(false)
  const [dragActive, setDragActive] = React.useState(false)
  const [errMsg, setErrMsg] = React.useState<string | undefined>()
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const currentUrl = value || ""

  const openPicker = () => inputRef.current?.click()

  const parseResponse = async (res: Response) => {
    const ct = res.headers.get("content-type") || ""
    if (ct.includes("application/json")) {
      const data = await res.json()
      return firstUrl(data, "")
    }
    const text = await res.text()
    return firstUrl(undefined, text)
  }

  const uploadFile = async (file: File) => {
    setBusy(true)
    setErrMsg(undefined)
    try {
      if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed")
      const fd = new FormData()
      fd.append("img", file)
      const res = await apiPost(uploadUrl, fd)
      if (!res.ok) throw new Error(`Upload failed: ${res.status}`)
      const url = await parseResponse(res)
      if (!url) throw new Error("Upload succeeded but no URL returned")
      onChange?.(url)
    } catch (e: any) {
      setErrMsg(e?.message || "Upload failed")
    } finally {
      setBusy(false)
    }
  }

  const onInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) await uploadFile(f)
    if (inputRef.current) inputRef.current.value = ""
  }

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled || busy) return
    setDragActive(false)
    const f = e.dataTransfer.files?.[0]
    if (f) await uploadFile(f)
  }

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled || busy) return
    setDragActive(true)
  }

  const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }

  const remove = () => {
    if (!removable) return
    if (confirmDelete && !window.confirm("Remove this image?")) return
    onChange?.(null)
  }

  const hasError = Boolean(error) || Boolean(errMsg)

  const containerStyle: React.CSSProperties = { width, height }
  const canvasStyle: React.CSSProperties = { aspectRatio: ratio as any, borderRadius }

  return (
    <div className={cn("grid gap-2", className)} style={containerStyle}>
      <div
        className={cn(
          "relative w-full",
          ratio ? "" : "min-h-48",
          currentUrl ? "" : "border-2 border-dashed border-muted-foreground/30",
          dragActive ? "ring-2 ring-primary/50" : ""
        )}
        style={canvasStyle}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        {currentUrl ? (
          <img src={currentUrl} alt="uploaded" className="w-full h-full object-cover" style={{ borderRadius }} />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-center text-sm text-muted-foreground px-6">
            <div>
              <div className="font-medium mb-1">{label}</div>
              <div>Drop image here or click to browse</div>
            </div>
          </div>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onInput} />
        <button
          type="button"
          className="absolute inset-0 w-full h-full cursor-pointer bg-transparent"
          onClick={() => (disabled || busy ? undefined : openPicker())}
          aria-label="Pick image"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" onClick={openPicker} disabled={disabled || busy}>
          {busy ? "Uploading..." : label}
        </Button>
        {removable && currentUrl ? (
          <Button type="button" variant="ghost" onClick={remove} disabled={disabled || busy}>
            Remove
          </Button>
        ) : null}
      </div>

      {recommendText ? <p className="text-[11px] text-muted-foreground">{recommendText}</p> : null}
      {hasError ? (
        <p className="text-xs text-red-500">{typeof error === "string" ? error : errMsg || helperText}</p>
      ) : helperText ? (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      ) : null}
    </div>
  )
}
