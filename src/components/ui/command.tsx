import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui Command (cmdk), on the studio's dark ground. */
const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...props }, ref) => (
  <CommandPrimitive ref={ref} className={cn("flex h-full w-full flex-col overflow-hidden bg-[#1C1B19] text-[#F5F3EF]", className)} {...props} />
));
Command.displayName = "Command";

const CommandInput = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Input>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>
>(({ className, ...props }, ref) => (
  <div className="flex items-center gap-3 border-b border-[#F5F3EF]/12 px-5" cmdk-input-wrapper="">
    <Search className="h-4 w-4 shrink-0 text-[#F5F3EF]/60" strokeWidth={1.5} />
    <CommandPrimitive.Input
      ref={ref}
      className={cn(
        "h-14 w-full bg-transparent text-[18px] tracking-[-0.01em] text-[#F5F3EF] outline-none placeholder:text-[#F5F3EF]/40 min-[810px]:h-16",
        className
      )}
      {...props}
    />
  </div>
));
CommandInput.displayName = "CommandInput";

const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.List
    ref={ref}
    className={cn("max-h-[min(420px,56vh)] overflow-y-auto overscroll-contain py-2", className)}
    data-lenis-prevent=""
    {...props}
  />
));
CommandList.displayName = "CommandList";

const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => <CommandPrimitive.Empty ref={ref} className="type-small px-5 py-8 text-[#F5F3EF]/60" {...props} />);
CommandEmpty.displayName = "CommandEmpty";

const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      "px-2 pb-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.04em] [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[#F5F3EF]/55",
      className
    )}
    {...props}
  />
));
CommandGroup.displayName = "CommandGroup";

const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    className={cn(
      "group/ci flex min-h-[48px] cursor-pointer select-none items-center gap-3 px-3 text-[16px] text-[#F5F3EF]/80 outline-none transition-colors duration-150 data-[selected=true]:bg-[#F5F3EF] data-[selected=true]:text-[#1C1B19]",
      className
    )}
    {...props}
  />
));
CommandItem.displayName = "CommandItem";

export { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList };
