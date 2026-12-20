import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

// atlas-design: one red CTA per screen (default), the portfolio as outline, text links with a
// 44 px target. Text face (Archivo 100 %), never mono. Focus is the global outline ring; only
// colors transition, so the ring never fades in
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent type-control whitespace-nowrap select-none transition-surface disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:[stroke-width:1.5] [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Disabled in neutral, never a faded (pink) red
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover disabled:bg-secondary disabled:text-muted-foreground",
        outline: "border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background disabled:opacity-50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary-hover disabled:opacity-50",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-50",
        link: "text-foreground underline decoration-current/35 underline-offset-4 hover:decoration-current disabled:opacity-50",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-11 px-4",
        icon: "size-12",
        "icon-sm": "size-11",
      },
    },
    // No border on a link: the transparent 1 px would push its text off the column edge
    compoundVariants: [{ variant: "link", className: "h-auto min-h-11 border-0 px-0" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
