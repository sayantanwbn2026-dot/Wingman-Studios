import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui Button with the studio's variants. Every variant carries a fill that
   wipes up from the bottom on hover, so the colour change has direction. */
const buttonVariants = cva(
  "group/btn relative inline-flex cursor-pointer items-center justify-center gap-3 overflow-hidden whitespace-nowrap type-micro tracking-[0.08em] uppercase outline-none transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-1 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 isolate before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.22,1,0.36,1)] hover:before:scale-y-100",
  {
    variants: {
      variant: {
        solid:
          "bg-[#1C1B19] text-[#F5F3EF] before:bg-[#8E9A8B] hover:text-[#0D0D0C] focus-visible:ring-[#1C1B19]",
        outline:
          "border border-[#2A2926] text-[#2A2926] before:bg-[#2A2926] hover:text-[#F5F3EF] focus-visible:ring-[#2A2926]",
        inverse:
          "bg-[#F5F3EF] text-[#1C1B19] before:bg-[#8E9A8B] focus-visible:ring-[#F5F3EF]",
        ghostDark:
          "border border-[#F5F3EF]/30 text-[#F5F3EF] before:bg-[#F5F3EF] hover:text-[#1C1B19] focus-visible:ring-[#F5F3EF]",
      },
      size: {
        sm: "h-9 px-4",
        md: "h-12 px-6",
        lg: "h-14 px-8 min-[810px]:h-16 min-[810px]:px-10",
      },
    },
    defaultVariants: { variant: "solid", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
