export async function apiPost(path: string, body?: unknown, init?: RequestInit) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData
  const headers = init?.headers instanceof Headers ? init.headers : new Headers(init?.headers)
  if (!isFormData) {
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json")
  }
  const res = await fetch(buildUrl(path), {
    credentials: init?.credentials ?? "include",
    ...init,
    method: "POST",
    headers,
    body: isFormData ? (body as FormData) : body != null ? JSON.stringify(body) : undefined,
  })
  return res
}
export const API_BASE_URL = (process.env.NEXT_PUBLIC_CORE_API_URL || "").replace(/\/$/, "")

function buildUrl(path: string) {
  if (!path) return API_BASE_URL
  if (/^https?:\/\//i.test(path)) return path
  const prefix = path.startsWith("/") ? "" : "/"
  return `${API_BASE_URL}${prefix}${path}`
}

export function getBaseUrl() {
  return API_BASE_URL
}

export async function apiGet(path: string, init?: RequestInit) {
  const res = await fetch(buildUrl(path), {
    credentials: init?.credentials ?? "include",
    ...init,
    method: "GET",
  })
  return res
}

export async function apiGetJson<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiGet(path, init)
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`)
  return (await res.json()) as T
}


export async function apiPatch(path: string, body?: unknown, init?: RequestInit) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData
  const headers = init?.headers instanceof Headers ? init.headers : new Headers(init?.headers)
  if (!isFormData) {
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json")
  }
  const res = await fetch(buildUrl(path), {
    credentials: init?.credentials ?? "include",
    ...init,
    method: "PATCH",
    headers,
    body: isFormData ? (body as FormData) : body != null ? JSON.stringify(body) : undefined,
  })
  return res
}


export async function apiPostJson<T = unknown>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  const res = await apiPost(path, body, init)
  if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`)
  const ct = res.headers.get("content-type") || ""
  if (ct.includes("application/json")) return (await res.json()) as T
  return (await res.text()) as unknown as T
}

export async function apiPatchJson<T = unknown>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  const res = await apiPatch(path, body, init)
  if (!res.ok) throw new Error(`PATCH ${path} failed: ${res.status}`)
  const ct = res.headers.get("content-type") || ""
  if (ct.includes("application/json")) return (await res.json()) as T
  return (await res.text()) as unknown as T
}
