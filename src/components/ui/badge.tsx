import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.01em] transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        confirmed:
          "border-primary/20 bg-primary-soft text-primary-soft-foreground",
        hypothesis:
          "border-lavender/25 bg-lavender-soft text-lavender-foreground",
        lavender:
          "border-lavender/25 bg-lavender-soft text-lavender-foreground",
        sky: "border-sky/20 bg-sky-soft text-sky-foreground",
        sunrise: "border-sunrise/25 bg-sunrise-soft text-sunrise-foreground",
        demo: "border-border bg-surface-tinted text-muted-foreground",
        destructive:
          "border-destructive/20 bg-destructive/10 text-destructive",
        outline: "border-border bg-card text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
