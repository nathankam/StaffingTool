import { ArrowUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Message } from "@/types"

/** The chat between the lead and the AI, with the box to write in at the bottom. */
export function Conversation({ messages }: { messages: Message[] }) {
  const [draft, setDraft] = useState("")
  const [notConnected, setNotConnected] = useState(false)
  const scrollArea = useRef<HTMLDivElement>(null)

  // Show the newest message first, like any chat.
  useEffect(() => {
    scrollArea.current?.scrollTo({ top: scrollArea.current.scrollHeight })
  }, [messages])

  return (
    <section aria-label="Conversation" className="flex min-h-0 flex-col">
      <div ref={scrollArea} className="flex-1 px-4 py-6 sm:px-6 lg:overflow-y-auto">
        <ol className="mx-auto flex max-w-2xl flex-col gap-6">
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
        </ol>
      </div>

      <form
        className="mx-auto w-full max-w-2xl px-4 pb-5 sm:px-6 xl:px-0"
        onSubmit={(event) => {
          event.preventDefault()
          setNotConnected(true)
        }}
      >
        <div className="flex items-end gap-2 rounded-lg border bg-card p-2 shadow-card focus-within:border-ring">
          <textarea
            aria-label="Your message"
            placeholder="Describe what you need, or what has changed"
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="flex-1 resize-none px-2 py-1.5 outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={draft.trim() === ""}>
            <ArrowUp />
          </Button>
        </div>
        <p className="mt-2 min-h-5 text-xs text-muted-foreground" role="status">
          {notConnected && "Not sent: the conversation gets connected in step 2."}
        </p>
      </form>
    </section>
  )
}

function MessageItem({ message }: { message: Message }) {
  const fromLead = message.author === "lead"
  return (
    <li className={cn("flex flex-col", fromLead ? "items-end" : "items-start")}>
      <p className="mb-1.5 text-xs text-muted-foreground">
        {fromLead ? "You" : "Assistant"} · {message.created_at}
      </p>
      <p
        className={cn(
          "leading-relaxed whitespace-pre-line",
          fromLead ? "max-w-[85%] rounded-lg bg-primary px-4 py-3 text-primary-foreground" : "border-l-2 border-sun-3 pl-4",
        )}
      >
        {message.text}
      </p>
    </li>
  )
}
