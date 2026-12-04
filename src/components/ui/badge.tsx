import * as React from "react"
import { cn } from "@/components/ui/cn"

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "sapphire" | "cyan" | "champagne" | "ghost"
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "border-transparent bg-sapphire text-alabaster",
      sapphire: "border-transparent bg-sapphire text-alabaster",
      cyan: "border-transparent bg-cyan text-obsidian",
      champagne: "border-transparent bg-champagne text-obsidian",
      ghost: "border border-charcoal/40 bg-transparent text-alabaster/80",
    }
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
          variants[variant],
          className
        )}
        {...props}
      />
    )
  }
)
Badge.displayName = "Badge"

export { Badge }