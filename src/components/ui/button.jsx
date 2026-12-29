import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"
import "@m3e/web/core"

// M3 Expressive buttons. Radii are half the height (not 9999px) so the press morph animates smoothly.
const buttonVariants = cva(
  "relative isolate inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium [transition:border-radius_var(--md-sys-motion-spring-fast-spatial),background-color_var(--md-sys-motion-spring-fast-effects)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--md-sys-color-secondary)] disabled:pointer-events-none disabled:opacity-[0.38] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-primary)_8%,var(--md-sys-color-primary))]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-error)_8%,var(--md-sys-color-error))]",
        outline:
          "border border-border bg-transparent text-muted-foreground hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface-variant)_8%,transparent)]",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-secondary-container)_8%,var(--md-sys-color-secondary-container))]",
        ghost: "bg-transparent text-muted-foreground hover:bg-[color-mix(in_srgb,var(--md-sys-color-on-surface-variant)_8%,transparent)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 rounded-[20px] px-4 active:rounded-sm",
        sm: "h-8 rounded-[16px] px-3 active:rounded-sm",
        lg: "h-14 rounded-[28px] px-6 text-base active:rounded-md",
        icon: "h-10 w-10 rounded-[20px] active:rounded-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// m3e-ripple does not find its parent by itself
const attachRipple = (ripple) => ripple?.attach(ripple.parentElement)

const Button = React.forwardRef(({ className, variant, size, asChild = false, children, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}>
      {/* Slot takes exactly one child, so links rendered via asChild get no ripple */}
      {asChild ? children : <>{children}<m3e-ripple ref={attachRipple} /></>}
    </Comp>
  );
})
Button.displayName = "Button"

export { Button, buttonVariants }
