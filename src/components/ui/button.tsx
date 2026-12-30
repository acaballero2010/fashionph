import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs uppercase tracking-[0.16em] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#111110] disabled:pointer-events-none disabled:opacity-40 min-h-[44px] cursor-pointer",
  {
    variants: {
      variant: {
        primary: "bg-[#111110] text-white hover:bg-[#2a2a28] rounded-none",
        secondary:
          "bg-[#F7F6F3] text-[#111110] border border-[#E5E5E0] hover:border-[#111110] rounded-none",
        outline:
          "border border-[#111110] bg-transparent text-[#111110] hover:bg-[#111110] hover:text-white rounded-none",
        outlineLight:
          "border border-white/80 bg-transparent text-white hover:bg-white hover:text-[#111110] rounded-none",
        ghost:
          "bg-transparent text-[#111110] hover:bg-[#F7F6F3] rounded-none",
        link: "text-[#111110] underline-offset-4 hover:underline min-h-0 px-0 py-0",
      },
      size: {
        default: "h-11 px-7",
        sm: "h-11 px-4 text-[11px]",
        lg: "h-12 px-9 text-xs",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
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
