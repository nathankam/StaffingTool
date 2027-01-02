import { useState } from "react"

import { signIn } from "@/api"
import { Logo } from "@/components/Logo"
import { PixelArrow } from "@/components/PixelArrow"
import { SunsetBlocks } from "@/components/SunsetBlocks"
import { ROLE_NAMES } from "@/lib/roles"
import type { Role, User } from "@/types"

const CHOICES: { role: Role; description: string }[] = [
  { role: "account_lead", description: "Ask for people for a customer" },
  { role: "staffing_manager", description: "Decide who goes where" },
  { role: "leadership", description: "See staffing across all customers" },
]

export function LoginPage({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [signingInAs, setSigningInAs] = useState<Role | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleClick(role: Role) {
    setSigningInAs(role)
    setError(null)
    try {
      onSignedIn(await signIn(role))
    } catch (error) {
      setError((error as Error).message)
      setSigningInAs(null)
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col">
        <div className="flex h-12 shrink-0 items-center border-b bg-muted px-6 sm:px-12">
          <Logo />
        </div>

        <div className="my-auto px-6 py-14 sm:px-12">
          <h1 className="max-w-xl text-5xl tracking-[-0.02em] sm:text-7xl">The right people on the right project.</h1>
          <p className="mt-6">Choose a role to sign in. All the data is fictional.</p>
          {error && (
            <p role="alert" className="mt-6 max-w-xl rounded-md bg-attention px-4 py-3 text-attention-foreground">
              {error}
            </p>
          )}
        </div>

        <div className="divide-y border-t">
          {CHOICES.map(({ role, description }) => (
            <button
              key={role}
              onClick={() => handleClick(role)}
              disabled={signingInAs !== null}
              className="group flex w-full items-center gap-4 px-6 py-5 text-left transition-colors -outline-offset-2 hover:bg-muted disabled:opacity-60 sm:px-12"
            >
              <span className="flex-1">
                <span className="block font-display text-2xl font-medium">{ROLE_NAMES[role]}</span>
                <span className="block text-muted-foreground">{signingInAs === role ? "Signing in…" : description}</span>
              </span>
              <PixelArrow className="h-4 transition-transform group-hover:translate-x-1 group-hover:text-sun-3" />
            </button>
          ))}
        </div>
      </main>
      <div className="hidden border-l lg:block">
        <SunsetBlocks />
      </div>
    </div>
  )
}
