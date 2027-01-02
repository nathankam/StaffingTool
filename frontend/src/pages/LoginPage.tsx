import { ArrowRight, ChartColumn, MessageSquareText, UsersRound } from "lucide-react"
import { useState } from "react"

import { signIn } from "@/api"
import { Logo } from "@/components/Logo"
import { SunsetBlocks } from "@/components/SunsetBlocks"
import { ROLE_NAMES } from "@/lib/roles"
import type { Role, User } from "@/types"

const CHOICES: { role: Role; icon: typeof UsersRound; description: string }[] = [
  { role: "account_lead", icon: MessageSquareText, description: "Ask for people for a customer" },
  { role: "staffing_manager", icon: UsersRound, description: "Decide who goes where" },
  { role: "leadership", icon: ChartColumn, description: "See staffing across all customers" },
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
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <main className="flex flex-col px-6 py-6 sm:px-12">
        <Logo />
        <div className="my-auto w-full max-w-md py-12">
          <h1 className="text-4xl leading-[1.1] sm:text-5xl">The right people, on the right project.</h1>
          <p className="mt-4 text-muted-foreground">Choose a role to sign in. All the data is fictional.</p>

          <div className="mt-8 flex flex-col gap-2.5">
            {CHOICES.map(({ role, icon: Icon, description }) => (
              <button
                key={role}
                onClick={() => handleClick(role)}
                disabled={signingInAs !== null}
                className="group flex items-center gap-4 rounded-lg border bg-card p-4 text-left shadow-card transition-colors hover:border-foreground disabled:opacity-60"
              >
                <Icon className="size-5 shrink-0 text-sun-5" />
                <span className="flex-1">
                  <span className="block font-medium">{ROLE_NAMES[role]}</span>
                  <span className="block text-sm text-muted-foreground">
                    {signingInAs === role ? "Signing in…" : description}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
              </button>
            ))}
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-attention px-4 py-3 text-sm text-attention-foreground">
              {error}
            </p>
          )}
        </div>
      </main>
      <div className="hidden bg-muted lg:block">
        <SunsetBlocks />
      </div>
    </div>
  )
}
