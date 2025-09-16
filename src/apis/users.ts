import { apiGetJson, apiPostJson } from "./client"

export type User = {
  userId: string | number
  email?: string
  name?: string
  phoneNumber?: string
}

export async function getUser(userId: string | number): Promise<User> {
  return await apiGetJson<User>(`users/${userId}`)
}

export async function updateUser(userId: string | number, payload: Partial<User> & Record<string, unknown>) {
  return await apiPostJson<User>(`users/${userId}`, payload)
}
