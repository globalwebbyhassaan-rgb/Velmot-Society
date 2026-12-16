import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from "react";
import { AlertTriangle, CheckCircle2, Info, Search, X, Loader2, Inbox } from "lucide-react";
import { Link } from "./router";

/* ============================================================
   TOASTS
============================================================ */
interface Toast { id: number; title: string; body?: string; kind: "pending" | "success" | "error" | "info"; }
const ToastCtx = createContext<{ push: (t: Omit<Toast, "id">) => void }>({ push: () => {} });
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...t, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 5600);
  }, []);
  return (
    <ToastCtx.Provider value={{ push }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[120] flex w-[min(92vw,380px)] flex-col gap-3" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="anim-toast border border-gold/40 bg-coal/95 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.6)] backdrop-blur">
            <div className="flex items-start gap-3">
              {t.kind === "success" ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" /> :
               t.kind === "error" ? <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" /> :
               <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold" />}
              <div className="min-w-0">
                <p className="font-display text-[13px] tracking-[0.14em] text-ivory">{t.title}</p>
                {t.body && <p className="mt-1 text-[13px] leading-relaxed text-muted">{t.body}</p>}
              </div>
              <button onClick={() => setToasts((p) => p.filter((x) => x.id !== t.id))} className="ml-auto text-faint transition hover:text-gold" aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* Convenience: standard "backend pending" toast used across the app */
export function usePending() {
  const { push } = useToast();
  return useCallback((action: string) => {
    push({
      kind: "pending",
      title: "BACKEND INTEGRATION PENDING",
      body: `${action} — this interface is prepared for connection to the Velmont Society backend. No data has been saved or transmitted.`,
    });
  }, [push]);
}

/* ============================================================
   REVEAL ON SCROLL
============================================================ */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: 0 | 1 | 2 | 3 }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add("is-visible"); io.disconnect(); } }),
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${delay ? `reveal-delay-${delay}` : ""} ${className}`}>{children}</div>;
}

/* ============================================================
   EDITORIAL PIECES
============================================================ */
export function SectionTag({ children, light = false, center = false }: { children: ReactNode; light?: boolean; center?: boolean }) {
  return (
    <div className={`flex items-center gap-4 ${center ? "justify-center" : ""}`}>
      <span className={`h-px w-10 ${light ? "bg-golddeep/50" : "bg-gold/60"}`} aria-hidden />
      <span className={`font-display text-[11px] font-semibold tracking-[0.42em] ${light ? "text-golddeep" : "text-gold"}`}>{children}</span>
      {center && <span className={`h-px w-10 ${light ? "bg-golddeep/50" : "bg-gold/60"}`} aria-hidden />}
    </div>
  );
}

export function Placeholder({ label = "Placeholder — official content to be confirmed by the Society", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`border border-dashed border-gold/45 bg-gold/[0.04] px-4 py-3 ${className}`} role="note">
      <p className="flex items-start gap-2 text-[12px] leading-relaxed tracking-wide text-goldpale/90">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
        <span><span className="font-display text-[10px] tracking-[0.3em] text-gold">PLACEHOLDER&nbsp;&nbsp;</span>{label}</span>
      </p>
    </div>
  );
}

export function PendingNotice({ title = "Backend integration pending", children, className = "" }: { title?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`border border-gold/35 bg-[#14110b] px-5 py-4 ${className}`} role="note">
      <p className="flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.3em] text-gold">
        <Info className="h-4 w-4" /> {title.toUpperCase()}
      </p>
      <div className="mt-2 text-[13px] leading-relaxed text-muted">
        {children ?? "This interface is fully designed and validated on the frontend. It will be connected to the Velmont Society backend (Supabase) in a future phase. Nothing entered here is stored or transmitted."}
      </div>
    </div>
  );
}

/* Clean empty state — used wherever the database has no records yet. */
export function EmptyState({ title, body, action, icon }: { title: string; body?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="text-gold/60">{icon ?? <Inbox className="h-9 w-9" />}</span>
      <p className="mt-4 font-display text-[12px] font-semibold tracking-[0.26em] text-ivory">{title.toUpperCase()}</p>
      {body && <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* Full-panel loading state. */
export function PageLoader({ label = "LOADING…" }: { label?: string; timeoutMs?: number }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(t);
  }, []);
  if (slow) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center" role="status" aria-live="polite">
        <AlertTriangle className="h-7 w-7 text-gold" />
        <p className="font-display text-[11px] font-semibold tracking-[0.26em] text-ivory">THIS IS TAKING LONGER THAN EXPECTED</p>
        <p className="max-w-sm text-[12.5px] leading-relaxed text-muted">The request could not be completed. Check your connection and try again.</p>
        <button onClick={() => window.location.reload()} className="mt-2 border border-gold/50 px-5 py-2.5 font-display text-[10.5px] font-bold tracking-[0.24em] text-goldbright transition hover:bg-gold/10">RETRY</button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24" role="status" aria-live="polite">
      <Loader2 className="h-7 w-7 animate-spin text-gold" />
      <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-muted">{label}</p>
    </div>
  );
}

/* ============================================================
   BUTTONS
============================================================ */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean };

export function GoldButton({ children, loading, className = "", ...rest }: BtnProps) {
  return (
    <button
      className={`group inline-flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-7 py-3.5 font-display text-[12px] font-bold tracking-[0.28em] text-[#171106] shadow-[0_10px_30px_rgba(198,161,91,0.25)] transition duration-300 hover:shadow-[0_14px_38px_rgba(198,161,91,0.4)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function OutlineButton({ children, loading, className = "", ...rest }: BtnProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2.5 border border-gold/50 px-7 py-3.5 font-display text-[12px] font-semibold tracking-[0.28em] text-goldbright transition duration-300 hover:border-gold hover:bg-gold/10 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function GoldLink({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`inline-flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-7 py-3.5 font-display text-[12px] font-bold tracking-[0.28em] text-[#171106] shadow-[0_10px_30px_rgba(198,161,91,0.25)] transition duration-300 hover:shadow-[0_14px_38px_rgba(198,161,91,0.4)] hover:brightness-110 ${className}`}>
      {children}
    </Link>
  );
}

export function OutlineLink({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`inline-flex items-center justify-center gap-2.5 border border-gold/50 px-7 py-3.5 font-display text-[12px] font-semibold tracking-[0.28em] text-goldbright transition duration-300 hover:border-gold hover:bg-gold/10 ${className}`}>
      {children}
    </Link>
  );
}

/* ============================================================
   FORM CONTROLS
============================================================ */
const fieldBase = "w-full border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory placeholder:text-faint transition";
const fieldLight = "w-full border border-[#c9b98d]/70 bg-white/60 px-4 py-3 text-[14px] text-[#241c0d] placeholder:text-[#8a7c5c] transition";

export function Field({ label, error, children, hint, light = false }: { label: string; error?: string; hint?: string; children: ReactNode; light?: boolean }) {
  return (
    <label className="block">
      <span className={`mb-2 block font-display text-[10px] font-semibold tracking-[0.3em] ${light ? "text-[#6d5a26]" : "text-gold"}`}>{label.toUpperCase()}</span>
      {children}
      {hint && !error && <span className={`mt-1.5 block text-[12px] ${light ? "text-[#7c6c42]" : "text-faint"}`}>{hint}</span>}
      {error && <span className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-red-400"><AlertTriangle className="h-3.5 w-3.5" />{error}</span>}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement> & { light?: boolean; invalid?: boolean }) {
  const { light, invalid, className = "", ...rest } = props;
  return <input className={`${light ? fieldLight : fieldBase} ${invalid ? "!border-red-400/70" : ""} ${className}`} {...rest} />;
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement> & { light?: boolean }) {
  const { light, className = "", children, ...rest } = props;
  return <select className={`${light ? fieldLight : fieldBase} appearance-none pr-10 ${className}`} {...rest}>{children}</select>;
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement> & { light?: boolean }) {
  const { light, className = "", ...rest } = props;
  return <textarea className={`${light ? fieldLight : fieldBase} min-h-[110px] resize-y ${className}`} {...rest} />;
}

/* ============================================================
   MODAL
============================================================ */
export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-fade absolute inset-0 bg-black/75 backdrop-blur-[3px]" onClick={onClose} />
      <div className={`anim-modal relative max-h-[92vh] w-full overflow-y-auto border border-gold/35 bg-coal shadow-[0_30px_80px_rgba(0,0,0,0.7)] ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gold/20 bg-coal/95 px-6 py-4 backdrop-blur">
          <h3 className="font-display text-[13px] font-semibold tracking-[0.26em] text-ivory">{title.toUpperCase()}</h3>
          <button onClick={onClose} className="text-faint transition hover:text-gold" aria-label="Close dialog"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

/* ============================================================
   STATUS PILL
============================================================ */
const pillTones: Record<string, string> = {
  gold: "border-gold/50 bg-gold/10 text-goldbright",
  green: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  red: "border-red-400/40 bg-red-400/10 text-red-300",
  grey: "border-white/15 bg-white/5 text-muted",
  blue: "border-sky-400/40 bg-sky-400/10 text-sky-300",
};
export function Pill({ tone = "gold", children }: { tone?: keyof typeof pillTones; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1 font-display text-[9px] font-semibold tracking-[0.22em] ${pillTones[tone]}`}>{children}</span>;
}

/* ============================================================
   DATA TABLE (search + filters + empty state)
============================================================ */
export interface Column<T> { key: string; header: string; render?: (row: T) => ReactNode; className?: string; }
export interface TableFilter { key: string; label: string; options: string[]; }

export function DataTable<T extends Record<string, unknown>>({
  columns, rows, searchKeys, filters = [], searchPlaceholder = "Search records…", emptyTitle = "No records found", emptyBody = "No entries match the current search or filters.",
}: {
  columns: Column<T>[]; rows: T[]; searchKeys: string[]; filters?: TableFilter[]; searchPlaceholder?: string; emptyTitle?: string; emptyBody?: string;
}) {
  const [q, setQ] = useState("");
  const [fvals, setFvals] = useState<Record<string, string>>({});
  const filtered = rows.filter((r) => {
    const matchesQ = q.trim() === "" || searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(q.toLowerCase()));
    const matchesF = filters.every((f) => !fvals[f.key] || fvals[f.key] === "All" || String(r[f.key]) === fvals[f.key]);
    return matchesQ && matchesF;
  });
  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label="Search"
            className="w-full border border-white/12 bg-[#0d0b09] py-2.5 pl-10 pr-4 text-[13px] text-ivory placeholder:text-faint" />
        </div>
        {filters.map((f) => (
          <select key={f.key} aria-label={f.label} value={fvals[f.key] ?? "All"} onChange={(e) => setFvals((p) => ({ ...p, [f.key]: e.target.value }))}
            className="border border-white/12 bg-[#0d0b09] px-3.5 py-2.5 text-[13px] text-ivory">
            <option value="All">{f.label}: All</option>
            {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        ))}
      </div>
      <div className="overflow-x-auto border border-white/10">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-gold/25 bg-[#0d0b09]">
              {columns.map((c) => <th key={c.key} className={`px-4 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold ${c.className ?? ""}`}>{c.header.toUpperCase()}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={i} className="border-b border-white/5 transition last:border-0 hover:bg-gold/[0.04]">
                {columns.map((c) => <td key={c.key} className={`px-4 py-3.5 align-middle text-sand ${c.className ?? ""}`}>{c.render ? c.render(r) : String(r[c.key] ?? "—")}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Inbox className="h-8 w-8 text-gold/50" />
            <p className="mt-4 font-display text-[12px] tracking-[0.26em] text-ivory">{emptyTitle.toUpperCase()}</p>
            <p className="mt-2 max-w-sm text-[13px] text-muted">{emptyBody}</p>
          </div>
        )}
      </div>
      <p className="mt-3 text-[11px] tracking-wide text-faint">Showing {filtered.length} of {rows.length} sample records · Demonstration data only — no real member records are displayed.</p>
    </div>
  );
}

/* ============================================================
   DASHBOARD PIECES
============================================================ */
export function StatCard({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon?: ReactNode }) {
  return (
    <div className="border border-white/10 bg-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-muted">{label.toUpperCase()}</p>
        {icon && <span className="text-gold">{icon}</span>}
      </div>
      <p className="mt-3 font-display text-[26px] font-semibold leading-none text-ivory">{value}</p>
      {sub && <p className="mt-2 text-[12px] leading-relaxed text-faint">{sub}</p>}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`border border-white/10 bg-panel ${className}`}>
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 px-5 py-4">
          <h3 className="font-display text-[12px] font-semibold tracking-[0.26em] text-ivory">{title.toUpperCase()}</h3>
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function ProgressBar({ value, tone = "gold" }: { value: number; tone?: "gold" | "green" | "red" }) {
  const bar = tone === "green" ? "bg-emerald-400" : tone === "red" ? "bg-red-400" : "bg-gradient-to-r from-golddeep via-gold to-goldbright";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`anim-bar h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

/* Toggle switch (frontend state only) */
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full border transition ${checked ? "border-gold bg-gold/80" : "border-white/20 bg-white/10"}`}>
      <span className={`absolute top-1/2 h-4.5 w-4.5 -translate-y-1/2 rounded-full transition-all ${checked ? "left-[24px] bg-[#171106]" : "left-[3px] bg-sand"}`} style={{ height: 18, width: 18 }} />
    </button>
  );
}
