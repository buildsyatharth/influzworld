import * as React from "react"
import { cn } from "@/components/ui/cn"

interface LabelProps extends React.HTMLAttributes<HTMLLabelElement> {
  htmlFor?: string
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn("text-sm font-medium text-alabaster/80", className)}
      {...props}
    />
  )
)
Label.displayName = "Label"

export { Label }