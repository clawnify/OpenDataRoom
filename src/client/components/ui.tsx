// The shared vocabulary. Chips are facts; badges are signals — the two are
// deliberately different shapes so a glance tells you which you're reading.

import { useEffect, type ReactNode } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";

/** A group's label (a folder in a room): 13px sentence case, muted. */
export function Eyebrow({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="section-label">{children}</span>
      {right ? <span className="data text-[0.8125rem] text-muted">{right}</span> : null}
    </div>
  );
}

/** A card's or a section's title row: 17px semibold, its count riding beside
 *  it, an aside (a unit, a note) at the right edge. */
export function SectionTitle({ children, count, right }: { children: ReactNode; count?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
      <h2 className="card-title min-w-0">
        {children}
        {count !== undefined ? <span className="data ml-2 text-[0.8125rem] font-normal text-muted">{count}</span> : null}
      </h2>
      {right ? <span className="data shrink-0 text-[0.8125rem] text-muted">{right}</span> : null}
    </div>
  );
}

/** The visible twin of a control's aria-label, on hover and on keyboard
 *  focus. Never the native `title`. `side` keeps it on screen: below in the
 *  toolbar, above inside a table; `align` "start" or "end" for a control at
 *  the pane's left or right edge. Out of the layout until shown, so a long
 *  label never widens the page. */
export function Tip({
  label,
  side = "top",
  align = "center",
  children,
}: {
  label: string;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  children: ReactNode;
}) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-30 hidden whitespace-nowrap rounded-sm bg-surface px-2 py-1 text-xs font-normal text-foreground shadow-float group-hover/tip:block group-focus-within/tip:block ${
          side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
        } ${align === "end" ? "right-0" : align === "start" ? "left-0" : "left-1/2 -translate-x-1/2"}`}
      >
        {label}
      </span>
    </span>
  );
}

/** An icon-only control: 28px, ghost, its name in a tooltip. */
export function IconButton({
  label,
  onClick,
  tone = "neutral",
  side,
  align,
  children,
}: {
  label: string;
  onClick: () => void;
  tone?: "neutral" | "danger";
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  children: ReactNode;
}) {
  return (
    <Tip label={label} side={side} align={align}>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:bg-sunken ${
          tone === "danger" ? "hover:text-danger" : "hover:text-foreground"
        }`}
      >
        {children}
      </button>
    </Tip>
  );
}

/** The back control on a record page's toolbar. */
export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Tip label={label} side="bottom" align="start">
      <RouterLink
        to={to}
        aria-label={label}
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm text-muted transition-colors hover:bg-sunken hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
      </RouterLink>
    </Tip>
  );
}

/** Loading is the shape of the answer: bars in the sunken tone, never a spinner. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`block animate-pulse rounded-full bg-sunken ${className}`} />;
}

/** A table still loading: its 32px header, then rows. */
export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="flex h-8 items-center gap-6 border-b border-border px-4">
        <Skeleton className="h-2.5 w-24" />
        <Skeleton className="ml-auto h-2.5 w-16" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-8 items-center gap-6 border-b border-rule px-4">
          <Skeleton className="h-3 w-56" />
          <Skeleton className="ml-auto h-3 w-12" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

/** A card is anatomy, not a padded box: stacked zones split by hairlines. */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md bg-surface shadow-edge ${className}`}>{children}</div>;
}

export function Zone({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border-b border-border p-4 last:border-b-0 ${className}`}>{children}</div>;
}

/** Enumerable fact — file type, page count, gate settings. Quiet by design. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-sunken px-2 text-[0.8125rem] text-muted">
      {children}
    </span>
  );
}

type Tone = "success" | "warning" | "danger" | "neutral";

const TONES: Record<Tone, string> = {
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
  neutral: "bg-sunken text-muted",
};

/** Status that wants attention: a tinted 20px pill, same-hue text at medium
 *  weight, no border. A chip is a fact; a badge is a signal. */
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-[0.8125rem] font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function Button({
  children,
  onClick,
  variant = "secondary",
  disabled,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  // shrink-0 + whitespace-nowrap: a button label must never wrap — in a fixed
  // height toolbar a wrapped label overflows the row.
  const base =
    "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-2 text-sm font-medium transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    // Darkens on hover, never lightens. Exactly one of these per screen.
    primary: "bg-primary text-on-primary shadow-[var(--edge-solid)] hover:bg-primary-hover",
    // White, and the edge is a shadow RING rather than a border: it reads
    // crisper than a 1px line at 28px, and costs no layout.
    secondary: "bg-surface text-foreground shadow-raised hover:bg-sunken",
    ghost: "text-muted hover:bg-sunken hover:text-foreground",
    // Danger tint at rest, filling solid only on hover — a delete that is
    // already loud at rest makes every screen it sits on loud.
    danger: "bg-danger-tint text-danger hover:bg-danger-solid hover:text-on-primary",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

/** A form field is 32px; `compact` is the 28px one that sits in the toolbar
 *  beside 28px buttons. */
export function Input({ compact, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { compact?: boolean }) {
  return (
    <input
      {...props}
      className={`${compact ? "h-7 text-sm" : "h-8 text-[0.9375rem]"} w-full rounded-sm bg-surface px-3 text-foreground shadow-edge outline-none transition-shadow duration-150 placeholder:text-faint focus:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_var(--ring-halo)] ${props.className ?? ""}`}
    />
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-sm bg-surface px-3 py-1.5 text-[0.9375rem] text-foreground shadow-edge outline-none transition-shadow duration-150 placeholder:text-faint focus:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_var(--ring-halo)] ${props.className ?? ""}`}
    />
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.8125rem] font-medium text-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

/** Settings toggle. Labeled for the ON state, never the negative. */
export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-1">
      <span>
        <span className="block text-sm text-foreground">{label}</span>
        {hint ? <span className="block text-xs text-muted">{hint}</span> : null}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="block h-5 w-9 rounded-full bg-sunken shadow-edge transition-colors peer-checked:bg-primary peer-checked:shadow-none peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" />
        <span className="absolute left-0.5 top-0.5 size-4 rounded-full bg-surface shadow-raised transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  );
}

/**
 * Borderless by design: an empty bordered box reads as a component that failed
 * to load. The border earns its place once there is something to contain.
 */
export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="text-[0.9375rem] font-semibold text-foreground">{title}</p>
      {hint ? <p className="mx-auto mt-1 max-w-md text-sm text-muted">{hint}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

/** A search field sized for the toolbar: 28px, like the buttons beside it. */
export function SearchInput({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <span className="relative block w-48 sm:w-56">
      <Search aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <Input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} compact className="pl-8" />
    </span>
  );
}

export function Toolbar({
  title,
  subtitle,
  back,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** A record page's way back to its list. */
  back?: { to: string; label: string };
  children?: ReactNode;
}) {
  return (
    // h-10 matches the sidebar brand row so the two bottom borders form one
    // unbroken line. One row: the title, its count or subtitle beside it, the
    // actions at the right.
    <div className={`sticky top-0 z-10 flex h-10 items-center justify-between gap-4 border-b border-border bg-background pr-4 ${back ? "pl-2" : "pl-4"}`}>
      <div className="flex min-w-0 items-center gap-1.5">
        {back ? <BackLink to={back.to} label={back.label} /> : null}
        <div className="flex min-w-0 items-baseline gap-2">
          <h1 className="min-w-0 truncate text-sm font-semibold md:max-w-md">{title}</h1>
          {subtitle ? <p className="data hidden min-w-0 truncate text-[0.8125rem] text-muted sm:block">{subtitle}</p> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}

/** View switcher: sunken track, active segment is a RAISED WHITE pill — never an ink fill. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string }>;
}) {
  return (
    <div className="inline-flex rounded-[0.625rem] bg-sunken p-0.5" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={`h-7 rounded-sm px-3 text-sm font-medium transition-colors ${
            o.value === value ? "bg-surface text-foreground shadow-raised" : "text-muted hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A stat tile: the value first, its label under it, then a fixed-height meta
 *  line so toggling state never shifts the layout. */
export function Stat({ label, value, meta }: { label: string; value: ReactNode; meta?: ReactNode }) {
  return (
    <div>
      <div className="data text-xl font-semibold leading-tight tracking-[-0.01em]">{value}</div>
      <div className="mt-0.5 text-[0.8125rem] font-medium text-muted">{label}</div>
      <div className="data h-[1.125rem] text-xs text-muted">{meta ?? ""}</div>
    </div>
  );
}

/** Completion ring — the data hue carries the value; the number is ink. */
export function CompletionRing({ fraction }: { fraction: number }) {
  const pct = Math.round(Math.min(Math.max(fraction, 0), 1) * 100);
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    // 16px in a 20px line box, top-aligned, so the row keeps its 32px.
    <span className="inline-flex h-5 items-center gap-1.5 align-top">
      <svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r={r} fill="none" stroke="var(--border)" strokeWidth="2.5" />
        <circle
          cx="11"
          cy="11"
          r={r}
          fill="none"
          stroke="var(--chart)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
          transform="rotate(-90 11 11)"
        />
      </svg>
      <span className="data text-[0.8125rem]">{pct}%</span>
    </span>
  );
}

/** Destructive confirm. The confirm button repeats the consequence — never "OK". */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="p-5 text-sm text-muted">{body}</div>
      <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button
          variant="danger"
          onClick={async () => {
            await onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  // Escape closes it, as every dialog does.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    // The OVERLAY is the scroll container. A dialog taller than the viewport
    // must never be hard-centered by the overlay (that clips its top AND
    // bottom with no way to reach either) — `min-h-full` + `items-center`
    // centers short dialogs while a tall one starts at the top and the
    // overlay scrolls.
    <div className="fixed inset-0 z-50 overflow-y-auto bg-foreground/25 p-4" onClick={onClose}>
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="w-full max-w-md rounded-lg bg-surface shadow-float"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-[0.9375rem] font-semibold">{title}</h2>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
