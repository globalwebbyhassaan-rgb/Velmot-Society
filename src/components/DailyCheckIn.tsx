import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { useAuth } from "../lib/auth";
import { Panel, Pill, GoldButton } from "../lib/ui";
import {
  attendancePercentage, checkInToday, fetchOwnDailyHistory, fetchTodayCheckIn, isDailyBackendReady,
  prettyDate, todayLocal, uniqueDayCount, type DailyRecord,
} from "../lib/dailyAttendance";

const DAY_MS = 24 * 60 * 60 * 1000;
const WINDOW_DAYS = 30;

export function DailyCheckInCard({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth();
  const [ready, setReady] = useState<boolean | null>(null);
  const [today, setToday] = useState<DailyRecord | null>(null);
  const [history, setHistory] = useState<DailyRecord[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      const backendReady = await isDailyBackendReady();
      setReady(backendReady);
      if (!backendReady) { setToday(null); setHistory([]); return; }
      const [t, h] = await Promise.all([fetchTodayCheckIn(user.id), fetchOwnDailyHistory(user.id, 120)]);
      setToday(t);
      setHistory(h);
    } catch (e) {
      setReady(false);
      setHistory([]);
      setError(e instanceof Error ? e.message : "Could not load daily attendance.");
    }
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  const status: "not_marked" | "present" | "closed" =
    ready === false ? "closed" : today ? "present" : "not_marked";

  const presentDays = history?.length ?? 0;
  const percentage = attendancePercentage(presentDays, WINDOW_DAYS);
  const week = useMemo(() => {
    const days: { date: string; present: boolean }[] = [];
    const presentSet = new Set((history ?? []).map((r) => r.attendance_date));
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * DAY_MS);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      days.push({ date: key, present: presentSet.has(key) });
    }
    return days;
  }, [history]);

  const checkIn = async () => {
    if (!user || !ready || today || busy) return; // frontend duplicate guard
    setBusy(true);
    setError(null);
    setConfirmation(null);
    try {
      const record = await checkInToday(user.id);
      setToday(record);
      setConfirmation(`Attendance recorded for ${prettyDate(record.attendance_date)} at ${new Date(record.checked_in_at).toLocaleTimeString()}.`);
      const h = await fetchOwnDailyHistory(user.id, 120);
      setHistory(h);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Check-in failed.";
      if (/already/i.test(msg)) {
        setError("You have already checked in today.");
        void load();
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const statusTone = status === "present" ? "green" : status === "closed" ? "grey" : "gold";
  const statusLabel = status === "present" ? "PRESENT" : status === "closed" ? "CLOSED" : "NOT MARKED";

  return (
    <Panel
      title="Daily Attendance"
      action={<Pill tone={statusTone}>{statusLabel}</Pill>}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-faint">TODAY — {prettyDate(todayLocal()).toUpperCase()}</p>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {status === "present"
              ? `You checked in at ${today ? new Date(today.checked_in_at).toLocaleTimeString() : "—"}.`
              : status === "closed"
                ? "Daily check-in is currently unavailable."
                : "Mark yourself present for today. Previous and future dates are not available."}
          </p>
        </div>
        <GoldButton onClick={() => void checkIn()} disabled={status !== "not_marked" || busy || ready === false} loading={busy} className="!px-6 !py-3">
          {busy ? "MARKING…" : status === "present" ? <><CheckCircle2 className="h-4 w-4" /> MARKED PRESENT</> : status === "closed" ? "CHECK-IN CLOSED" : <><CheckCircle2 className="h-4 w-4" /> MARK PRESENT</>}
        </GoldButton>
      </div>

      {confirmation && (
        <div className="anim-fade mt-4 flex items-start gap-3 border border-emerald-400/40 bg-emerald-400/[0.07] px-4 py-3.5 text-[13px] text-emerald-200" role="status">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /><span>{confirmation}</span>
        </div>
      )}
      {error && (
        <div className="anim-fade mt-4 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200" role="alert">
          {error}
        </div>
      )}
      {ready === false && (
        <div className="mt-4 border border-gold/30 bg-gold/[0.05] px-4 py-3.5 text-[12.5px] leading-relaxed text-muted">
          <strong className="text-goldbright">Daily check-in is temporarily unavailable.</strong> We could not reach the daily attendance register. Please try again in a moment or contact the Society office.
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-white/10 bg-black/20 p-4">
          <p className="font-display text-[9px] tracking-[0.26em] text-faint">TOTAL PRESENT</p>
          <p className="mt-2 font-display text-2xl text-ivory">{history === null ? "—" : presentDays}</p>
        </div>
        <div className="border border-white/10 bg-black/20 p-4">
          <p className="font-display text-[9px] tracking-[0.26em] text-faint">ATTENDANCE</p>
          <p className="mt-2 font-display text-2xl text-ivory">{history === null ? "—" : `${percentage}%`}</p>
          <p className="text-[10px] text-faint">of last {WINDOW_DAYS} days</p>
        </div>
        <div className="border border-white/10 bg-black/20 p-4">
          <p className="font-display text-[9px] tracking-[0.26em] text-faint">UNIQUE DAYS</p>
          <p className="mt-2 font-display text-2xl text-ivory">{history === null ? "—" : uniqueDayCount(history)}</p>
        </div>
        <div className="border border-white/10 bg-black/20 p-4">
          <p className="font-display text-[9px] tracking-[0.26em] text-faint">CHECK-IN TIME</p>
          <p className="mt-2 font-display text-2xl text-ivory">{today ? new Date(today.checked_in_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</p>
        </div>
      </div>

      {!compact && (
        <div className="mt-6">
          <p className="font-display text-[10px] font-semibold tracking-[0.26em] text-muted">LAST 14 DAYS</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {week.map((d) => (
              <span key={d.date} title={`${d.date} — ${d.present ? "present" : "not marked"}`}
                className={`flex h-8 w-8 items-center justify-center border font-display text-[9px] ${d.present ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-300" : "border-white/10 text-faint"}`}>
                {Number(d.date.slice(8, 10))}
              </span>
            ))}
          </div>
        </div>
      )}
      <button onClick={() => void load()} className="mt-5 inline-flex items-center gap-2 text-[11.5px] font-semibold text-faint transition hover:text-goldbright">
        <RefreshCw className="h-3.5 w-3.5" /> Refresh attendance
      </button>
    </Panel>
  );
}
