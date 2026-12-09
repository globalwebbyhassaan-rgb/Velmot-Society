import { useState } from "react";
import { CheckCircle2, XCircle, PlayCircle, AlertTriangle } from "lucide-react";
import { MemberShell, AdminShell } from "../components/Layout";
import { GoldButton, Panel, Pill } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";
import {
  checkInToday, fetchDailyRegister, fetchOwnDailyHistory, fetchTodayCheckIn,
  isDailyBackendReady, prettyDate, todayLocal,
} from "../lib/dailyAttendance";
import { fetchMembers } from "../lib/attendance";

interface Result { name: string; ok: boolean; detail: string }

async function run(name: string, fn: () => Promise<string>): Promise<Result> {
  try { return { name, ok: true, detail: await fn() }; }
  catch (e) { return { name, ok: false, detail: e instanceof Error ? e.message : String(e) }; }
}

function Results({ results }: { results: Result[] }) {
  return (
    <ul className="divide-y divide-white/6">
      {results.map((r, i) => (
        <li key={i} className="flex items-start gap-3 py-3.5">
          {r.ok ? <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-400" /> : <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-400" />}
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ivory">{r.name}</p>
            <p className={`mt-0.5 break-words text-[12px] leading-relaxed ${r.ok ? "text-muted" : "text-red-200"}`}>{r.detail}</p>
          </div>
          <Pill tone={r.ok ? "green" : "red"}>{r.ok ? "PASS" : "FAIL"}</Pill>
        </li>
      ))}
    </ul>
  );
}

export function MemberDailyVerify() {
  const { user, profile, role } = useAuth();
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);
  const runAll = async () => {
    const db = supabase;
    if (!db || !user) return;
    setBusy(true);
    const out: Result[] = [];
    out.push({ name: "Authenticated session", ok: true, detail: `user_id = ${user.id}` });
    out.push(await run("Daily backend reachable", async () => {
      const ok = await isDailyBackendReady();
      if (!ok) throw new Error("daily_attendance is not reachable");
      return "Table and RLS probe succeeded.";
    }));
    out.push(await run("Exact column selection", async () => {
      const { error } = await db.from("daily_attendance").select("member_id,attendance_date,status,checked_in_at").limit(1);
      if (error) throw new Error(error.message);
      return "member_id, attendance_date, status, checked_in_at";
    }));
    out.push(await run("Today’s status read", async () => {
      const t = await fetchTodayCheckIn(user.id);
      return t ? `Present — ${t.attendance_date} at ${new Date(t.checked_in_at).toLocaleString()}` : "Not marked yet.";
    }));

    let checked: Awaited<ReturnType<typeof checkInToday>> | null = null;
    out.push(await run("Mark Present / return existing", async () => {
      checked = await checkInToday(user.id);
      return `status=${checked.status}, date=${checked.attendance_date}, time=${new Date(checked.checked_in_at).toLocaleString()}`;
    }));
    out.push(await run("Duplicate check-in blocked", async () => {
      const again = await checkInToday(user.id);
      if (again.attendance_date !== todayLocal()) throw new Error("Unexpected record returned");
      const rows = await fetchOwnDailyHistory(user.id, 10);
      const todayRows = rows.filter((r) => r.attendance_date === todayLocal());
      if (todayRows.length !== 1) throw new Error(`Expected exactly one row today, found ${todayRows.length}`);
      return `One row only for ${todayLocal()} — duplicate guard works.`;
    }));
    out.push(await run("Member cannot mark another member", async () => {
      const other = crypto.randomUUID();
      const { error } = await db.from("daily_attendance").insert({ member_id: other, status: "present" });
      if (!error) throw new Error("SECURITY FAILURE: an insert for another member was accepted.");
      return `Rejected as expected: ${error.message}`;
    }));
    out.push(await run("Personal history loads", async () => {
      const rows = await fetchOwnDailyHistory(user.id, 120);
      if (!rows.length) throw new Error("No history returned");
      return `${rows.length} record(s); latest ${rows[0].attendance_date}`;
    }));
    out.push({ name: "Role", ok: true, detail: `${role ?? "member"} (from profiles)` });
    setResults(out);
    setBusy(false);
  };

  return (
    <MemberShell title="Daily Verification" crumb="Members' Portal — Live Backend Checks">
      <Panel title="Member Check-in Flow" action={<Pill tone="gold">LIVE TEST</Pill>}>
        <p className="text-[13px] leading-relaxed text-muted">Runs against your real signed-in account. It marks you present for today if not already marked, verifies duplicate protection, confirms you cannot mark another member, and loads your history. It does not delete or alter existing records.</p>
        <GoldButton onClick={() => void runAll()} loading={busy} disabled={busy} className="mt-5">{busy ? "RUNNING CHECKS…" : <><PlayCircle className="h-4 w-4" /> RUN MEMBER CHECKS</>}</GoldButton>
        {profile && <p className="mt-3 text-[12px] text-faint">Signed in as {user?.email} · role {role ?? "member"}</p>}
        {results && <div className="mt-6"><Results results={results} /></div>}
      </Panel>
    </MemberShell>
  );
}

export function OfficerDailyVerify() {
  const { user, role } = useAuth();
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);
  const runAll = async () => {
    const db = supabase;
    if (!db || !user) return;
    setBusy(true);
    const out: Result[] = [];
    out.push({ name: "Authenticated officer session", ok: true, detail: `user_id = ${user.id} · role = ${role}` });
    let members: Awaited<ReturnType<typeof fetchMembers>> = [];
    out.push(await run("Load member profiles", async () => {
      members = await fetchMembers();
      if (!members.length) throw new Error("No profiles returned");
      return `${members.length} profiles with full_name and rank`;
    }));
    let records: Awaited<ReturnType<typeof fetchDailyRegister>> = [];
    out.push(await run("Load daily register", async () => {
      records = await fetchDailyRegister(todayLocal());
      return `${records.length} check-in(s) for ${todayLocal()}`;
    }));
    out.push(await run("Join names/ranks to records", async () => {
      const map = new Map(members.map((m) => [m.id, m]));
      const missing = records.filter((r) => !map.has(r.member_id));
      if (missing.length) throw new Error(`${missing.length} record(s) have no matching profile`);
      const sample = records[0] ? `${map.get(records[0].member_id)?.full_name} (${map.get(records[0].member_id)?.rank})` : "No records yet";
      return `All records resolve to profiles. Sample: ${sample}`;
    }));
    out.push(await run("Totals and statistics", async () => {
      const present = records.length;
      const total = members.length;
      const pct = total ? Math.round((present / total) * 100) : 0;
      const unique = new Set(records.map((r) => `${r.member_id}-${r.attendance_date}`));
      if (unique.size !== records.length) throw new Error("Duplicate member/date records detected");
      return `${present} present · ${Math.max(0, total - present)} not marked · ${pct}% attendance`;
    }));
    out.push({ name: "Date under test", ok: true, detail: prettyDate(todayLocal()) });
    setResults(out);
    setBusy(false);
  };

  return (
    <AdminShell title="Daily Verification" crumb="Administration — Officer Backend Checks">
      <Panel title="Officer Register & Join" action={<Pill tone="gold">LIVE TEST</Pill>}>
        <p className="text-[13px] leading-relaxed text-muted">Loads the daily register through your officer session, joins each record to profiles for names and ranks, and checks totals, percentages, and duplicate member/date rows. Read-only.</p>
        <GoldButton onClick={() => void runAll()} loading={busy} disabled={busy} className="mt-5">{busy ? "RUNNING CHECKS…" : <><PlayCircle className="h-4 w-4" /> RUN OFFICER CHECKS</>}</GoldButton>
        <p className="mt-3 flex items-center gap-2 text-[12px] text-faint"><AlertTriangle className="h-3.5 w-3.5 text-gold" /> Role-gated: ordinary members cannot open this page.</p>
        {results && <div className="mt-6"><Results results={results} /></div>}
      </Panel>
    </AdminShell>
  );
}
