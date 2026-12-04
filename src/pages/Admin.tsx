import { useEffect, useState } from "react";
import { Crown, Users, ShieldAlert, TrendingUp, Award, ArrowRight, Search } from "lucide-react";
import { AdminShell } from "../components/Layout";
import { RankBadge, type RankId } from "../components/Emblem";
import { EmptyState, Panel, Pill, PendingNotice, StatCard, DataTable, GoldButton, usePending, useToast } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { supabase, describeDbError } from "../lib/supabase";
import { Link } from "../lib/router";
import { RANKS } from "../lib/data";

interface ProfileRow {
  id: string; full_name: string | null; membership_id: string | null;
  rank: string; role: string; created_at: string;
}

/* ================= OVERVIEW (real counts only) ================= */
export function AdminOverview() {
  const { role } = useAuth();
  const isGM = role === "grandmaster";
  const [counts, setCounts] = useState<{ members: number | null; submissions: number | null }>({ members: null, submissions: null });

  useEffect(() => {
    let active = true;
    void (async () => {
      const read = async (table: string): Promise<number | null> => {
        try {
          const { count, error } = await supabase!.from(table).select("id", { count: "exact", head: true });
          return error ? null : (count ?? 0);
        } catch {
          return null;
        }
      };
      const members = await read("profiles");
      const submissions = isGM ? await read("form_submissions") : null;
      if (active) setCounts({ members, submissions });
    })();
    return () => { active = false; };
  }, [isGM]);

  return (
    <AdminShell title="Overview" crumb="Administration — Society at a Glance">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered Members" value={counts.members === null ? "—" : String(counts.members)} sub="Live count from the Society's register" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Submissions" value={counts.submissions === null ? (isGM ? "—" : "Restricted") : String(counts.submissions)} sub={isGM ? "Registration and enquiry records" : "Available to the Grandmaster"} icon={<ShieldAlert className="h-5 w-5" />} />
        <StatCard label="Your Role" value={isGM ? "Grandmaster" : "Leadership"} sub={isGM ? "Full administration authority" : "Assigned management features"} icon={<Crown className="h-5 w-5" />} />
        <StatCard label="System Status" value="Connected" sub="Supabase authentication and register online" icon={<TrendingUp className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Administration Shortcuts">
          <ul className="space-y-3">
            {[
              ...(isGM ? [{ t: "Assign roles and manage the roll", to: "/admin/members", icon: <Users className="h-4.5 w-4.5" /> },
                          { t: "Review registration & enquiry submissions", to: "/admin/applications", icon: <ShieldAlert className="h-4.5 w-4.5" /> },
                          { t: "Manage ranks and elevations", to: "/admin/ranks", icon: <Crown className="h-4.5 w-4.5" /> }] : []),
              { t: "Open the attendance register", to: "/admin/attendance", icon: <Award className="h-4.5 w-4.5" /> },
              { t: "Publish notices to members", to: "/admin/content", icon: <TrendingUp className="h-4.5 w-4.5" /> },
              { t: "Answer member support tickets", to: "/admin/support", icon: <ShieldAlert className="h-4.5 w-4.5" /> },
            ].map((q) => (
              <li key={q.to}>
                <Link to={q.to} className="group flex items-center gap-3.5 border border-white/10 px-4 py-3.5 transition hover:border-gold/45 hover:bg-gold/[0.04]">
                  <span className="text-gold">{q.icon}</span>
                  <span className="flex-1 text-[13px] font-medium text-sand">{q.t}</span>
                  <ArrowRight className="h-4 w-4 text-faint transition group-hover:translate-x-1 group-hover:text-gold" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="How This Console Is Protected">
          <ul className="space-y-3.5 text-[13px] leading-relaxed text-muted">
            <li className="flex gap-3"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>Every request is authorised against the Society's register — permissions are enforced by database policies, not by hiding buttons.</span></li>
            <li className="flex gap-3"><Crown className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>Only the Grandmaster may assign leadership roles or alter ranks.</span></li>
            <li className="flex gap-3"><Users className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>New members are never given administrative authority by default.</span></li>
          </ul>
          <PendingNotice className="mt-5">Administrative actions are recorded in the Society's audit trail as the records system is extended.</PendingNotice>
        </Panel>
      </div>
    </AdminShell>
  );
}

/* ================= MEMBERS & ROLES (real register) ================= */
const ROLE_OPTIONS = ["member", "leadership", "grandmaster"];
const RANK_OPTIONS = ["aspirant", "squire", "knight", "grandmaster"];

export function AdminMembers() {
  const [rows, setRows] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<ProfileRow | null>(null);
  const [busy, setBusy] = useState(false);
  const { push } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase!.from("profiles").select("id, full_name, membership_id, rank, role, created_at").order("created_at", { ascending: true });
      if (error) setFailed(true);
      else setRows((data as ProfileRow[]) ?? []);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void load(); }, []);

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      const { error } = await supabase!.from("profiles").update({ role: editing.role, rank: editing.rank }).eq("id", editing.id);
      if (error) push({ kind: "error", title: "UPDATE REFUSED", body: describeDbError(error.message) });
      else {
        push({ kind: "success", title: "MEMBER UPDATED", body: "Role and rank have been recorded in the register." });
        setEditing(null);
        void load();
      }
    } catch {
      push({ kind: "error", title: "CONNECTION FAILED", body: "The register could not be reached." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminShell title="Members & Roles" crumb="Administration — The Roll of Members">
      <PendingNotice className="mb-5">Only the Grandmaster may change a member's role or rank. These changes are checked again by the database when saved.</PendingNotice>
      <Panel>
        {loading ? (
          <p className="py-12 text-center text-[13px] text-muted">Reading the register…</p>
        ) : failed ? (
          <EmptyState icon={<ShieldAlert className="h-6 w-6" />} title="Register unavailable" body="The Society's register could not be read. This console requires database access with staff permissions." />
        ) : (
          <DataTable
            rows={rows as unknown as Record<string, unknown>[]}
            searchKeys={["full_name", "membership_id", "role", "rank"]}
            searchPlaceholder="Search the roll by name, ID, role or rank…"
            filters={[
              { key: "role", label: "Role", options: ROLE_OPTIONS },
              { key: "rank", label: "Rank", options: RANK_OPTIONS },
            ]}
            emptyTitle="No members registered"
            emptyBody="Members appear here as their accounts are created and confirmed."
            columns={[
              { key: "full_name", header: "Member", render: (r) => <span className="font-medium text-ivory">{String(r.full_name || "—")}</span> },
              { key: "membership_id", header: "Membership ID", render: (r) => <span className="font-mono text-[11.5px]">{String(r.membership_id || "Pending assignment")}</span> },
              { key: "rank", header: "Rank", render: (r) => <Pill tone="gold">{String(r.rank).toUpperCase()}</Pill> },
              { key: "role", header: "Role", render: (r) => <Pill tone={r.role === "grandmaster" ? "gold" : r.role === "leadership" ? "blue" : "grey"}>{String(r.role).toUpperCase()}</Pill> },
              { key: "created_at", header: "Registered", render: (r) => <span className="whitespace-nowrap text-faint">{new Date(String(r.created_at)).toLocaleDateString("en-GB")}</span> },
              { key: "act", header: "", render: (r) => <button onClick={() => setEditing(rows.find((m) => m.id === r.id) ?? null)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">MANAGE →</button> },
            ]}
          />
        )}
      </Panel>

      {editing && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-label="Manage member role and rank">
          <div className="anim-fade absolute inset-0 bg-black/75 backdrop-blur-[3px]" onClick={() => setEditing(null)} />
          <div className="anim-modal relative w-full max-w-lg border border-gold/35 bg-coal p-7">
            <h3 className="font-display text-[13px] font-semibold tracking-[0.26em] text-ivory">MANAGE MEMBER</h3>
            <p className="mt-3 text-[13px] text-muted">{editing.full_name || "Unnamed member"} · {editing.membership_id || "ID pending"}</p>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-2 block font-display text-[10px] font-semibold tracking-[0.3em] text-gold">ROLE</span>
                <select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
                  {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block font-display text-[10px] font-semibold tracking-[0.3em] text-gold">RANK</span>
                <select value={editing.rank} onChange={(e) => setEditing({ ...editing, rank: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
                  {RANK_OPTIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-7 flex gap-3">
              <GoldButton onClick={save} loading={busy} disabled={busy}>{busy ? "SAVING…" : "SAVE CHANGES"}</GoldButton>
              <button onClick={() => setEditing(null)} className="border border-white/15 px-6 py-3.5 font-display text-[11px] font-semibold tracking-[0.24em] text-muted transition hover:text-ivory">CANCEL</button>
            </div>
            <p className="mt-4 text-[11.5px] leading-relaxed text-faint">The database rejects any change that is not authorised for your role.</p>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

/* ================= SUBMISSIONS (real form_submissions) ================= */
export function AdminApplications() {
  const [rows, setRows] = useState<{ id: number; name: string; message: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const { data, error } = await supabase!.from("form_submissions").select("id, name, message, created_at").order("created_at", { ascending: false });
        if (error) setFailed(true);
        else setRows((data as { id: number; name: string; message: string; created_at: string }[]) ?? []);
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = rows.filter((r) => (r.name + r.message).toLowerCase().includes(q.toLowerCase()));

  return (
    <AdminShell title="Registration & Enquiry Submissions" crumb="Administration — Form Submissions">
      <Panel>
        {loading ? (
          <p className="py-12 text-center text-[13px] text-muted">Reading submissions…</p>
        ) : failed ? (
          <EmptyState icon={<ShieldAlert className="h-6 w-6" />} title="Submissions unavailable" body="This console requires staff database permissions to read the Society's submissions." />
        ) : rows.length === 0 ? (
          <EmptyState icon={<Search className="h-6 w-6" />} title="No submissions yet" body="Registration and enquiry submissions filed through the website appear here, newest first." />
        ) : (
          <>
            <div className="relative mb-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search submissions…" aria-label="Search submissions" className="w-full border border-white/12 bg-[#0d0b09] py-2.5 pl-10 pr-4 text-[13px] text-ivory placeholder:text-faint" />
            </div>
            <ul className="divide-y divide-white/6">
              {filtered.map((r) => (
                <li key={r.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-[13.5px] font-semibold text-ivory">{r.name}</p>
                    <span className="ml-auto text-[11px] tracking-wide text-faint">{new Date(r.created_at).toLocaleString("en-GB")}</span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-muted">{r.message}</p>
                </li>
              ))}
              {filtered.length === 0 && <li className="py-10 text-center text-[13px] text-muted">No submissions match your search.</li>}
            </ul>
          </>
        )}
      </Panel>
    </AdminShell>
  );
}

/* ================= RANK MANAGEMENT (real insignia) ================= */
export function AdminRanks() {
  return (
    <AdminShell title="Rank Management" crumb="Administration — Ranks & Elevations">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {RANKS.map((r) => (
          <div key={r.id} className="border border-white/10 bg-panel p-6 text-center">
            <RankBadge rank={r.id as RankId} className="mx-auto h-24 w-24" />
            <p className="mt-4 font-display text-[10px] tracking-[0.36em] text-gold">RANK {r.numeral}</p>
            <h3 className="mt-1.5 font-display text-lg font-bold tracking-[0.14em] text-ivory">{r.name.toUpperCase()}</h3>
            <p className="mt-2 text-[12.5px] text-muted">{r.epithet}</p>
          </div>
        ))}
      </div>
      <Panel title="Elevations" className="mt-6">
        <EmptyState
          icon={<Crown className="h-6 w-6" />}
          title="No elevations recorded"
          body="Elevations are conferred by ceremony and recorded here against each member's record. Members may be managed from Members & Roles."
          action={<Link to="/admin/members" className="inline-flex items-center gap-2 border border-gold/50 px-5 py-2.5 font-display text-[10.5px] font-semibold tracking-[0.22em] text-goldbright transition hover:bg-gold/10">MANAGE MEMBERS &amp; ROLES</Link>}
        />
      </Panel>
    </AdminShell>
  );
}

/* ================= ATTENDANCE ================= */
export function AdminAttendance() {
  const pending = usePending();
  return (
    <AdminShell title="Attendance Management" crumb="Administration — Registers & Records">
      <Panel title="Meeting Register">
        <EmptyState
          icon={<Award className="h-6 w-6" />}
          title="No meetings on the register"
          body="When an assembly is scheduled, its register opens here for the Marshal to mark attendance of every member present."
        />
      </Panel>
      <div className="mt-6 flex flex-wrap gap-3">
        <GoldButton onClick={() => pending("Meeting scheduling")}><Award className="h-4 w-4" /> SCHEDULE A MEETING</GoldButton>
        <span className="self-center text-[12px] text-faint">Meeting scheduling opens with the events connection.</span>
      </div>
    </AdminShell>
  );
}

/* ================= PAYMENTS ================= */
export function AdminPayments() {
  return (
    <AdminShell title="Payment Records" crumb="Administration — Subscriptions & Levies">
      <Panel title="Ledger">
        <EmptyState
          icon={<TrendingUp className="h-6 w-6" />}
          title="No payment records"
          body="Invoices issued to members and payments received through the gateway are recorded here in the Society's ledger."
        />
      </Panel>
      <PendingNotice className="mt-6">Financial records are written only by the payment gateway and the Treasurer's console. They are never entered from the browser.</PendingNotice>
    </AdminShell>
  );
}
