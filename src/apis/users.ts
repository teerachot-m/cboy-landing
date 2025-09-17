import { apiGetJson, apiPatchJson } from "./client"

export type User = {
  userId: string | number
  email?: string
  name?: string
  phoneNumber?: string
  firstName?: string | null
  lastName?: string | null
  gender?: string | null
  displayName?: string | null
  isConsentAccepted?: boolean
  imgUrl?: string | null
  img?: string | null
}

export async function getUser(userId: string | number): Promise<User> {
  return await apiGetJson<User>(`users/${userId}`)
}

export async function updateUser(userId: string | number, payload: Partial<User> & Record<string, unknown>) {
  return await apiPatchJson<User>(`users/${userId}`, payload)
}
