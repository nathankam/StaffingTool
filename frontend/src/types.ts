// The shapes of the data the screens show. Python sends them, React only displays them.

export type Role = "account_lead" | "staffing_manager" | "leadership"

export type User = {
  id: string
  name: string
  role: Role
}

export type Project = {
  customer: string
  region: string
  contract_value: number | null
  signed: boolean
  priority: "high" | "normal" | "low"
}

export type Message = {
  id: string
  author: "lead" | "ai"
  text: string
  created_at: string
}

/** One staffing need. null means the lead hasn't answered yet. */
export type StaffingRequest = {
  id: string
  type: "workshop" | "scoping" | "delivery" | "support"
  status: "draft" | "submitted" | "sent_back" | "agreed" | "replaced" | "cancelled"
  main_skill: string | null
  number_of_people: number | null
  seniority: string | null
  dates: string | null
  share_of_time: string | null
  location: string | null
  /** Optional, so never shown as missing. */
  answer_needed_by: string | null
  /** What the lead still has to answer before submitting. Worked out by Python. */
  missing: string[]
  /** Only there once the request is complete. */
  indication: { answer: "likely" | "uncertain" | "not_as_asked"; text: string } | null
}
