import { LogOut } from "lucide-react"

import { Logo } from "@/components/Logo"
import { ROLE_NAMES } from "@/lib/roles"
import type { User } from "@/types"

/** The bar at the top, divided into cells by thin lines. */
export function Header({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  return (
    <header className="flex h-12 shrink-0 items-stretch border-b bg-muted">
      <div className="flex items-center border-r px-4 sm:px-6">
        <Logo />
      </div>
      <p className="ml-auto flex items-center gap-3 px-4">
        <span className="label hidden sm:inline">{ROLE_NAMES[user.role]}</span>
        <span className="font-display font-medium">{user.name}</span>
      </p>
      <button
        onClick={onSignOut}
        aria-label="Sign out"
        title="Sign out"
        className="grid w-12 place-items-center border-l transition-colors hover:bg-strong"
      >
        <LogOut className="size-4" />
      </button>
    </header>
  )
}
