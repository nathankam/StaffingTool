import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import type { Role } from "@/types"

type Content = {
  title: string
  views: { name: string; question: string; description: string; step: string }[]
}

// What each role will find here. Replaced by the real screens in the steps shown.
const CONTENT: Record<Exclude<Role, "account_lead">, Content> = {
  staffing_manager: {
    title: "Staff the requests",
    views: [
      {
        name: "Queue",
        question: "What needs me now?",
        description: "Every request waiting for a decision, sorted by priority and by the date an answer is needed.",
        step: "Step 2",
      },
      {
        name: "Plan",
        question: "Who should go where?",
        description: "The people proposed for each position, why they fit and what differs from the request.",
        step: "Step 2",
      },
      {
        name: "People",
        question: "Who is busy, and when?",
        description: "A timeline of everyone’s bookings and time off.",
        step: "Step 5",
      },
    ],
  },
  leadership: {
    title: "Staffing across all customers",
    views: [
      {
        name: "Customer contracts",
        question: "How many people are staffed, and for what value?",
        description: "People on signed contracts, contract value per staffed FTE, and what is still unfilled.",
        step: "Step 4",
      },
      {
        name: "Regions",
        question: "Where are we short next month?",
        description: "Unfilled demand per region, with the main reason for each gap.",
        step: "Step 4",
      },
      {
        name: "Skills",
        question: "What are we short of?",
        description: "For each skill and month, what was requested, who could do it and what is left unfilled.",
        step: "Step 5",
      },
    ],
  },
}

export function HomePage({ role }: { role: keyof typeof CONTENT }) {
  const { title, views } = CONTENT[role]
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-2 text-muted-foreground">These screens aren’t built yet. This is what each one will answer.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {views.map((view) => (
          <Card key={view.name} className="flex flex-col p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{view.name}</p>
              <Badge variant="outline">{view.step}</Badge>
            </div>
            <h2 className="mt-3 text-lg leading-snug">{view.question}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{view.description}</p>
          </Card>
        ))}
      </div>
    </main>
  )
}
