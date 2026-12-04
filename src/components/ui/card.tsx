import * as React from "react"
import { cn } from "@/components/ui/cn"

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-xl border border-charcoal/30 bg-charcoal/30 text-alabaster", className)}
    {...props}
  />
))
Card.displayName = "Card"

export { Card }