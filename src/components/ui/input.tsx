import type * as React from "react";
import { cn } from "@/lib/utils";

// Form fields (atlas-design): 48 px, input border (≥ 3:1), 16 px text (no zoom on iOS), the error
// in the destructive border plus a FieldError text, never color alone
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-md border border-input bg-background px-3.5 text-base text-foreground transition-surface file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
