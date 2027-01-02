import { Conversation } from "@/components/Conversation"
import { RequestCard } from "@/components/RequestCard"
import { Badge } from "@/components/ui/badge"
import { messages, project, requests } from "@/example/customerX"

const euros = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })

/** The Account Lead's page: the conversation on the left, one card per request on the right. */
export function ProjectPage() {
  const facts = [
    project.region,
    project.contract_value === null ? "Contract value not known yet" : euros.format(project.contract_value),
    project.signed ? "Signed" : "Not signed yet",
    `${project.priority[0].toUpperCase()}${project.priority.slice(1)} priority`,
  ]

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b px-4 py-5 sm:px-6">
        <h1 className="text-3xl tracking-[-0.01em]">{project.customer}</h1>
        <ul className="flex flex-wrap gap-1.5">
          {facts.map((fact) => (
            <li key={fact}>
              <Badge>{fact}</Badge>
            </li>
          ))}
        </ul>
        <Badge variant="attention" className="ml-auto">Example content</Badge>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_27rem] xl:grid-cols-[minmax(0,1fr)_30rem]">
        <Conversation messages={messages} />
        <section
          aria-label="Requests"
          className="flex flex-col gap-4 border-t bg-muted p-4 sm:p-6 lg:overflow-y-auto lg:border-t-0 lg:border-l"
        >
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </section>
      </div>
    </main>
  )
}
