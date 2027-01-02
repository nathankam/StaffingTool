import { useEffect, useState } from "react"

import { getSignedInUser, signOut } from "@/api"
import { Header } from "@/components/Header"
import { HomePage } from "@/pages/HomePage"
import { LoginPage } from "@/pages/LoginPage"
import { ProjectPage } from "@/pages/ProjectPage"
import type { User } from "@/types"

/** Shows the login page, or the page of the signed-in user's role. */
export function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // After a page refresh, find out who is signed in on this tab.
  useEffect(() => {
    getSignedInUser()
      .then(setUser)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return null
  if (!user) return <LoginPage onSignedIn={setUser} />

  function handleSignOut() {
    signOut()
    setUser(null)
  }

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Header user={user} onSignOut={handleSignOut} />
      {user.role === "account_lead" ? <ProjectPage /> : <HomePage role={user.role} />}
    </div>
  )
}
