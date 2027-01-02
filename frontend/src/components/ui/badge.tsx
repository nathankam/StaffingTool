import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm px-2 py-1 font-mono text-[11px] leading-4 whitespace-nowrap uppercase",
  {
    variants: {
      variant: {
        default: "bg-foreground/5 text-foreground",
        outline: "border text-muted-foreground",
        attention: "bg-attention text-attention-foreground",
        positive: "bg-positive text-positive-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
