import type { StaffingRequest } from "@/types"

// UTC, so that a date never shifts by a day in another time zone.
const dayFormat = new Intl.DateTimeFormat("en", { month: "long", day: "numeric", timeZone: "UTC" })

/** "2027-03-01" becomes "March 1". */
function formatDay(date: string): string {
  return dayFormat.format(new Date(date))
}

export function hasFlexibleStart({ earliest_start, latest_start }: StaffingRequest): boolean {
  return earliest_start !== latest_start
}

/** The dates in words, or null if one is still missing. */
export function describeDates(request: StaffingRequest): string | null {
  const { earliest_start, latest_start, end_date, end_moves_with_start } = request
  if (!earliest_start || !latest_start || !end_date) return null

  const dates = `${formatDay(earliest_start)} to ${formatDay(end_date)}`
  if (!hasFlexibleStart(request)) return dates

  const end = end_moves_with_start ? "the end moves with it" : "the end stays the same"
  return `${dates}. Can start until ${formatDay(latest_start)}, ${end}`
}
