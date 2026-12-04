import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as React from "react";
import { cn } from "@/utils/cn";

/* shadcn/ui Dialog, trimmed to what the site uses: a dimmed backdrop and a
   square panel that settles in from slightly above. */
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogTitle = DialogPrimitive.Title;
const DialogDescription = DialogPrimitive.Description;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { overlayClassName?: string }
>(({ className, overlayClassName, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay
      className={cn("wm-dialog-overlay fixed inset-0 z-[9400] bg-[#0D0D0C]/55 backdrop-blur-[2px]", overlayClassName)}
    />
    <DialogPrimitive.Content
      ref={ref}
      className={cn("wm-dialog-content fixed left-1/2 top-[12vh] z-[9401] w-[min(640px,calc(100vw-28px))] -translate-x-1/2 outline-none", className)}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContent.displayName = "DialogContent";

export { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger };
