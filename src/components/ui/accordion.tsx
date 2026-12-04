import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui Accordion, restyled to the studio's editorial system:
   hairline rules, no radius, micro-type index, a plus that turns into a cross. */

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn("group/item border-b border-[#DEDAD3]", className)}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger> & { index?: string }
>(({ className, children, index, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "group/trigger flex flex-1 cursor-pointer items-baseline gap-4 py-6 text-left min-[810px]:py-7",
        "text-[#2A2926] outline-offset-2 transition-colors focus-visible:text-[#0D0D0C]",
        className
      )}
      {...props}
    >
      {index ? (
        <span className="type-micro w-8 shrink-0 tabular-nums text-[#8A867E] transition-colors group-hover/trigger:text-[#2A2926]">
          {index}
        </span>
      ) : null}
      {index ? " " : null}
      <span className="flex-1 text-[20px] leading-[1.2] tracking-[-0.02em] min-[810px]:text-[26px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/trigger:translate-x-1.5">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="relative grid h-7 w-7 shrink-0 place-items-center self-center border border-[#DEDAD3] text-[#2A2926] transition-[background-color,border-color,color] duration-300 group-hover/trigger:border-[#2A2926] group-data-[state=open]/trigger:border-[#2A2926] group-data-[state=open]/trigger:bg-[#2A2926] group-data-[state=open]/trigger:text-[#F5F3EF]"
      >
        <Plus
          className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=open]/trigger:rotate-[135deg]"
          strokeWidth={1.5}
        />
      </span>
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className="accordion-content overflow-hidden"
    {...props}
  >
    <div className={cn("pb-7 pl-12 pr-10 type-small text-[#6E6B64] max-w-[62ch]", className)}>
      {children}
    </div>
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
