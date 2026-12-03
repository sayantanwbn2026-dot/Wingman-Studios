import { X } from "lucide-react";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

/* The CMS's building blocks, in the site's design language: Switzer only,
   warm neutrals, hairlines, square corners, sage for live/ready states. */

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export const Button = React.forwardRef<HTMLButtonElement, BtnProps>(({ variant = "secondary", size = "md", className, ...rest }, ref) => (
  <button
    ref={ref}
    type="button"
    {...rest}
    className={cx(
      "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40",
      size === "sm" ? "type-micro h-8 px-3" : "type-micro h-10 px-4",
      variant === "primary" && "bg-[#2A2926] text-[#F5F3EF] hover:bg-[#0D0D0C]",
      variant === "secondary" && "border border-[#DEDAD3] bg-[#F5F3EF] text-[#2A2926] hover:border-[#2A2926]",
      variant === "ghost" && "text-[#6E6B64] hover:bg-[#ECE9E3] hover:text-[#2A2926]",
      variant === "danger" && "border border-[#9A4B3C]/40 text-[#9A4B3C] hover:bg-[#9A4B3C] hover:text-[#F5F3EF]",
      className
    )}
  />
));
Button.displayName = "Button";

export const IconButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }> = ({ label, className, children, ...rest }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    {...rest}
    className={cx(
      "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-[#6E6B64] transition-colors hover:bg-[#DEDAD3] hover:text-[#2A2926] disabled:cursor-not-allowed disabled:opacity-30",
      className
    )}
  >
    {children}
  </button>
);

export const inputClass =
  "w-full border border-[#DEDAD3] bg-[#FBFAF7] px-3 py-2.5 text-[15px] leading-[1.45] text-[#2A2926] outline-none transition-colors placeholder:text-[#A9A59D] hover:border-[#C9C4BB] focus:border-[#2A2926] focus:bg-white";

export const TextInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...rest }, ref) => (
  <input ref={ref} {...rest} className={cx(inputClass, className)} />
));
TextInput.displayName = "TextInput";

/** A textarea that grows with its content. */
export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { minRows?: number }> = ({ className, minRows = 3, value, ...rest }) => {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} rows={minRows} value={value} {...rest} className={cx(inputClass, "resize-none", className)} />;
};

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string; id?: string; srOnly?: boolean }> = ({ checked, onChange, label, id, srOnly }) => (
  <button
    type="button"
    role="switch"
    id={id}
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className="group inline-flex cursor-pointer items-center gap-3"
  >
    <span className={cx("relative h-5 w-9 border transition-colors", checked ? "border-[#2A2926] bg-[#2A2926]" : "border-[#C9C4BB] bg-[#ECE9E3]")}>
      <span
        className={cx(
          "absolute top-[2px] h-[14px] w-[14px] transition-all duration-200",
          checked ? "left-[18px] bg-[#8E9A8B]" : "left-[2px] bg-[#A9A59D]"
        )}
      />
    </span>
    {label && !srOnly ? <span className="type-small text-[#2A2926]">{label}</span> : null}
  </button>
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...rest }) => (
  <select {...rest} className={cx(inputClass, "cursor-pointer appearance-none bg-[length:12px] bg-[right_12px_center] bg-no-repeat pr-9", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2 4l4 4 4-4' fill='none' stroke='%236E6B64' stroke-width='1.3'/%3E%3C/svg%3E\")" }}>
    {children}
  </select>
);

export const FieldShell: React.FC<{ label: string; help?: string; htmlFor?: string; children: React.ReactNode; aside?: React.ReactNode }> = ({ label, help, htmlFor, children, aside }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="type-micro text-[#2A2926]">
        {label}
      </label>
      {aside}
    </div>
    {children}
    {help ? <p className="type-small text-[#6E6B64]">{help}</p> : null}
  </div>
);

export const Modal: React.FC<{ open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean; footer?: React.ReactNode }> = ({
  open,
  onClose,
  title,
  children,
  wide,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D0D0C]/45 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx("flex max-h-[88vh] w-full flex-col border border-[#DEDAD3] bg-[#F5F3EF] shadow-[0_24px_80px_rgba(13,13,12,0.25)]", wide ? "max-w-[960px]" : "max-w-[520px]")}>
        <div className="flex items-center justify-between border-b border-[#DEDAD3] px-5 py-3.5">
          <h2 className="text-[18px] tracking-[-0.01em] text-[#2A2926]">{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <X className="h-4 w-4" strokeWidth={1.5} />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer ? <div className="flex items-center justify-end gap-2 border-t border-[#DEDAD3] px-5 py-3.5">{footer}</div> : null}
      </div>
    </div>
  );
};

/* Confirm dialogs, as a promise. */
type ConfirmReq = { title: string; body: string; confirm: string; danger?: boolean; resolve: (ok: boolean) => void };
let pushConfirm: ((r: ConfirmReq) => void) | null = null;
export function confirmDialog(o: Omit<ConfirmReq, "resolve">): Promise<boolean> {
  return new Promise((resolve) => {
    if (!pushConfirm) return resolve(window.confirm(o.body));
    pushConfirm({ ...o, resolve });
  });
}
export const ConfirmHost: React.FC = () => {
  const [req, setReq] = useState<ConfirmReq | null>(null);
  useEffect(() => {
    pushConfirm = setReq;
    return () => {
      pushConfirm = null;
    };
  }, []);
  const close = (ok: boolean) => {
    req?.resolve(ok);
    setReq(null);
  };
  return (
    <Modal
      open={Boolean(req)}
      onClose={() => close(false)}
      title={req?.title ?? ""}
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button variant={req?.danger ? "danger" : "primary"} onClick={() => close(true)} autoFocus>
            {req?.confirm}
          </Button>
        </>
      }
    >
      <p className="type-body text-[#2A2926]">{req?.body}</p>
    </Modal>
  );
};

/* Toasts. */
type Toast = { id: number; text: string; tone: "ok" | "error" };
let pushToast: ((t: Toast) => void) | null = null;
let tid = 0;
export const toast = (text: string, tone: Toast["tone"] = "ok") => pushToast?.({ id: ++tid, text, tone });
export const ToastHost: React.FC = () => {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    pushToast = (t) => {
      setItems((x) => [...x, t]);
      window.setTimeout(() => setItems((x) => x.filter((y) => y.id !== t.id)), t.tone === "error" ? 7000 : 3200);
    };
    return () => {
      pushToast = null;
    };
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-1/2 z-[120] flex -translate-x-1/2 flex-col items-center gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={cx(
            "type-small pointer-events-auto flex items-center gap-2.5 px-4 py-3 shadow-[0_10px_30px_rgba(13,13,12,0.2)]",
            t.tone === "ok" ? "bg-[#1C1B19] text-[#F5F3EF]" : "bg-[#9A4B3C] text-[#F5F3EF]"
          )}
        >
          <span className={cx("h-1.5 w-1.5 rounded-full", t.tone === "ok" ? "bg-[#8E9A8B]" : "bg-[#F5F3EF]")} />
          {t.text}
        </div>
      ))}
    </div>
  );
};

export const timeAgo = (iso?: string) => {
  if (!iso) return "";
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} days ago`;
  return new Date(iso).toLocaleDateString();
};

export const errorText = (e: unknown) => (e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : String(e));
