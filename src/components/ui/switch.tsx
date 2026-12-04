import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui Switch, squared off: a hairline frame with a sliding block. */
const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> & { tone?: "light" | "dark" }
>(({ className, tone = "light", ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "peer relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border p-[3px] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-2 before:absolute before:-inset-2.5 before:content-['']",
      tone === "dark"
        ? "border-[#F5F3EF]/40 data-[state=checked]:border-[#F5F3EF] data-[state=checked]:bg-[#F5F3EF] focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-[#1C1B19]"
        : "border-[#2A2926]/40 data-[state=checked]:border-[#2A2926] data-[state=checked]:bg-[#2A2926] focus-visible:ring-[#2A2926]",
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0",
        tone === "dark" ? "bg-[#F5F3EF]/60 data-[state=checked]:bg-[#1C1B19]" : "bg-[#2A2926]/50 data-[state=checked]:bg-[#F5F3EF]"
      )}
    />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";

export { Switch };
