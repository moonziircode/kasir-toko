import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-neumorphic px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-neumorphic focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-secondary text-secondary-foreground shadow-neumorphic-inset ring-border",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground shadow-neumorphic ring-border",
        destructive:
          "border-transparent bg-destructive/10 text-destructive shadow-neumorphic-inset ring-destructive/20",
        outline: 
          "text-foreground border border-neumorphic bg-background shadow-neumorphic ring-border",
        success:
          "border-transparent bg-success/10 text-success shadow-neumorphic-inset ring-success/20",
        warning:
          "border-transparent bg-warning/10 text-warning shadow-neumorphic-inset ring-warning/20",
        dark:
          "border-transparent bg-primary text-primary-foreground shadow-neumorphic ring-primary/20",
        neumorphic:
          "border border-neumorphic bg-background text-foreground shadow-neumorphic ring-border",
        "neumorphic-inset":
          "border border-neumorphic bg-background text-foreground shadow-neumorphic-inset ring-border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };