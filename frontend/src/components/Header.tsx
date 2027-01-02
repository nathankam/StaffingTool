import { LogOut } from "lucide-react"

import { Logo } from "@/components/Logo"
import { Button } from "@/components/ui/button"
import { ROLE_NAMES } from "@/lib/roles"
import type { User } from "@/types"

export function Header({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-card px-4 sm:px-6">
      <Logo />
      <div className="flex items-center gap-3">
        <p className="text-sm">
          <span className="font-medium">{user.name}</span>
          <span className="ml-2 hidden text-muted-foreground sm:inline">{ROLE_NAMES[user.role]}</span>
        </p>
        <Button variant="ghost" size="icon" onClick={onSignOut} aria-label="Sign out" title="Sign out">
          <LogOut />
        </Button>
      </div>
    </header>
  )
}
