import clsx from "clsx";
import { useLenis } from "lenis/react";
import { Loader2, X } from "./icons";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CATEGORY_STYLE, OUTCOME_META, STATE_META, categoryOf, prettyType } from "../lib/entities";

const TONES: Record<string, string> = {
  slate: "bg-slate-500/10 text-fg2 ring-slate-400/25",
  blue: "bg-sky-500/10 text-sky-200 ring-sky-400/30",
  amber: "bg-amber-500/10 text-amber-200 ring-amber-400/30",
  violet: "bg-violet-500/10 text-violet-200 ring-violet-400/30",
  emerald: "bg-emerald-500/10 text-emerald-200 ring-emerald-400/30",
  rose: "bg-rose-500/10 text-rose-200 ring-rose-400/30",
  cyan: "bg-cyan-500/10 text-cyan-200 ring-cyan-400/30",
  brand: "bg-brand-500/10 text-brand-200 ring-brand-400/30",
};

export function dotTone(t: string) {
  return {
    slate: "bg-subtle",
    blue: "bg-sky-500",
    amber: "bg-amber-500",
    violet: "bg-violet-500",
    emerald: "bg-emerald-500",
    rose: "bg-rose-500",
    cyan: "bg-cyan-500",
    brand: "bg-brand-500",
  }[t] ?? "bg-subtle";
}

export function Badge({ tone = "slate", children, className, dot }: { tone?: string; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ring-1 ring-inset", TONES[tone] ?? TONES.slate, className)}>
      {dot && <span className={clsx("h-1.5 w-1.5 rounded-full", dotTone(tone))} />}
      {children}
    </span>
  );
}

export function StateBadge({ state }: { state: string }) {
  const m = STATE_META[state] ?? { label: state, tone: "slate" };
  const busy = state === "PROCESSING" || state === "PROTECTING" || state === "RECEIVED";
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ring-1 ring-inset", TONES[m.tone] ?? TONES.slate)}>
      {busy ? <Loader2 aria-hidden="true" className="h-3 w-3 animate-spin" /> : <span className={clsx("h-1.5 w-1.5 rounded-full", dotTone(m.tone))} />}
      {m.label}
    </span>
  );
}

export function OutcomeBadge({ outcome }: { outcome: string | null | undefined }) {
  const m = outcome ? OUTCOME_META[outcome] : null;
  const label = m?.label ?? outcome ?? "Not verified";
  const tone = m?.tone ?? "slate";
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ring-1 ring-inset", TONES[tone] ?? TONES.slate)}>
      <span className={clsx("h-1.5 w-1.5 rounded-full", dotTone(tone))} />
      {label}
    </span>
  );
}

export function EntityChip({ type, category }: { type: string; category?: string }) {
  const c = CATEGORY_STYLE[categoryOf(type, category)];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium", c.text)}>
      <span className={clsx("h-2 w-2 rounded-[3px]", c.dot)} />
      {prettyType(type)}
    </span>
  );
}

export function Card({ children, className, title, action, subtitle, padded = true, kicker }: {
  children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode; subtitle?: ReactNode; padded?: boolean; kicker?: string;
}) {
  return (
    <section className={clsx("ui-card relative min-w-0 rounded-2xl border border-line bg-surface/80 shadow-card backdrop-blur-sm", className)}>
      {(title || action || kicker) && (
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="min-w-0">
            {kicker && <div className="kicker mb-1">{kicker}</div>}
            {title && <h3 className="text-[14.5px] font-semibold tracking-tight text-fg">{title}</h3>}
            {subtitle && <p className="mt-1 text-xs leading-relaxed text-muted">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

export function Button({ variant = "secondary", size = "md", loading, disabled, children, className, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg"; loading?: boolean }) {
  const v = {
    primary: "ui-button-primary",
    secondary: "ui-button-secondary ring-1 ring-inset ring-line-strong",
    ghost: "text-fg2 hover:bg-raised2/70 hover:text-fg disabled:text-subtle",
    danger: "bg-rose-600 text-white hover:bg-rose-500 disabled:bg-rose-500/40 shadow-sm",
    success: "ui-button-success",
  }[variant];
  const s = { sm: "h-8 px-3 text-xs rounded-lg", md: "h-9 px-3.5 text-[13px] rounded-lg", lg: "h-11 px-5 text-sm rounded-xl" }[size];
  return (
    <button
      className={clsx("inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition duration-150 disabled:cursor-not-allowed", s, v, className)}
      disabled={loading || disabled}
      type="button"
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-7 flex animate-fadeUp flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <div className="kicker mb-2 inline-flex items-center gap-1.5 text-brand-500 dark:text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            {eyebrow}
          </div>
        )}
        <h1 className="break-words text-[24px] font-bold tracking-tight text-fg sm:text-[26px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, icon, tone = "brand", index }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: string; index?: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface/80 p-5 shadow-card transition hover:border-line-strong">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand-500/[0.08] blur-2xl transition group-hover:bg-brand-500/[0.14]" />
      <div className="flex items-center justify-between">
        <span className="kicker">{index ? `${index} · ` : ""}{label}</span>
        {icon && <span className={clsx("rounded-lg p-1.5 ring-1 ring-inset", TONES[tone])}>{icon}</span>}
      </div>
      <div className="mt-3 text-[28px] font-bold tabular-nums tracking-tight text-fg">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function ScoreBar({ value }: { value: number }) {
  const tone = value >= 0.85 ? "bg-emerald-500" : value >= 0.5 ? "bg-amber-500" : "bg-subtle";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-raised2">
        <div className={clsx("h-full rounded-full transition-all", tone)} style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
      <span className="font-mono text-[11px] font-medium tabular-nums text-fg2">{value.toFixed(2)}</span>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { key: T; label: ReactNode; count?: number }[]; value: T; onChange: (k: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          aria-pressed={value === t.key}
          className={clsx(
            "ui-tab -mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-[13px] font-medium transition",
            value === t.key ? "border-brand-500 text-fg font-semibold" : "border-transparent text-muted hover:text-fg",
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={clsx("rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none tabular-nums",
              value === t.key ? "bg-brand-500/15 text-brand-300" : "bg-raised2 text-muted")}>
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { key: T; label: ReactNode }[]; value: T; onChange: (k: T) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-raised2/60 p-1">
      {options.map((o) => (
        <button key={o.key} onClick={() => onChange(o.key)} aria-pressed={value === o.key}
          className={clsx("ui-segment rounded-lg px-3 py-1.5 text-xs font-medium transition",
            value === o.key ? "bg-raised text-fg shadow-sm ring-1 ring-inset ring-line-strong font-semibold" : "text-muted hover:text-fg")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ icon, title, action, children }: { icon?: ReactNode; title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && <div className="mb-3.5 rounded-2xl border border-line bg-raised2/60 p-3.5 text-subtle">{icon}</div>}
      <div className="text-sm font-semibold text-fg">{title}</div>
      {children && <div className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, width = "max-w-lg" }: {
  open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; width?: string;
}) {
  const titleId = useId();
  const lenis = useLenis();
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (open) lenis?.scrollTo(window.scrollY, { immediate: true });
  }, [open, lenis]);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]') ?? []);
    const target = panel.current?.querySelector<HTMLElement>("[autofocus], input") ?? focusable()[0];
    target?.focus();
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close.current(); }
      if (e.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0], last = elements[elements.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("keydown", h);
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <div data-lenis-prevent className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} className={clsx("my-auto max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-line-strong bg-raised shadow-pop", width)} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id={titleId} className="text-[15px] font-semibold text-fg">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-subtle transition hover:bg-raised2 hover:text-fg" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4 text-fg2">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line bg-raised2/30 px-5 py-3.5">{footer}</div>}
      </div>
    </div>, document.body
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-fg2">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-subtle">{hint}</span>}
    </label>
  );
}

export const inputCls =
  "ui-input block w-full rounded-xl px-3.5 py-2.5 text-[13.5px] text-fg placeholder:text-subtle transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 outline-none";

export function Alert({ tone = "rose", children }: { tone?: "rose" | "amber" | "emerald" | "blue"; children: ReactNode }) {
  const c = {
    rose: "bg-rose-500/10 text-rose-200 ring-rose-500/30",
    amber: "bg-amber-500/10 text-amber-200 ring-amber-500/30",
    emerald: "bg-emerald-500/10 text-emerald-200 ring-emerald-500/30",
    blue: "bg-brand-500/10 text-brand-200 ring-brand-500/30",
  }[tone];
  return <div role={tone === "rose" ? "alert" : "status"} className={clsx("rounded-xl px-4 py-3 text-[13px] leading-relaxed ring-1 ring-inset", c)}>{children}</div>;
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div role="status" aria-busy="true" className="flex items-center justify-center gap-2.5 py-16 text-sm text-muted">
      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-brand-500" /> {label ?? "Loading"}
    </div>
  );
}

export function Mono({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return <span title={title} className={clsx("font-mono text-[12px] text-fg2", className)}>{children}</span>;
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return <th className={clsx("px-3 py-3 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-subtle first:pl-5 last:pr-5", className)}>{children}</th>;
}
