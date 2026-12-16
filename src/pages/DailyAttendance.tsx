import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Users } from "lucide-react";
import { MemberShell } from "../components/Layout";
import { AdminShell } from "../components/Layout";
import { useAuth } from "../lib/auth";
import { EmptyState, PageLoader, Panel, Pill, StatCard } from "../lib/ui";
import {
  attendancePercentage, fetchDailyRegister, fetchOwnDailyHistory, isDailyBackendReady,
  prettyDate, todayLocal, type DailyRecord,
} from "../lib/dailyAttendance";
import { fetchMembers, RANK_LABEL, type MemberRow } from "../lib/attendance";
import { DailyCheckInCard } from "../components/DailyCheckIn";

/* ================= MEMBER DAILY PAGE ================= */
export function MemberDailyPage() {
  const [history, setHistory] = useState<DailyRecord[] | null>(null);
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return;
    let on = true;
    (async () => {
      const ready = await isDailyBackendReady();
      if (!ready) { if (on) setHistory([]); return; }
      try {
        const rows = await fetchOwnDailyHistory(user.id, 120);
        if (on) setHistory(rows);
      } catch { if (on) setHistory([]); }
    })();
    return () => { on = false; };
  }, [user]);

  return (
    <MemberShell title="Daily Attendance" crumb="Members' Portal — Daily Check-in & History">
      <div className="space-y-6">
        <DailyCheckInCard />
        <Panel title="Personal Attendance History">
          {history === null ? <PageLoader label="LOADING HISTORY…" /> : history.length === 0 ? (
            <EmptyState title="No daily attendance yet" body="Your daily check-ins will appear here once recorded." icon={<CalendarDays className="h-9 w-9" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[13px]">
                <thead><tr className="border-b border-gold/25">{["Date", "Check-in Time", "Status"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
                <tbody>
                  {history.map((r) => (
                    <tr key={`${r.member_id}-${r.attendance_date}`} className="border-b border-white/5 last:border-0">
                      <td className="px-3 py-3.5 font-medium text-ivory">{prettyDate(r.attendance_date)}</td>
                      <td className="px-3 py-3.5 text-muted">{new Date(r.checked_in_at).toLocaleTimeString()}</td>
                      <td className="px-3 py-3.5"><Pill tone="green">PRESENT</Pill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </MemberShell>
  );
}

/* ================= LEADERSHIP DAILY REGISTER ================= */
export function AdminDailyAttendancePage() {
  const [date, setDate] = useState(todayLocal());
  const [records, setRecords] = useState<DailyRecord[] | null>(null);
  const [members, setMembers] = useState<MemberRow[] | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const [m, backend] = await Promise.all([fetchMembers(), isDailyBackendReady()]);
        if (!on) return;
        setMembers(m);
        setReady(backend);
        if (!backend) { setRecords([]); return; }
        const r = await fetchDailyRegister(date);
        if (on) setRecords(r);
      } catch (e) {
        if (!on) return;
        setError(e instanceof Error ? e.message : "Could not load daily register.");
        setMembers([]); setRecords([]);
      }
    })();
    return () => { on = false; };
  }, [date]);

  const byMember = new Map((records ?? []).map((r) => [r.member_id, r]));
  const totalMembers = members?.length ?? 0;
  const present = records?.length ?? 0;
  const absent = Math.max(0, totalMembers - present);
  const pct = attendancePercentage(present, totalMembers);
  const register = useMemo(() => {
    if (!members) return [];
    return members.map((m) => ({ member: m, record: byMember.get(m.id) ?? null }));
  }, [members, records]);

  return (
    <AdminShell title="Daily Attendance" crumb="Administration — Daily Register & Statistics">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-faint">Daily register for officers. Members mark themselves present once per day.</p>
        <label className="flex items-center gap-3 text-[12.5px] text-muted">
          <span className="font-display text-[10px] font-semibold tracking-[0.24em] text-gold">DATE</span>
          <input type="date" value={date} max={todayLocal()} onChange={(e) => setDate(e.target.value)} className="border border-white/12 bg-[#0d0b09] px-3 py-2 text-[13px] text-ivory" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Members" value={members ? String(totalMembers) : "—"} sub="Registered profiles" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Present" value={records ? String(present) : "—"} sub="Checked in today" icon={<CalendarDays className="h-5 w-5" />} />
        <StatCard label="Not Marked" value={records ? String(absent) : "—"} sub="No check-in recorded" icon={<Clock3 className="h-5 w-5" />} />
        <StatCard label="Attendance Rate" value={records ? `${pct}%` : "—"} sub={prettyDate(date)} icon={<CalendarDays className="h-5 w-5" />} />
      </div>

      {ready === false && (
        <div className="mt-5 border border-gold/35 bg-gold/[0.05] px-5 py-4" role="alert">
          <p className="font-display text-[11px] font-semibold tracking-[0.28em] text-goldbright">DAILY REGISTER UNAVAILABLE</p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">The daily attendance register could not be reached. The register requires the daily_attendance table and officer read permission.</p>
        </div>
      )}
      {error && <div role="alert" className="mt-5 border border-red-400/40 bg-red-400/[0.07] px-5 py-4 text-[13px] text-red-200">{error}</div>}

      <Panel title={`Daily Register — ${prettyDate(date)}`} className="mt-6">
        {members === null || records === null ? <PageLoader label="LOADING REGISTER…" /> : members.length === 0 ? (
          <EmptyState title="No members registered" body="Members appear here as they register." icon={<Users className="h-9 w-9" />} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[13px]">
              <thead><tr className="border-b border-gold/25">{["Member", "Society Rank", "Status", "Check-in Time"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
              <tbody>
                {register.map(({ member, record }) => (
                  <tr key={member.id} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-3.5 font-medium text-ivory">{member.full_name || "—"}</td>
                    <td className="px-3 py-3.5"><Pill tone="gold">{RANK_LABEL[member.rank] ?? member.rank}</Pill></td>
                    <td className="px-3 py-3.5"><Pill tone={record ? "green" : "grey"}>{record ? "PRESENT" : "NOT MARKED"}</Pill></td>
                    <td className="px-3 py-3.5 text-muted">{record ? new Date(record.checked_in_at).toLocaleTimeString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <p className="mt-5 text-[12px] leading-relaxed text-faint">Members can check in only for the current day. Past dates are read-only registers. Administrative controls are available only to leadership and Grandmaster roles.</p>
    </AdminShell>
  );
}
