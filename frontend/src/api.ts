// Every call to the Python server goes through this file.

import type { Role, User } from "@/types"

// sessionStorage belongs to one browser tab, so two tabs can show two roles side by side.
// localStorage would be shared, and signing in on one tab would change the other.
const TOKEN_KEY = "staffing-tool-token"

async function call<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set("Content-Type", "application/json")
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const response = await fetch(`/api${path}`, { ...options, headers })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.detail ?? "The server didn’t answer. Is the Python server running?")
  }
  return response.json()
}

export async function signIn(role: Role): Promise<User> {
  const { token } = await call<{ token: string }>("/login", {
    method: "POST",
    body: JSON.stringify({ role }),
  })
  sessionStorage.setItem(TOKEN_KEY, token)
  return call<User>("/me")
}

/** The user already signed in on this tab, or null. */
export async function getSignedInUser(): Promise<User | null> {
  if (!sessionStorage.getItem(TOKEN_KEY)) return null
  try {
    return await call<User>("/me")
  } catch {
    signOut()
    return null
  }
}

export function signOut() {
  sessionStorage.removeItem(TOKEN_KEY)
}
