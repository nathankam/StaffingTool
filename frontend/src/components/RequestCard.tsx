import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { describeDates, hasFlexibleStart } from "@/lib/dates"
import { cn } from "@/lib/utils"
import type { StaffingRequest } from "@/types"

const TYPE_NAMES = { workshop: "Workshop", scoping: "Scoping", delivery: "Delivery", support: "Support" }

const STATUS_NAMES = {
  draft: "Draft",
  submitted: "Submitted",
  sent_back: "Sent back",
  agreed: "Agreed",
  replaced: "Replaced",
  cancelled: "Cancelled",
}

/** What the AI understood about one need. The lead checks it before submitting. */
export function RequestCard({ request }: { request: StaffingRequest }) {
  const [notConnected, setNotConnected] = useState(false)
  const complete = request.missing.length === 0
  // With one person or a fixed start, everyone starts together anyway.
  const startsCanDiffer = (request.number_of_people ?? 1) > 1 && hasFlexibleStart(request)

  return (
    <Card>
      <div className="flex items-start justify-between gap-3 p-5 pb-4">
        <div>
          <p className="label">{TYPE_NAMES[request.type]}</p>
          <h2 className="mt-1.5 text-2xl">{request.main_skill ?? "Skill not known yet"}</h2>
        </div>
        <Badge>{STATUS_NAMES[request.status]}</Badge>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-4 px-5">
        <Detail label="People" value={request.number_of_people} />
        <Detail label="Seniority" value={request.seniority} />
        <Detail label="Dates" value={describeDates(request)} />
        {startsCanDiffer && (
          <Detail label="Start dates" value={request.same_start_for_all ? "The same for everyone" : "Can differ per person"} />
        )}
        <Detail label="Share of time" value={request.share_of_time} />
        <Detail label="Location" value={request.location} />
        {request.required_skills.length > 0 && <Detail label="Must have" value={request.required_skills.join(", ")} />}
        {request.preferred_skills.length > 0 && <Detail label="Nice to have" value={request.preferred_skills.join(", ")} />}
        <Detail label="Answer needed by" value={request.answer_needed_by ?? "Not urgent"} />
      </dl>

      {request.indication && <Indication {...request.indication} />}

      <div className="mt-5 flex items-center justify-between gap-4 border-t px-5 py-4">
        <p className="text-sm text-muted-foreground" role="status">
          {!complete && `Still needed: ${request.missing.join(" and ")}`}
          {complete && !notConnected && "Ready to submit"}
          {notConnected && "Not submitted: this gets connected in step 2."}
        </p>
        <Button disabled={!complete} onClick={() => setNotConnected(true)}>
          Submit
        </Button>
      </div>
    </Card>
  )
}

function Detail({ label, value }: { label: string; value: string | number | null }) {
  const missing = value === null
  return (
    <div className={cn(missing && "-m-1.5 rounded-md border border-dashed border-attention-border bg-attention p-1.5")}>
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className={cn("mt-0.5 font-display font-medium", missing && "text-attention-foreground")}>
        {missing ? "Not answered yet" : value}
      </dd>
    </div>
  )
}

const ANSWERS = {
  likely: { name: "Likely", color: "bg-positive text-positive-foreground" },
  uncertain: { name: "Uncertain", color: "bg-strong text-foreground" },
  not_as_asked: { name: "Not as asked", color: "bg-attention text-attention-foreground" },
}

/** The first answer for the lead: can this be staffed? */
function Indication({ answer, text }: NonNullable<StaffingRequest["indication"]>) {
  const { name, color } = ANSWERS[answer]
  return (
    <div className={cn("mx-5 mt-5 rounded-md px-4 py-3 text-sm", color)}>
      <p className="font-display text-base font-medium">{name}</p>
      <p className="mt-0.5 leading-relaxed">{text}</p>
    </div>
  )
}
