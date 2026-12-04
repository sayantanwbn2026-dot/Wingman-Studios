import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui Slider in the studio's terms: a hairline track, an ink fill and
   a square thumb with a 44px touch area around it. */
const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & { tone?: "light" | "dark"; valueText?: string }
>(({ className, tone = "light", valueText, "aria-label": label, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn("relative flex h-11 w-full touch-none select-none items-center", className)}
    {...props}
  >
    <SliderPrimitive.Track className={cn("relative h-px w-full grow overflow-hidden", tone === "dark" ? "bg-[#F5F3EF]/20" : "bg-[#DEDAD3]")}>
      <SliderPrimitive.Range className={cn("absolute h-full", tone === "dark" ? "bg-[#F5F3EF]" : "bg-[#2A2926]")} />
    </SliderPrimitive.Track>
    {(props.value ?? props.defaultValue ?? [0]).map((_, i) => (
      <SliderPrimitive.Thumb
        key={i}
        // The thumb is the control a screen reader lands on, so it carries
        // the name (and the value in words, when there is one).
        aria-label={label}
        aria-valuetext={valueText}
        className={cn(
          "relative block h-4 w-4 cursor-grab border transition-transform duration-200 active:scale-110 active:cursor-grabbing focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-4 before:absolute before:-inset-3.5 before:content-['']",
          tone === "dark"
            ? "border-[#F5F3EF] bg-[#1C1B19] focus-visible:ring-[#F5F3EF] focus-visible:ring-offset-[#1C1B19]"
            : "border-[#2A2926] bg-[#F5F3EF] focus-visible:ring-[#2A2926] focus-visible:ring-offset-[#F5F3EF]"
        )}
      />
    ))}
  </SliderPrimitive.Root>
));
Slider.displayName = "Slider";

export { Slider };
