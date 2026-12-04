import * as React from "react"
import { cn } from "@/components/ui/cn"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "sapphire" | "cyan" | "champagne" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    const variants = {
      default: "bg-obsidian text-alabaster hover:bg-charcoal",
      sapphire: "bg-sapphire text-alabaster hover:bg-sapphire/90",
      cyan: "bg-cyan text-obsidian hover:bg-cyan/90",
      champagne: "bg-champagne text-obsidian hover:bg-champagne/90",
      ghost: "bg-transparent text-alabaster hover:bg-charcoal/30",
      danger: "bg-red-600 text-alabaster hover:bg-red-700",
    }
    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-4 py-2 text-sm",
      lg: "px-6 py-3 text-base",
    }
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-md font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }