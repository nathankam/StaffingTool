import { Badge } from "@/components/ui/badge"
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
    <main>
      <div className="px-4 py-12 sm:px-12 sm:py-20">
        <h1 className="text-4xl tracking-[-0.01em] sm:text-[56px] sm:leading-[60px]">{title}</h1>
        <p className="mt-5 text-muted-foreground">These screens aren’t built yet. This is what each one will answer.</p>
      </div>
      <div className="grid border-y max-md:divide-y md:grid-cols-3 md:divide-x">
        {views.map((view) => (
          <section key={view.name} className="p-6 sm:px-12 sm:py-10">
            <div className="flex items-center justify-between">
              <p className="label">{view.name}</p>
              <Badge>{view.step}</Badge>
            </div>
            <h2 className="mt-8 text-2xl">{view.question}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{view.description}</p>
          </section>
        ))}
      </div>
    </main>
  )
}
