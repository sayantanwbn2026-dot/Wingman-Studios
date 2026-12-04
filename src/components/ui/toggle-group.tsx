import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui ToggleGroup as the studio's chips: hairline boxes that fill with
   ink when chosen. Works as a single choice or a multi-select. */
const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <ToggleGroupPrimitive.Root ref={ref} className={cn("flex flex-wrap gap-2", className)} {...props} />
));
ToggleGroup.displayName = "ToggleGroup";

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> & { tone?: "light" | "dark" }
>(({ className, tone = "light", ...props }, ref) => (
  <ToggleGroupPrimitive.Item
    ref={ref}
    className={cn(
      "type-small inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 border px-4 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-2",
      tone === "dark"
        ? "border-[#F5F3EF]/25 text-[#F5F3EF]/80 hover:border-[#F5F3EF]/60 data-[state=on]:border-[#F5F3EF] data-[state=on]:bg-[#F5F3EF] data-[state=on]:text-[#1C1B19] focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-[#1C1B19]"
        : "border-[#DEDAD3] text-[#2A2926] hover:border-[#2A2926] data-[state=on]:border-[#2A2926] data-[state=on]:bg-[#2A2926] data-[state=on]:text-[#F5F3EF] focus-visible:ring-[#2A2926]",
      className
    )}
    {...props}
  />
));
ToggleGroupItem.displayName = "ToggleGroupItem";

export { ToggleGroup, ToggleGroupItem };
