import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Crown, FileCheck2, Users, CalendarCheck, Banknote, Plus, Pencil, Trash2, MapPin, Clock3 } from "lucide-react";
import { AdminShell } from "../components/Layout";
import { RankBadge } from "../components/Emblem";
import { EmptyState, PageLoader, Panel, Pill, StatCard, GoldButton, Field, Input, Modal, useToast } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { RANKS } from "../lib/data";
import { Link } from "../lib/router";
import { promoteMemberToGrandmaster } from "../lib/adminActions";
import {
  deleteAttendance, createMeeting, deleteMeeting, fetchAllAttendance, fetchAttendanceForMeeting,
  fetchMeetings, fetchMembers, saveAttendance, summarise, updateMeeting, verifyAttendanceSchema,
  type AttendanceRow, type AttendanceStatus, type MeetingRow, type MemberRow,
  RANK_LABEL,
} from "../lib/attendance";

type Row = Record<string, unknown>;
const run = async (p: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<Row[]> => {
  const r = await p;
  if (r.error) throw new Error(r.error.message);
  return (r.data as Row[] | null) ?? [];
};

export function AdminOverview() {
  const { profile } = useAuth();
  const [members, setMembers] = useState<Row[] | null>(null);
  const [apps, setApps] = useState<Row[] | null>(null);
  const [tickets, setTickets] = useState<Row[] | null>(null);
  useEffect(() => {
    if (!supabase) return;
    let on = true;
    (async () => {
      try {
        const m = await run(supabase.from("profiles").select("id"));
        if (on) setMembers(m);
        const a = await run(supabase.from("membership_applications").select("id"));
        if (on) setApps(a);
        const t = await run(supabase.from("support_tickets").select("id"));
        if (on) setTickets(t);
      } catch { if (on) { setMembers([]); setApps([]); setTickets([]); } }
    })();
    return () => { on = false; };
  }, []);
  const pending = apps?.filter((a) => a.status !== "admitted" && a.status !== "declined") ?? [];
  return (
    <AdminShell title="Overview" crumb="Administration — Society at a Glance">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Members on the Roll" value={members ? String(members.length) : "—"} sub="Live record" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Applications" value={apps ? String(apps.length) : "—"} sub={`${pending.length} awaiting decision`} icon={<FileCheck2 className="h-5 w-5" />} />
        <StatCard label="Support Tickets" value={tickets ? String(tickets.length) : "—"} sub="Across all members" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Signed In As" value={profile?.role === "grandmaster" ? "Grandmaster" : "Leadership"} sub={profile?.full_name ?? ""} icon={<Crown className="h-5 w-5" />} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Membership by Rank">
          {members === null ? <PageLoader /> : members.length === 0 ? <EmptyState title="The roll is empty" body="No members have been admitted yet." icon={<Users className="h-9 w-9" />} /> : (
            <ul className="space-y-4">
              {RANKS.map((r) => {
                const n = members.filter((m) => m.rank === r.id).length;
                return (
                  <li key={r.id} className="flex items-center gap-4">
                    <RankBadge rank={r.id} className="h-10 w-10" />
                    <div className="flex-1"><div className="flex justify-between text-[12.5px]"><span className="font-display tracking-[0.14em] text-sand">{r.name.toUpperCase()}</span><span className="text-faint">{n}</span></div></div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel title="Applications Awaiting Decision">
          {apps === null ? <PageLoader /> : pending.length === 0 ? <EmptyState title="No applications in queue" body="New candidate registrations will appear here." icon={<FileCheck2 className="h-9 w-9" />} /> : (
            <ul className="space-y-3">
              {pending.slice(0, 6).map((a) => (
                <li key={String(a.id)} className="flex items-center justify-between gap-4 border border-white/10 px-4 py-3.5">
                  <div className="min-w-0"><p className="truncate text-[13px] font-medium text-ivory">{String(a.candidate_name ?? "Candidate")}</p><p className="text-[11px] text-faint">{String(a.email ?? "")}</p></div>
                  <Pill tone="gold">{String(a.status).replace(/_/g, " ").toUpperCase()}</Pill>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AdminShell>
  );
}

export function AdminMembers() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [selected, setSelected] = useState<Row | null>(null);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const { push } = useToast();
  const { role: myRole } = useAuth();
  const canAssignRoles = myRole === "grandmaster";
  const load = async () => { if (!supabase) return; try { setRows(await run(supabase.from("profiles").select("id,full_name,membership_id,rank,role,status").order("full_name", { ascending: true }))); } catch { setRows([]); } };
  useEffect(() => { void load(); }, []);

  const promoteMember = async (r: Row) => {
    if (!supabase) return;
    const id = String(r.id);
    const confirmed = window.confirm(
      `Promote ${String(r.full_name || "this member")} to Grandmaster? This grants full administrative authority.`
    );
    if (!confirmed) return;
    setPromotingId(id);
    const { error } = await promoteMemberToGrandmaster(id);
    setPromotingId(null);
    if (error) {
      push({ kind: "error", title: "PROMOTION FAILED", body: error });
      return;
    }
    push({
      kind: "success",
      title: "PROMOTED TO GRANDMASTER",
      body: `${String(r.full_name || "The member")} has been promoted to Grandmaster.`,
    });
    await load();
  };
  return (
    <AdminShell title="Member Management" crumb="Administration — The Roll of Members">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-faint">Society rank shows position; security role controls permissions. Only a Grandmaster may change roles.</p>
        <Link to="/admin/applications" className="inline-flex items-center gap-2 border border-gold/50 px-5 py-2.5 font-display text-[11px] font-semibold tracking-[0.24em] text-goldbright transition hover:bg-gold/10"><FileCheck2 className="h-4 w-4" /> REVIEW APPLICATIONS</Link>
      </div>
      <Panel>
        {rows === null ? <PageLoader label="LOADING ROLL…" /> : rows.length === 0 ? <EmptyState title="No members yet" body="The roll fills as candidates are admitted by ballot." icon={<Users className="h-9 w-9" />} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[13px]">
              <thead><tr className="border-b border-gold/25">{["Name", "Membership ID", "Rank", "Role", "Standing", ""].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={String(r.id)} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-3.5 font-medium text-ivory">{String(r.full_name)}</td>
                    <td className="px-3 py-3.5 font-mono text-[12px]">{r.membership_id ? String(r.membership_id) : "—"}</td>
                    <td className="px-3 py-3.5"><span className="inline-flex items-center gap-2"><RankBadge rank={r.rank as "aspirant" | "squire" | "knight" | "grandmaster"} className="h-7 w-7" /><span className="text-sand">{String(r.rank)}</span></span></td>
                    <td className="px-3 py-3.5"><Pill tone={r.role === "grandmaster" ? "red" : r.role === "leadership" ? "blue" : "grey"}>{String(r.role).toUpperCase()}</Pill></td>
                    <td className="px-3 py-3.5"><Pill tone={r.status === "active" ? "green" : "gold"}>{String(r.status).replace(/_/g, " ").toUpperCase()}</Pill></td>
                    <td className="px-3 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-4">
                        {canAssignRoles && r.role !== "grandmaster" && (
                          <button
                            onClick={() => void promoteMember(r)}
                            disabled={promotingId === String(r.id)}
                            className="font-display text-[10px] font-bold tracking-[0.2em] text-red-300 transition hover:text-red-200 disabled:opacity-50"
                            title="Promote to Grandmaster"
                          >
                            {promotingId === String(r.id) ? "PROMOTING…" : "PROMOTE"}
                          </button>
                        )}
                        <button onClick={() => setSelected(r)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">VIEW</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <MemberModal row={selected} onClose={() => setSelected(null)} onSaved={load} push={push} />
    </AdminShell>
  );
}

function MemberModal({ row, onClose, onSaved, push }: { row: Row | null; onClose: () => void; onSaved: () => void; push: (t: { kind: "success" | "error" | "info" | "pending"; title: string; body?: string }) => void }) {
  const { role: myRole } = useAuth();
  const canAssignRoles = myRole === "grandmaster";
  const [role, setRole] = useState<string>("");
  const [rank, setRank] = useState<string>("");
  const [membershipId, setMembershipId] = useState<string>("");
  const [promoting, setPromoting] = useState(false);
  const [promoteError, setPromoteError] = useState<string | null>(null);
  useEffect(() => {
    if (row) {
      setRole(String(row.role));
      setRank(String(row.rank));
      setMembershipId(row.membership_id ? String(row.membership_id) : "");
      setPromoteError(null);
    }
  }, [row]);
  if (!row) return null;

  const promoteToGrandmaster = async () => {
    if (!supabase || !row) return;
    const confirmed = window.confirm(
      `Promote ${String(row.full_name || "this member")} to Grandmaster? This grants full administrative authority.`
    );
    if (!confirmed) return;
    setPromoting(true);
    setPromoteError(null);
    const { error } = await promoteMemberToGrandmaster(String(row.id));
    setPromoting(false);
    if (error) {
      const message = error || "The promotion could not be completed.";
      setPromoteError(message);
      push({ kind: "error", title: "PROMOTION FAILED", body: message });
      return;
    }
    push({
      kind: "success",
      title: "PROMOTED TO GRANDMASTER",
      body: `${String(row.full_name || "The member")} has been promoted to Grandmaster.`,
    });
    onClose();
    await onSaved();
  };

  const save = async () => {
    if (!supabase) return;
    // The database also enforces this: only a Grandmaster can change roles
    // or assign membership IDs. The unique constraint protects other members.
    const payload = canAssignRoles
      ? { role, rank, membership_id: membershipId.trim() || null }
      : { rank };
    const { error } = await supabase.from("profiles").update(payload).eq("id", row.id);
    if (error) {
      const friendly = /duplicate key|unique constraint/i.test(error.message)
        ? "That membership ID is already assigned to another member. Choose a unique ID."
        : error.message;
      push({ kind: "error", title: "NOT SAVED", body: friendly });
      return;
    }
    push({ kind: "success", title: "RECORD UPDATED", body: canAssignRoles ? "Role, rank and membership ID are saved. Changes are recorded in the audit trail." : "Rank updated. Membership IDs and roles are reserved to the Grandmaster." });
    onClose(); onSaved();
  };
  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="anim-fade absolute inset-0 bg-black/75" onClick={onClose} />
      <div className="anim-modal relative w-full max-w-lg border border-gold/35 bg-coal p-6">
        <h3 className="font-display text-[13px] font-semibold tracking-[0.24em] text-ivory">{String(row.full_name).toUpperCase()}</h3>
        <p className="mt-1 font-mono text-[12px] text-faint">{row.membership_id ? String(row.membership_id) : "No membership ID"}</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Role">
            <select value={role} onChange={(e) => setRole(e.target.value)} disabled={!canAssignRoles} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory disabled:opacity-50">
              {["member", "leadership", "grandmaster"].map((r) => <option key={r}>{r}</option>)}
            </select>
            {!canAssignRoles && <span className="mt-1.5 block text-[11.5px] text-faint">Only a Grandmaster may change roles.</span>}
          </Field>
          <Field label="Society Rank">
            <select value={rank} onChange={(e) => setRank(e.target.value)} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
              {RANKS.map((r) => <option key={r.id}>{r.id}</option>)}
            </select>
          </Field>
          <Field label="Membership ID">
            <Input value={membershipId} onChange={(e) => setMembershipId(e.target.value)} placeholder="e.g. GM-YYYY-###" disabled={!canAssignRoles} className="font-mono disabled:opacity-50" />
            {!canAssignRoles && <span className="mt-1.5 block text-[11.5px] text-faint">Only a Grandmaster may assign membership IDs.</span>}
          </Field>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-faint">Only a Grandmaster may grant Grandmaster. Leadership may manage ranks and records but cannot elevate to Grandmaster.</p>
        {promoteError && (
          <p className="mt-4 border border-red-400/40 bg-red-400/[0.07] px-4 py-3 text-[12.5px] leading-relaxed text-red-200" role="alert">{promoteError}</p>
        )}
        {canAssignRoles && String(row.role) !== "grandmaster" && (
          <button
            onClick={() => void promoteToGrandmaster()}
            disabled={promoting}
            className="mt-5 flex w-full items-center justify-center gap-2.5 border border-red-400/45 bg-red-400/[0.07] px-5 py-3 font-display text-[11px] font-bold tracking-[0.22em] text-red-200 transition hover:border-red-300 hover:bg-red-400/[0.14] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Crown className={`h-4 w-4 ${promoting ? "animate-pulse" : ""}`} />
            {promoting ? "PROMOTING…" : "PROMOTE TO GRANDMASTER"}
          </button>
        )}
        <div className="mt-6 flex gap-3"><GoldButton onClick={save} className="flex-1" disabled={promoting}>SAVE</GoldButton><button onClick={onClose} className="border border-white/15 px-6 font-display text-[11px] font-semibold tracking-[0.22em] text-muted">CLOSE</button></div>
      </div>
    </div>
  );
}

export function AdminApplications() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [selected, setSelected] = useState<Row | null>(null);
  const { push } = useToast();
  const load = async () => { if (!supabase) return; try { setRows(await run(supabase.from("membership_applications").select("*").order("created_at", { ascending: false }))); } catch { setRows([]); } };
  useEffect(() => { void load(); }, []);
  const decide = async (row: Row, status: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("membership_applications").update({ status }).eq("id", row.id);
    if (error) { push({ kind: "error", title: "NOT SAVED", body: error.message }); return; }
    push({ kind: "success", title: "APPLICATION UPDATED", body: `Status set to ${status.replace(/_/g, " ")}.` });
    setSelected(null); await load();
  };
  return (
    <AdminShell title="Membership Applications" crumb="Administration — Candidates & Ballots">
      <Panel>
        {rows === null ? <PageLoader label="LOADING APPLICATIONS…" /> : rows.length === 0 ? <EmptyState title="No applications" body="Candidate registrations will appear here for examination." icon={<FileCheck2 className="h-9 w-9" />} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[13px]">
              <thead><tr className="border-b border-gold/25">{["Candidate", "Email", "Proposer", "Status", ""].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={String(r.id)} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-3.5 font-medium text-ivory">{String(r.candidate_name)}</td>
                    <td className="px-3 py-3.5 text-muted">{String(r.email)}</td>
                    <td className="px-3 py-3.5 text-muted">{r.proposer_name ? String(r.proposer_name) : "—"}</td>
                    <td className="px-3 py-3.5"><Pill tone={r.status === "admitted" ? "green" : r.status === "declined" ? "red" : "gold"}>{String(r.status).replace(/_/g, " ").toUpperCase()}</Pill></td>
                    <td className="px-3 py-3.5 text-right"><button onClick={() => setSelected(r)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">REVIEW</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {selected && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <div className="anim-fade absolute inset-0 bg-black/75" onClick={() => setSelected(null)} />
          <div className="anim-modal relative w-full max-w-2xl border border-gold/35 bg-coal p-6">
            <h3 className="font-display text-[15px] font-semibold text-ivory">{String(selected.candidate_name)}</h3>
            <p className="mt-1 text-[12px] text-faint">{String(selected.email)} · {selected.phone ? String(selected.phone) : ""}</p>
            <div className="mt-5 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {[["Proposer", selected.proposer_name], ["Seconder", selected.seconder_name], ["Residence", selected.residence], ["Profession", selected.profession]].map(([k, v]) => (
                <div key={k} className="bg-panel px-4 py-3"><p className="font-display text-[9px] tracking-[0.26em] text-faint">{String(k).toUpperCase()}</p><p className="mt-1 text-[13px] text-sand">{v ? String(v) : "—"}</p></div>
              ))}
            </div>
            <p className="mt-4 border-l-2 border-gold/50 bg-gold/[0.04] px-4 py-3 text-[13px] leading-relaxed text-sand/90">{String(selected.statement)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <GoldButton onClick={() => void decide(selected, "awaiting_ballot")}>ADVANCE TO BALLOT</GoldButton>
              <button onClick={() => void decide(selected, "admitted")} className="border border-emerald-400/40 px-5 py-3 font-display text-[11px] font-semibold tracking-[0.22em] text-emerald-300">ADMIT</button>
              <button onClick={() => void decide(selected, "declined")} className="border border-red-400/40 px-5 py-3 font-display text-[11px] font-semibold tracking-[0.22em] text-red-300">DECLINE</button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

export function AdminRanks() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const { push } = useToast();
  const load = async () => { if (!supabase) return; try { setRows(await run(supabase.from("profiles").select("id,full_name,rank,role"))); } catch { setRows([]); } };
  useEffect(() => { void load(); }, []);
  const elevate = async (row: Row, toRank: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("promotions").insert({ member_id: row.id, to_rank: toRank, ceremony_date: new Date().toISOString().slice(0, 10) });
    if (!error) await supabase.from("profiles").update({ rank: toRank }).eq("id", row.id);
    push(error ? { kind: "error", title: "NOT RECORDED", body: error.message } : { kind: "success", title: "ELEVATION RECORDED", body: `${String(row.full_name)} elevated to ${toRank}.` });
    await load();
  };
  return (
    <AdminShell title="Rank Management" crumb="Administration — Ranks & Elevations">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {RANKS.map((r) => {
          const n = rows?.filter((m) => m.rank === r.id).length ?? 0;
          return <div key={r.id} className="border border-white/10 bg-panel p-6 text-center"><RankBadge rank={r.id} className="mx-auto h-24 w-24" /><p className="mt-4 font-display text-[10px] tracking-[0.36em] text-gold">RANK {r.numeral}</p><h3 className="mt-1.5 font-display text-lg font-bold tracking-[0.14em] text-ivory">{r.name.toUpperCase()}</h3><p className="mt-2 text-[12.5px] text-muted">{rows === null ? "…" : `${n} member${n === 1 ? "" : "s"}`}</p></div>;
        })}
      </div>
      <Panel title="Elevate a Member" className="mt-6">
        {rows === null ? <PageLoader /> : rows.length === 0 ? <EmptyState title="No members" body="Elevations are recorded against the roll." icon={<Crown className="h-9 w-9" />} /> : (
          <ul className="divide-y divide-white/6">
            {rows.map((r) => (
              <li key={String(r.id)} className="flex flex-wrap items-center gap-4 py-3.5">
                <span className="flex-1 text-[13.5px] font-medium text-ivory">{String(r.full_name)}</span>
                <Pill tone="gold">{String(r.rank).toUpperCase()}</Pill>
                <select defaultValue="" onChange={(e) => e.target.value && void elevate(r, e.target.value)} aria-label={`Elevate ${String(r.full_name)}`}
                  className="border border-white/12 bg-[#0d0b09] px-3 py-2 text-[12px] text-ivory">
                  <option value="" disabled>Elevate to…</option>
                  {RANKS.map((rk) => <option key={rk.id} value={rk.id}>{rk.name}</option>)}
                </select>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </AdminShell>
  );
}

export function AdminAttendance() {
  const { user, role } = useAuth();
  const { push } = useToast();
  const [meetings, setMeetings] = useState<MeetingRow[] | null>(null);
  const [members, setMembers] = useState<MemberRow[] | null>(null);
  const [all, setAll] = useState<AttendanceRow[] | null>(null);
  const [meetingId, setMeetingId] = useState<string>("");
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [savedMarks, setSavedMarks] = useState<Record<string, AttendanceStatus>>({});
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"mark" | "history" | "summary">("mark");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const schema = await verifyAttendanceSchema();
      if (!schema.ok) setError(`Schema check: ${schema.issues.join(" · ")}`);
      const [m, p, a] = await Promise.all([fetchMeetings(), fetchMembers(), fetchAllAttendance()]);
      setMeetings(m);
      setMembers(p);
      setAll(a);
      if (m.length && !meetingId) setMeetingId(String(m[m.length - 1].id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load attendance data.");
      setMeetings([]); setMembers([]); setAll([]);
    }
  };
  useEffect(() => { void load(); }, []); // eslint-disable-line

  // Preload existing marks for the selected meeting (no duplicates on re-save).
  useEffect(() => {
    if (!meetingId) { setMarks({}); setSavedMarks({}); return; }
    let on = true;
    fetchAttendanceForMeeting(Number(meetingId))
      .then((rows) => {
        if (!on) return;
        const map: Record<string, AttendanceStatus> = {};
        rows.forEach((r) => { map[r.member_id] = r.status; });
        setMarks(map);
        setSavedMarks(map);
      })
      .catch(() => { if (on) { setMarks({}); setSavedMarks({}); } });
    return () => { on = false; };
  }, [meetingId]);

  const current = meetings?.find((m) => String(m.id) === meetingId) ?? null;
  const filtered = (members ?? []).filter((m) =>
    (m.full_name + " " + RANK_LABEL[m.rank]).toLowerCase().includes(q.toLowerCase())
  );
  const allSummary = useMemo(() => summarise(all ?? []), [all]);
  const meetingSummary = useMemo(() => summarise(Object.values(marks).map((status) => ({ status }))), [marks]);
  const byMember = useMemo(() => {
    const map = new Map<string, AttendanceRow[]>();
    (all ?? []).forEach((r) => { const a = map.get(r.member_id) ?? []; a.push(r); map.set(r.member_id, a); });
    return map;
  }, [all]);

  const save = async () => {
    if (!supabase || !meetingId || !user) return;
    setSaving(true);
    try {
      await saveAttendance(Number(meetingId), marks, user.id);
      setSavedMarks(marks);
      push({ kind: "success", title: "ATTENDANCE SAVED", body: "Marks are filed against the composite attendance record." });
      await load();
    } catch (e) {
      push({ kind: "error", title: "NOT SAVED", body: e instanceof Error ? e.message : "Unknown error" });
    } finally {
      setSaving(false);
    }
  };
  const clearMark = async (memberId: string) => {
    if (!supabase || !meetingId) return;
    try {
      await deleteAttendance(Number(meetingId), memberId);
      const next = { ...marks }; delete next[memberId];
      setMarks(next); setSavedMarks(next);
      await load();
    } catch (e) {
      push({ kind: "error", title: "COULD NOT REMOVE", body: e instanceof Error ? e.message : "Unknown error" });
    }
  };

  const dirty = JSON.stringify(marks) !== JSON.stringify(savedMarks);

  return (
    <AdminShell title="Attendance Management" crumb="Administration — Attendance, Registers & Statistics">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-faint">Signed in as <span className="font-semibold text-goldbright">{role}</span>. Ranks below are society positions; permissions come from your role.</p>
        <div className="flex gap-1" role="tablist" aria-label="Attendance views">
          {([["mark", "Mark Attendance"], ["history", "History"], ["summary", "Member Summaries"]] as const).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
              className={`border px-4 py-2 font-display text-[10px] font-semibold tracking-[0.2em] transition ${tab === k ? "border-gold bg-gold text-[#171106]" : "border-white/12 text-muted hover:border-gold/50 hover:text-ivory"}`}>{label.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Meetings" value={meetings ? String(meetings.length) : "—"} sub="All scheduled meetings" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Members" value={members ? String(members.length) : "—"} sub="Registered profiles" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Attendance Rate" value={all ? `${allSummary.rate}%` : "—"} sub={`${allSummary.present} present of ${allSummary.total} marks`} icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Selected Meeting" value={current ? current.kind : "—"} sub={current ? (current.starts_at ? new Date(current.starts_at).toLocaleDateString() : "Date to be confirmed") : "No meeting selected"} icon={<Clock3 className="h-5 w-5" />} />
      </div>

      {error && <div role="alert" className="mt-4 border border-red-400/40 bg-red-400/[0.07] px-5 py-4 text-[13px] text-red-200">{error}</div>}

      {tab === "mark" && (
        <Panel title="Meeting Register" className="mt-6" action={
          <select value={meetingId} onChange={(e) => setMeetingId(e.target.value)} aria-label="Select meeting" className="max-w-[260px] border border-white/12 bg-[#0d0b09] px-3 py-2 text-[12.5px] text-ivory">
            <option value="">Select a meeting…</option>
            {meetings?.map((m) => <option key={m.id} value={String(m.id)}>{m.title} {m.starts_at ? `· ${new Date(m.starts_at).toLocaleDateString()}` : ""}</option>)}
          </select>
        }>
          {!current ? <EmptyState title="No meeting selected" body="Create a meeting in the Meetings section, then mark the register." icon={<CalendarCheck className="h-9 w-9" />} /> : (
            <>
              <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search members by name or rank…" aria-label="Search members"
                  className="w-full border border-white/12 bg-[#0d0b09] px-4 py-2.5 text-[13px] text-ivory placeholder:text-faint lg:max-w-xs" />
                <div className="flex flex-wrap gap-3 text-[11.5px] text-faint">
                  <span>Present: <b className="text-emerald-300">{meetingSummary.present}</b></span>
                  <span>Absent: <b className="text-red-300">{meetingSummary.absent}</b></span>
                  <span>Apologies: <b className="text-goldbright">{meetingSummary.apologies}</b></span>
                </div>
              </div>
              {members === null ? <PageLoader label="LOADING MEMBERS…" /> : members.length === 0 ? <EmptyState title="No members registered" body="Profiles appear here as members register." icon={<Users className="h-9 w-9" />} /> : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-[13px]">
                    <thead><tr className="border-b border-gold/25">{["Member", "Rank", "Mark"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
                    <tbody>
                      {filtered.map((m) => (
                        <tr key={m.id} className="border-b border-white/5 last:border-0">
                          <td className="px-3 py-3.5 font-medium text-ivory">{m.full_name || "—"}</td>
                          <td className="px-3 py-3.5"><Pill tone="gold">{RANK_LABEL[m.rank] ?? m.rank}</Pill></td>
                          <td className="px-3 py-3.5">
                            <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Attendance for ${m.full_name}`}>
                              {(["present", "absent", "apologies"] as const).map((st) => (
                                <button key={st} onClick={() => setMarks((p) => ({ ...p, [m.id]: st }))} aria-pressed={marks[m.id] === st}
                                  className={`border px-3 py-1.5 font-display text-[9px] font-bold tracking-[0.16em] transition ${marks[m.id] === st ? (st === "present" ? "border-emerald-400 bg-emerald-400/15 text-emerald-300" : st === "absent" ? "border-red-400 bg-red-400/15 text-red-300" : "border-gold bg-gold/15 text-goldbright") : "border-white/12 text-faint hover:border-gold/40 hover:text-sand"}`}>{st.toUpperCase()}</button>
                              ))}
                              {marks[m.id] && <button onClick={() => void clearMark(m.id)} className="px-2 font-display text-[9px] font-bold tracking-[0.16em] text-faint hover:text-red-300" title="Remove this member's mark">CLEAR</button>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gold/15 pt-5">
                <GoldButton onClick={() => void save()} loading={saving} disabled={!dirty || saving}>{saving ? "SAVING…" : "SAVE ATTENDANCE"}</GoldButton>
                <span className="text-[12px] text-faint">{dirty ? "Unsaved changes" : "All changes saved"}. Saving updates the existing composite record — never a duplicate.</span>
              </div>
            </>
          )}
        </Panel>
      )}

      {tab === "history" && (
        <Panel title="Attendance History — Meeting by Meeting" className="mt-6">
          {meetings === null ? <PageLoader /> : meetings.length === 0 ? <EmptyState title="No meetings" body="Meetings you schedule will appear here." icon={<CalendarCheck className="h-9 w-9" />} /> : (
            <ul className="divide-y divide-white/6">
              {meetings.map((m) => {
                const rows = (all ?? []).filter((a) => a.meeting_id === m.id);
                const sm = summarise(rows);
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-semibold text-ivory">{m.title}</p>
                      <p className="mt-0.5 text-[11.5px] text-faint">{m.kind} · {m.starts_at ? new Date(m.starts_at).toLocaleString() : "Date to be confirmed"} · {m.venue ?? "—"}</p>
                    </div>
                    <div className="flex gap-2">
                      <Pill tone="green">P {sm.present}</Pill>
                      <Pill tone="red">A {sm.absent}</Pill>
                      <Pill tone="gold">AP {sm.apologies}</Pill>
                    </div>
                    <button onClick={() => { setMeetingId(String(m.id)); setTab("mark"); }} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">OPEN REGISTER →</button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      {tab === "summary" && (
        <Panel title="Individual Member Attendance Summaries" className="mt-6">
          {members === null ? <PageLoader /> : members.length === 0 ? <EmptyState title="No members" body="Member summaries appear once attendance is recorded." icon={<Users className="h-9 w-9" />} /> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[13px]">
                <thead><tr className="border-b border-gold/25">{["Member", "Rank", "Present", "Absent", "Apologies", "Rate"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
                <tbody>
                  {members.map((m) => {
                    const sm = summarise(byMember.get(m.id) ?? []);
                    return (
                      <tr key={m.id} className="border-b border-white/5 last:border-0">
                        <td className="px-3 py-3.5 font-medium text-ivory">{m.full_name || "—"}</td>
                        <td className="px-3 py-3.5"><Pill tone="gold">{RANK_LABEL[m.rank] ?? m.rank}</Pill></td>
                        <td className="px-3 py-3.5 text-emerald-300">{sm.present}</td>
                        <td className="px-3 py-3.5 text-red-300">{sm.absent}</td>
                        <td className="px-3 py-3.5 text-goldbright">{sm.apologies}</td>
                        <td className="px-3 py-3.5"><div className="flex items-center gap-2"><div className="h-1.5 w-20 rounded-full bg-white/10"><div className="h-full rounded-full bg-gold" style={{ width: `${sm.rate}%` }} /></div><span className="text-muted">{sm.rate}%</span></div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </AdminShell>
  );
}

/* ================= MEETING MANAGEMENT ================= */
export function AdminMeetings() {
  const [rows, setRows] = useState<MeetingRow[] | null>(null);
  const [editing, setEditing] = useState<MeetingRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", kind: "Assembly", date: "", time: "", venue: "" });
  const { push } = useToast();

  const load = async () => {
    try {
      const schema = await verifyAttendanceSchema();
      if (!schema.ok) setError(`Schema check: ${schema.issues.join(" · ")}`);
      setRows(await fetchMeetings());
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load meetings."); setRows([]); }
  };
  useEffect(() => { void load(); }, []);

  const upcoming = (rows ?? []).filter((m) => !m.starts_at || new Date(m.starts_at).getTime() >= Date.now());
  const past = (rows ?? []).filter((m) => m.starts_at && new Date(m.starts_at).getTime() < Date.now());

  const openCreate = () => { setForm({ title: "", kind: "Assembly", date: "", time: "", venue: "" }); setEditing(null); setCreating(true); };
  const openEdit = (m: MeetingRow) => {
    const d = m.starts_at ? new Date(m.starts_at) : null;
    setForm({
      title: m.title, kind: m.kind, venue: m.venue ?? "",
      date: d ? d.toISOString().slice(0, 10) : "",
      time: d ? d.toTimeString().slice(0, 5) : "",
    });
    setEditing(m); setCreating(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const starts_at = form.date ? new Date(`${form.date}T${form.time || "19:00"}:00`).toISOString() : null;
      const payload = { title: form.title.trim(), kind: form.kind, starts_at, venue: form.venue.trim() || null };
      if (editing) await updateMeeting(editing.id, payload);
      else await createMeeting(payload);
      push({ kind: "success", title: editing ? "MEETING UPDATED" : "MEETING CREATED", body: editing ? "The meeting details have been updated." : "The meeting is now on the Society calendar." });
      setCreating(false); setEditing(null);
      await load();
    } catch (err) {
      push({ kind: "error", title: "NOT SAVED", body: err instanceof Error ? err.message : "Unknown error" });
    } finally { setSaving(false); }
  };

  const remove = async (m: MeetingRow) => {
    if (!window.confirm(`Delete “${m.title}”? Its attendance records will also be removed.`)) return;
    try { await deleteMeeting(m.id); push({ kind: "success", title: "MEETING REMOVED", body: "The meeting and its register have been deleted." }); await load(); }
    catch (e) { push({ kind: "error", title: "NOT REMOVED", body: e instanceof Error ? e.message : "Unknown error" }); }
  };

  const card = (m: MeetingRow) => (
    <article key={m.id} className="border border-white/10 bg-panel p-5 transition hover:border-gold/40 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-[15px] font-semibold text-ivory">{m.title}</p>
          <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-faint">
            <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{m.starts_at ? new Date(m.starts_at).toLocaleString() : "Date to be confirmed"}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{m.venue || "—"}</span>
          </p>
        </div>
        <Pill tone="gold">{m.kind.toUpperCase()}</Pill>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-gold/15 pt-4">
        <button onClick={() => openEdit(m)} className="inline-flex items-center gap-2 border border-white/12 px-3.5 py-2 font-display text-[10px] font-semibold tracking-[0.2em] text-muted transition hover:border-gold/50 hover:text-goldbright"><Pencil className="h-3.5 w-3.5" /> EDIT</button>
        <button onClick={() => void remove(m)} className="inline-flex items-center gap-2 border border-white/12 px-3.5 py-2 font-display text-[10px] font-semibold tracking-[0.2em] text-muted transition hover:border-red-400/50 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /> DELETE</button>
      </div>
    </article>
  );

  return (
    <AdminShell title="Meetings" crumb="Administration — Meetings & Calendar">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12.5px] text-faint">Create and manage the meetings that appear on members' dashboards and registers.</p>
        <GoldButton onClick={openCreate}><Plus className="h-4 w-4" /> CREATE MEETING</GoldButton>
      </div>
      {error && <div role="alert" className="mb-5 border border-red-400/40 bg-red-400/[0.07] px-5 py-4 text-[13px] text-red-200">{error}</div>}
      {rows === null ? <PageLoader label="LOADING MEETINGS…" /> : (
        <div className="space-y-8">
          <section>
            <h2 className="flex items-center gap-3 font-display text-[12px] font-semibold tracking-[0.28em] text-gold"><span className="h-px w-8 bg-gold/60" aria-hidden /> UPCOMING MEETINGS</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {upcoming.length ? upcoming.map(card) : <p className="border border-dashed border-gold/30 px-5 py-8 text-[13px] text-muted">No upcoming meetings. Create the next assembly.</p>}
            </div>
          </section>
          <section>
            <h2 className="flex items-center gap-3 font-display text-[12px] font-semibold tracking-[0.28em] text-faint"><span className="h-px w-8 bg-white/20" aria-hidden /> PAST MEETINGS</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {past.length ? past.map(card) : <p className="border border-dashed border-white/15 px-5 py-8 text-[13px] text-faint">No past meetings recorded.</p>}
            </div>
          </section>
        </div>
      )}
      <Modal open={creating} onClose={() => setCreating(false)} title={editing ? "Edit Meeting" : "Create Meeting"}>
        <form onSubmit={submit} className="space-y-5">
          <Field label="Title"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="General Assembly" /></Field>
          <Field label="Type">
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
              {["Assembly", "Dinner", "Council", "Formation", "Committee"].map((k) => <option key={k}>{k}</option>)}
            </select>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Date"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Time"><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
          </div>
          <Field label="Venue"><Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="The Great Hall" /></Field>
          <GoldButton type="submit" loading={saving} className="w-full" disabled={saving}>{saving ? "SAVING…" : editing ? "SAVE CHANGES" : "CREATE MEETING"}</GoldButton>
        </form>
      </Modal>
    </AdminShell>
  );
}

export function AdminPayments() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    if (!supabase) return;
    let on = true;
    supabase.from("invoices").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { if (on) setRows((data as Row[] | null) ?? []); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, []);
  return (
    <AdminShell title="Payment Records" crumb="Administration — Subscriptions & Levies">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Invoices" value={rows ? String(rows.length) : "—"} sub="Across all members" icon={<Banknote className="h-5 w-5" />} />
        <StatCard label="Collected" value={rows ? (rows.filter((r) => r.status === "paid").length) : "—"} sub="Settled invoices" icon={<Banknote className="h-5 w-5" />} />
        <StatCard label="Outstanding" value={rows ? String(rows.filter((r) => r.status !== "paid").length) : "—"} sub="Awaiting settlement" icon={<Banknote className="h-5 w-5" />} />
      </div>
      <Panel title="Ledger" className="mt-6">
        {rows === null ? <PageLoader /> : rows.length === 0 ? <EmptyState title="No invoices" body="Invoices appear here as subscriptions are raised." icon={<Banknote className="h-9 w-9" />} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-[13px]">
              <thead><tr className="border-b border-gold/25">{["Reference", "Description", "Amount", "Status"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={String(r.id)} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-3.5 font-mono text-[12px]">{String(r.id)}</td>
                    <td className="px-3 py-3.5 text-muted">{String(r.description)}</td>
                    <td className="px-3 py-3.5">{Number(r.amount).toFixed(2)}</td>
                    <td className="px-3 py-3.5"><Pill tone={r.status === "paid" ? "green" : "gold"}>{String(r.status).toUpperCase()}</Pill></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </AdminShell>
  );
}
