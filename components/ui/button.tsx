import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-neumorphic focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active-press",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-neumorphic hover:shadow-neumorphic-md active:shadow-neumorphic-pressed rounded-neumorphic",
        destructive:
          "bg-destructive text-destructive-foreground shadow-neumorphic hover:shadow-neumorphic-md active:shadow-neumorphic-pressed rounded-neumorphic",
        outline:
          "border border-neumorphic bg-background text-foreground shadow-neumorphic hover:shadow-neumorphic-inset rounded-neumorphic",
        secondary:
          "bg-secondary text-secondary-foreground shadow-neumorphic hover:shadow-neumorphic-md active:shadow-neumorphic-pressed rounded-neumorphic",
        ghost: "hover:bg-accent/50 hover:text-accent-foreground rounded-neumorphic-sm transition-neumorphic",
        link: "text-primary underline-offset-4 hover:underline rounded-md",
        neumorphic:
          "bg-background text-foreground shadow-neumorphic hover:shadow-neumorphic-md active:shadow-neumorphic-pressed rounded-neumorphic border border-neumorphic",
        "neumorphic-inset":
          "bg-background text-foreground shadow-neumorphic-inset rounded-neumorphic border border-neumorphic",
        success:
          "bg-success text-success-foreground shadow-neumorphic hover:shadow-neumorphic-md active:shadow-neumorphic-pressed rounded-neumorphic",
        warning:
          "bg-warning text-warning-foreground shadow-neumorphic hover:shadow-neumorphic-md active:shadow-neumorphic-pressed rounded-neumorphic",
      },
      size: {
        default: "h-11 px-6 py-2.5 text-sm",
        sm: "h-9 px-4 py-2 text-xs",
        lg: "h-12 px-8 py-3 text-base",
        xl: "h-14 px-10 py-4 text-lg",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };