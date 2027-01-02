// Fixed example content for the Account Lead's page, so we can agree on the look.
// Step 2 replaces this file with real data from Python.

import type { Message, Project, StaffingRequest } from "@/types"

export const project: Project = {
  customer: "Customer X",
  region: "France",
  contract_value: 240000,
  signed: true,
  priority: "normal",
}

export const messages: Message[] = [
  {
    id: "1",
    author: "lead",
    text: "Can we staff two people for Customer X from March 1 to April 30 to work on time series analysis? Can we also get part-time help to scope the work before delivery starts?",
    created_at: "10:02",
  },
  {
    id: "2",
    author: "ai",
    text: "I’ve made two requests, one for the delivery and one for the scoping. To complete them, I need a few details:\n\n1. Delivery: which seniority would work, full-time or part-time, and where?\n2. Scoping: how many people, when, how much of the week, which seniority, and where?",
    created_at: "10:02",
  },
  {
    id: "3",
    author: "lead",
    text: "Delivery is full-time. Both should be senior and must speak French, and banking experience would be nice. They can start until March 15, as long as we finish on April 30. Paris is best, but remote is fine. I need an answer by January 15, when I see the customer.\n\nScoping is one person in February, same place. I still have to ask how many days a week they want.",
    created_at: "10:06",
  },
  {
    id: "4",
    author: "ai",
    text: "Thanks. The delivery request is complete, and it’s likely we can fill it. Nothing is reserved until the Staffing Manager approves, so submit it when you’re ready.\n\nI’ve assumed the two people can start on different dates, as it’s a delivery. Tell me if they must start together.\n\nFor the scoping, I still need the share of time and the seniority.",
    created_at: "10:06",
  },
]

export const requests: StaffingRequest[] = [
  {
    id: "1",
    type: "delivery",
    status: "draft",
    main_skill: "Time series analysis",
    required_skills: ["French"],
    preferred_skills: ["Banking"],
    number_of_people: 2,
    seniority: "Senior",
    earliest_start: "2027-03-01",
    latest_start: "2027-03-15",
    end_date: "2027-04-30",
    end_moves_with_start: false,
    same_start_for_all: false,
    share_of_time: "Full-time",
    location: "Paris preferred, remote accepted",
    answer_needed_by: "January 15",
    missing: [],
    indication: {
      answer: "likely",
      text: "This can be filled, even with the other requests waiting. Nothing is reserved until the Staffing Manager approves.",
    },
  },
  {
    id: "2",
    type: "scoping",
    status: "draft",
    main_skill: "Solution scoping",
    required_skills: [],
    preferred_skills: [],
    number_of_people: 1,
    seniority: null,
    earliest_start: "2027-02-01",
    latest_start: "2027-02-01",
    end_date: "2027-02-28",
    end_moves_with_start: true,
    same_start_for_all: false,
    share_of_time: null,
    location: "Paris preferred, remote accepted",
    answer_needed_by: null,
    missing: ["seniority", "share of time"],
    indication: null,
  },
]
