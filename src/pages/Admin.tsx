import { useState, type FormEvent } from "react";
import {
  ArrowRight, Award, Banknote, CalendarCheck, CheckCircle2, Crown, Eye, FileCheck2,
  Plus, ShieldAlert, TrendingUp, UserPlus, Users, XCircle,
} from "lucide-react";
import { AdminShell } from "../components/Layout";
import { RankBadge, type RankId } from "../components/Emblem";
import {
  Panel, Pill, ProgressBar, SampleTag, StatCard, DataTable, Modal, PendingNotice, GoldButton,
  OutlineButton, Field, Input, Textarea, usePending,
} from "../lib/ui";
import { Link } from "../lib/router";
import { RANKS } from "../lib/data";

/* ---------- Sample administration data (interface demonstration only) ---------- */
const SAMPLE_MEMBERS = [
  { id: "VLM-SAMPLE-001", name: "Member A (Sample)", rank: "Grandmaster", status: "Active", attendance: "96%", joined: "—" },
  { id: "VLM-SAMPLE-002", name: "Member B (Sample)", rank: "Knight", status: "Active", attendance: "88%", joined: "—" },
  { id: "VLM-SAMPLE-003", name: "Member C (Sample)", rank: "Knight", status: "Active", attendance: "82%", joined: "—" },
  { id: "VLM-SAMPLE-004", name: "Member D (Sample)", rank: "Squire", status: "Active", attendance: "91%", joined: "—" },
  { id: "VLM-SAMPLE-005", name: "Member E (Sample)", rank: "Squire", status: "Leave of Absence", attendance: "—", joined: "—" },
  { id: "VLM-SAMPLE-006", name: "Member F (Sample)", rank: "Aspirant", status: "Under Review", attendance: "74%", joined: "—" },
  { id: "VLM-SAMPLE-007", name: "Member G (Sample)", rank: "Aspirant", status: "Active", attendance: "100%", joined: "—" },
  { id: "VLM-SAMPLE-008", name: "Member H (Sample)", rank: "Knight", status: "Suspended", attendance: "63%", joined: "—" },
];

const SAMPLE_APPLICATIONS = [
  { id: "APP-SAMPLE-001", candidate: "Candidate A (Sample)", proposer: "Knight (Sample)", seconder: "Squire (Sample)", submitted: "—", status: "Awaiting Ballot" },
  { id: "APP-SAMPLE-002", candidate: "Candidate B (Sample)", proposer: "Grandmaster (Sample)", seconder: "Knight (Sample)", submitted: "—", status: "Under Examination" },
  { id: "APP-SAMPLE-003", candidate: "Candidate C (Sample)", proposer: "Knight (Sample)", seconder: "Knight (Sample)", submitted: "—", status: "Further Enquiries" },
];

const ACTIVITY = [
  { text: "Application APP-SAMPLE-001 advanced to ballot (sample event)", time: "Sample timestamp", kind: "Application" },
  { text: "Announcement draft created: “General Assembly” (sample event)", time: "Sample timestamp", kind: "Content" },
  { text: "Attendance register closed for the last Assembly (sample event)", time: "Sample timestamp", kind: "Attendance" },
  { text: "Ballot “Ceremonial calendar” opened to members (sample event)", time: "Sample timestamp", kind: "Voting" },
  { text: "Support ticket SUP-SAMPLE-001 replied to (sample event)", time: "Sample timestamp", kind: "Support" },
];

/* ================= OVERVIEW ================= */
export function AdminOverview() {
  const months = [["Sep", 78], ["Oct", 84], ["Nov", 81], ["Dec", 88], ["Jan", 86], ["Feb", 90]];
  return (
    <AdminShell title="Overview" crumb="Administration — Society at a Glance">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Members" value="000" sub="Sample figure — live roll connects with the backend" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Pending Applications" value="3" sub="Sample queue awaiting examination & ballot" icon={<FileCheck2 className="h-5 w-5" />} />
        <StatCard label="Average Attendance" value="86%" sub="Sample — current year to date" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Subscriptions Collected" value="£0.00" sub="Sample — gateway not yet connected" icon={<Banknote className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Assembly Attendance — Sample Trend" action={<SampleTag>Sample Data</SampleTag>}>
          <div className="flex h-44 items-end gap-3 sm:gap-5" role="img" aria-label="Bar chart of sample attendance by month">
            {months.map(([m, v]) => (
              <div key={m} className="flex flex-1 flex-col items-center gap-2.5">
                <span className="text-[11px] font-semibold text-goldbright">{v}%</span>
                <div className="flex h-32 w-full items-end bg-white/[0.03]">
                  <div className="anim-bar w-full bg-gradient-to-t from-golddeep via-gold to-goldbright" style={{ height: `${v}%` }} />
                </div>
                <span className="font-display text-[9.5px] tracking-[0.24em] text-faint">{String(m).toUpperCase()}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-gold/15 pt-3.5 text-[12px] text-faint">Illustrative chart. Live attendance analytics will be computed from the register once connected.</p>
        </Panel>

        <Panel title="Requires Attention" action={<Pill tone="red">SAMPLE QUEUE</Pill>}>
          <ul className="space-y-3">
            {[
              { t: "3 applications awaiting review", to: "/admin/applications", icon: <FileCheck2 className="h-4.5 w-4.5" /> },
              { t: "2 support tickets open", to: "/admin/support", icon: <ShieldAlert className="h-4.5 w-4.5" /> },
              { t: "1 ballot closing soon (sample)", to: "/admin/voting", icon: <TrendingUp className="h-4.5 w-4.5" /> },
              { t: "Hall of Honour entries unpublished", to: "/admin/content", icon: <Award className="h-4.5 w-4.5" /> },
            ].map((q) => (
              <li key={q.t}>
                <Link to={q.to} className="group flex items-center gap-3.5 border border-white/10 px-4 py-3.5 transition hover:border-gold/45 hover:bg-gold/[0.04]">
                  <span className="text-gold">{q.icon}</span>
                  <span className="flex-1 text-[13px] font-medium text-sand">{q.t}</span>
                  <ArrowRight className="h-4 w-4 text-faint transition group-hover:translate-x-1 group-hover:text-gold" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Recent Activity — Sample Log" action={<Link to="/admin/logs" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">FULL LOG →</Link>}>
          <ul className="divide-y divide-white/6">
            {ACTIVITY.map((a, i) => (
              <li key={i} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-gold/70" aria-hidden />
                <div><p className="text-[13px] leading-relaxed text-sand">{a.text}</p><p className="mt-0.5 text-[11px] text-faint">{a.kind} · {a.time}</p></div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Membership by Rank — Sample" action={<SampleTag>Sample</SampleTag>}>
          <ul className="space-y-4">
            {[["Grandmaster", 4, "gold"], ["Knight", 38, "gold"], ["Squire", 45, "gold"], ["Aspirant", 21, "gold"]].map(([r, n]) => (
              <li key={String(r)}>
                <div className="flex justify-between text-[12.5px]"><span className="font-display tracking-[0.14em] text-sand">{String(r).toUpperCase()}</span><span className="text-faint">{n} (sample)</span></div>
                <div className="mt-1.5"><ProgressBar value={Math.min(100, Number(n))} /></div>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-gold/15 pt-4 text-[12px] leading-relaxed text-faint">Counts are illustrative. The live roll is maintained by the Registrar in <Link to="/admin/members" className="text-goldbright underline underline-offset-2">Members</Link>.</p>
        </Panel>
      </div>

      <PendingNotice className="mt-6" title="Demonstration console">
        Every figure in this console is a labelled sample. No real member, applicant or financial data is held by this frontend, and no administrative action taken here is saved.
      </PendingNotice>
    </AdminShell>
  );
}

/* ================= MEMBERS ================= */
export function AdminMembers() {
  const [selected, setSelected] = useState<(typeof SAMPLE_MEMBERS)[0] | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const pending = usePending();
  return (
    <AdminShell title="Member Management" crumb="Administration — The Roll of Members">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><SampleTag>Sample Roll</SampleTag><span className="text-[12px] text-faint">{SAMPLE_MEMBERS.length} sample records shown</span></div>
        <GoldButton onClick={() => setAddOpen(true)}><UserPlus className="h-4 w-4" /> ADMIT MEMBER</GoldButton>
      </div>
      <Panel>
        <DataTable
          rows={SAMPLE_MEMBERS as unknown as Record<string, unknown>[]}
          searchKeys={["name", "id", "rank", "status"]}
          searchPlaceholder="Search the roll by name, ID or rank…"
          filters={[
            { key: "rank", label: "Rank", options: ["Aspirant", "Squire", "Knight", "Grandmaster"] },
            { key: "status", label: "Status", options: ["Active", "Under Review", "Leave of Absence", "Suspended"] },
          ]}
          columns={[
            { key: "id", header: "Membership ID", render: (r) => <span className="font-mono text-[11.5px]">{String(r.id)}</span> },
            { key: "name", header: "Member", render: (r) => <span className="font-medium text-ivory">{String(r.name)}</span> },
            { key: "rank", header: "Rank", render: (r) => <Pill tone="gold">{String(r.rank).toUpperCase()}</Pill> },
            { key: "attendance", header: "Attendance" },
            { key: "status", header: "Status", render: (r) => <Pill tone={r.status === "Active" ? "green" : r.status === "Suspended" ? "red" : "gold"}>{String(r.status).toUpperCase()}</Pill> },
            { key: "view", header: "", render: (r) => <button onClick={() => setSelected(SAMPLE_MEMBERS.find((m) => m.id === r.id) ?? null)} className="inline-flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright"><Eye className="h-3.5 w-3.5" /> VIEW</button> },
          ]}
        />
      </Panel>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title="Member Record — Sample" wide>
        {selected && (
          <div>
            <div className="flex flex-wrap items-center gap-5">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/[0.07] font-display text-base font-bold text-goldbright" aria-hidden>{selected.name.slice(7, 8)}</span>
              <div>
                <h4 className="font-display text-lg font-semibold text-ivory">{selected.name}</h4>
                <p className="mt-1 font-mono text-[12px] text-faint">{selected.id}</p>
              </div>
              <div className="ml-auto flex gap-2"><Pill tone="gold">{selected.rank.toUpperCase()}</Pill><Pill tone={selected.status === "Active" ? "green" : "gold"}>{selected.status.toUpperCase()}</Pill></div>
            </div>
            <dl className="mt-6 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {[["Attendance (sample)", selected.attendance], ["Member Since", "— (sample)"], ["Proposer", "— (sample)"], ["Standing", selected.status], ["Email", "member@example.velmont (sample)"], ["Last Assembly", "— (sample)"]].map(([k, v]) => (
                <div key={k} className="bg-panel px-4 py-3.5"><dt className="font-display text-[9px] font-semibold tracking-[0.26em] text-faint">{k.toUpperCase()}</dt><dd className="mt-1 text-[13px] text-sand">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <OutlineButton onClick={() => pending("Rank elevation workflow")}><Crown className="h-4 w-4" /> RECORD ELEVATION</OutlineButton>
              <OutlineButton onClick={() => pending("Membership status change")}><ShieldAlert className="h-4 w-4" /> CHANGE STATUS</OutlineButton>
              <OutlineButton onClick={() => pending("Member correspondence")}><FileCheck2 className="h-4 w-4" /> SEND NOTICE</OutlineButton>
            </div>
            <PendingNotice className="mt-6">This record is a sample. In production, member records are served from Supabase PostgreSQL with server-side authorisation and a full audit trail.</PendingNotice>
          </div>
        )}
      </Modal>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Admit a Member — Sample Form">
        <form onSubmit={(e) => { e.preventDefault(); setAddOpen(false); pending("Member admission"); }} className="space-y-5">
          <Field label="Full Name"><Input required placeholder="Candidate's full legal name" /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Admitted As">
              <select className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory"><option>Aspirant</option></select>
            </Field>
            <Field label="Date of Admission"><Input type="date" /></Field>
          </div>
          <Field label="Proposer (Knight or Grandmaster)"><Input required placeholder="Full name of proposer" /></Field>
          <GoldButton type="submit" className="w-full">RECORD ADMISSION</GoldButton>
          <p className="text-center text-[11.5px] text-faint">Demonstration form — admissions are recorded only in the live register.</p>
        </form>
      </Modal>
    </AdminShell>
  );
}

/* ================= APPLICATIONS ================= */
export function AdminApplications() {
  const [selected, setSelected] = useState<(typeof SAMPLE_APPLICATIONS)[0] | null>(null);
  const pending = usePending();
  return (
    <AdminShell title="Membership Applications" crumb="Administration — Candidates & Ballots">
      <div className="mb-5 flex items-center gap-3"><SampleTag>Sample Applications</SampleTag><span className="text-[12px] text-faint">No genuine candidate data is held in this interface.</span></div>
      <Panel>
        <DataTable
          rows={SAMPLE_APPLICATIONS as unknown as Record<string, unknown>[]}
          searchKeys={["candidate", "id", "proposer", "status"]}
          searchPlaceholder="Search applications…"
          filters={[{ key: "status", label: "Status", options: ["Under Examination", "Further Enquiries", "Awaiting Ballot"] }]}
          emptyTitle="No applications in queue" emptyBody="New candidate declarations will appear here for examination once the application system is connected."
          columns={[
            { key: "id", header: "Reference", render: (r) => <span className="font-mono text-[11.5px]">{String(r.id)}</span> },
            { key: "candidate", header: "Candidate", render: (r) => <span className="font-medium text-ivory">{String(r.candidate)}</span> },
            { key: "proposer", header: "Proposer" },
            { key: "seconder", header: "Seconder" },
            { key: "status", header: "Stage", render: (r) => <Pill tone={r.status === "Awaiting Ballot" ? "green" : "gold"}>{String(r.status).toUpperCase()}</Pill> },
            { key: "view", header: "", render: (r) => <button onClick={() => setSelected(SAMPLE_APPLICATIONS.find((a) => a.id === r.id) ?? null)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">REVIEW →</button> },
          ]}
        />
      </Panel>

      <Modal open={selected !== null} onClose={() => setSelected(null)} title="Application Review — Sample" wide>
        {selected && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h4 className="font-display text-lg font-semibold text-ivory">{selected.candidate}</h4><p className="mt-1 font-mono text-[12px] text-faint">{selected.id} · Submitted {selected.submitted}</p></div>
              <Pill tone="gold">{selected.status.toUpperCase()}</Pill>
            </div>
            <div className="mt-6 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {[["Proposer", selected.proposer], ["Seconder", selected.seconder], ["Statement of Intent", "Sample statement — the candidate's declaration will be readable here upon integration."], ["Examination Notes", "Sample — examiner remarks, references and ballot result are recorded against the application."]].map(([k, v]) => (
                <div key={k} className="bg-panel px-4 py-3.5"><dt className="font-display text-[9px] font-semibold tracking-[0.26em] text-faint">{k.toUpperCase()}</dt><dd className="mt-1 text-[13px] leading-relaxed text-sand">{v}</dd></div>
              ))}
            </div>
            <Field label="Examiner's Note (Sample)"><Textarea placeholder="Record the examination outcome…" className="mt-2" /></Field>
            <div className="mt-6 flex flex-wrap gap-3">
              <GoldButton onClick={() => { setSelected(null); pending("Application approval & ballot scheduling"); }}><CheckCircle2 className="h-4 w-4" /> ADVANCE TO BALLOT</GoldButton>
              <OutlineButton onClick={() => { setSelected(null); pending("Further enquiries request"); }}>REQUEST ENQUIRIES</OutlineButton>
              <button onClick={() => { setSelected(null); pending("Application decline"); }} className="inline-flex items-center gap-2 border border-red-400/40 px-5 py-3 font-display text-[11px] font-semibold tracking-[0.24em] text-red-300 transition hover:bg-red-400/10"><XCircle className="h-4 w-4" /> DECLINE</button>
            </div>
            <PendingNotice className="mt-6">Decisions are demonstrations only. Live applications are decided by ballot under the Constitution; this interface saves nothing.</PendingNotice>
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}

/* ================= RANKS ADMIN ================= */
export function AdminRanks() {
  const [open, setOpen] = useState(false);
  const pending = usePending();
  const counts: Record<string, string> = { aspirant: "21 (sample)", squire: "45 (sample)", knight: "38 (sample)", grandmaster: "4 (sample)" };
  return (
    <AdminShell title="Rank Management" crumb="Administration — Ranks & Elevations">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SampleTag>Sample Counts</SampleTag>
        <GoldButton onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> RECORD ELEVATION</GoldButton>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {RANKS.map((r) => (
          <div key={r.id} className="border border-white/10 bg-panel p-6 text-center">
            <RankBadge rank={r.id as RankId} className="mx-auto h-24 w-24" />
            <p className="mt-4 font-display text-[10px] tracking-[0.36em] text-gold">RANK {r.numeral}</p>
            <h3 className="mt-1.5 font-display text-lg font-bold tracking-[0.14em] text-ivory">{r.name.toUpperCase()}</h3>
            <p className="mt-2 text-[12.5px] text-muted">{counts[r.id]} members</p>
          </div>
        ))}
      </div>
      <Panel title="Elevation History — Sample" className="mt-6">
        <DataTable
          rows={[
            { member: "Member D (Sample)", from: "Aspirant", to: "Squire", date: "—", conferredBy: "Grand Council (sample)" },
            { member: "Member B (Sample)", from: "Squire", to: "Knight", date: "—", conferredBy: "Grand Council (sample)" },
            { member: "Member G (Sample)", from: "—", to: "Aspirant (admitted)", date: "—", conferredBy: "Registrar (sample)" },
          ] as unknown as Record<string, unknown>[]}
          searchKeys={["member", "to"]}
          searchPlaceholder="Search elevations…"
          columns={[
            { key: "member", header: "Member", render: (r) => <span className="font-medium text-ivory">{String(r.member)}</span> },
            { key: "from", header: "From" },
            { key: "to", header: "To", render: (r) => <Pill tone="gold">{String(r.to).toUpperCase()}</Pill> },
            { key: "date", header: "Date Conferred" },
            { key: "conferredBy", header: "Authority" },
          ]}
        />
      </Panel>

      <Modal open={open} onClose={() => setOpen(false)} title="Record an Elevation — Sample Form">
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); setOpen(false); pending("Elevation recording"); }} className="space-y-5">
          <Field label="Member">
            <select required className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
              <option value="">Select member (sample)…</option>
              {SAMPLE_MEMBERS.map((m) => <option key={m.id}>{m.name} — {m.rank}</option>)}
            </select>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Elevate To">
              <select className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">{RANKS.map((r) => <option key={r.id}>{r.name}</option>)}</select>
            </Field>
            <Field label="Ceremony Date"><Input type="date" /></Field>
          </div>
          <Field label="Citation / Council Minute Reference"><Textarea placeholder="Minute reference and citation (recorded in the roll)…" /></Field>
          <GoldButton type="submit" className="w-full">RECORD ELEVATION</GoldButton>
          <p className="text-center text-[11.5px] text-faint">Elevations take effect only upon ceremony and entry in the live roll.</p>
        </form>
      </Modal>
    </AdminShell>
  );
}

/* ================= ATTENDANCE ADMIN ================= */
const REGISTER = ["Member A (Sample)", "Member B (Sample)", "Member C (Sample)", "Member D (Sample)", "Member F (Sample)", "Member G (Sample)"];
export function AdminAttendance() {
  const [marks, setMarks] = useState<Record<string, string>>({ "Member A (Sample)": "Present", "Member B (Sample)": "Present", "Member C (Sample)": "Apologies" });
  const pending = usePending();
  const counts = { Present: 0, Apologies: 0, Absent: 0, Unmarked: 0 } as Record<string, number>;
  REGISTER.forEach((m) => { counts[marks[m] ?? "Unmarked"]++; });
  return (
    <AdminShell title="Attendance Management" crumb="Administration — Registers & Records">
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Present" value={String(counts.Present)} sub="Sample register in progress" icon={<CheckCircle2 className="h-5 w-5" />} />
        <StatCard label="Apologies" value={String(counts.Apologies)} sub="Lodged with the Marshal" icon={<FileCheck2 className="h-5 w-5" />} />
        <StatCard label="Absent" value={String(counts.Absent)} sub="Without apology" icon={<XCircle className="h-5 w-5" />} />
        <StatCard label="Unmarked" value={String(counts.Unmarked)} sub="Awaiting the Marshal's mark" icon={<CalendarCheck className="h-5 w-5" />} />
      </div>
      <Panel title="Meeting Register — Sample" className="mt-6" action={
        <select aria-label="Select meeting" className="border border-white/12 bg-[#0d0b09] px-3 py-2 text-[12.5px] text-ivory">
          <option>General Assembly — date to be confirmed (sample)</option>
          <option>Society Dinner — date to be confirmed (sample)</option>
          <option>Formation Session — date to be confirmed (sample)</option>
        </select>
      }>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-[13px]">
            <thead><tr className="border-b border-gold/25">
              <th className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">MEMBER</th>
              <th className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">MARK ATTENDANCE</th>
              <th className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">STATUS</th>
            </tr></thead>
            <tbody>
              {REGISTER.map((m) => (
                <tr key={m} className="border-b border-white/5 last:border-0">
                  <td className="px-3 py-3.5 font-medium text-ivory">{m}</td>
                  <td className="px-3 py-3.5">
                    <div className="flex gap-1.5" role="group" aria-label={`Mark attendance for ${m}`}>
                      {["Present", "Apologies", "Absent"].map((s) => (
                        <button key={s} onClick={() => setMarks((p) => ({ ...p, [m]: s }))} aria-pressed={marks[m] === s}
                          className={`border px-3 py-1.5 font-display text-[9px] font-bold tracking-[0.16em] transition ${marks[m] === s ? (s === "Present" ? "border-emerald-400 bg-emerald-400/15 text-emerald-300" : s === "Apologies" ? "border-gold bg-gold/15 text-goldbright" : "border-red-400 bg-red-400/15 text-red-300") : "border-white/12 text-faint hover:border-gold/40 hover:text-sand"}`}>{s.toUpperCase()}</button>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3.5">{marks[m] ? <Pill tone={marks[m] === "Present" ? "green" : marks[m] === "Apologies" ? "gold" : "red"}>{marks[m].toUpperCase()}</Pill> : <span className="text-faint">Unmarked</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-gold/15 pt-5">
          <GoldButton onClick={() => pending("Register submission")}>CLOSE &amp; FILE REGISTER</GoldButton>
          <span className="text-[12px] text-faint">Marks update locally for demonstration. Filing writes to the live register when connected.</span>
        </div>
      </Panel>
    </AdminShell>
  );
}

/* ================= PAYMENTS ADMIN ================= */
export function AdminPayments() {
  const [open, setOpen] = useState(false);
  const pending = usePending();
  const rows = [
    { ref: "INV-SAMPLE-001", member: "Member B (Sample)", item: "Annual Subscription (sample)", amount: "£0.00", status: "Paid" },
    { ref: "INV-SAMPLE-002", member: "Member C (Sample)", item: "Society Dinner Levy (sample)", amount: "£0.00", status: "Paid" },
    { ref: "INV-SAMPLE-003", member: "Member D (Sample)", item: "Annual Subscription (sample)", amount: "£0.00", status: "Outstanding" },
    { ref: "INV-SAMPLE-004", member: "Member F (Sample)", item: "Annual Subscription (sample)", amount: "£0.00", status: "Overdue" },
  ];
  return (
    <AdminShell title="Payment Records" crumb="Administration — Subscriptions & Levies">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected (Sample)" value="£0.00" sub="Gateway not connected — no live funds" icon={<Banknote className="h-5 w-5" />} />
        <StatCard label="Outstanding (Sample)" value="2 invoices" sub="Awaiting member payment" icon={<FileCheck2 className="h-5 w-5" />} />
        <StatCard label="Overdue (Sample)" value="1 invoice" sub="Reminder workflow placeholder" icon={<ShieldAlert className="h-5 w-5" />} />
      </div>
      <div className="mb-5 mt-6 flex flex-wrap items-center justify-between gap-3">
        <SampleTag>Sample Ledger</SampleTag>
        <GoldButton onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> RECORD PAYMENT</GoldButton>
      </div>
      <Panel>
        <DataTable
          rows={rows as unknown as Record<string, unknown>[]}
          searchKeys={["member", "ref", "item", "status"]}
          searchPlaceholder="Search the ledger…"
          filters={[{ key: "status", label: "Status", options: ["Paid", "Outstanding", "Overdue"] }]}
          columns={[
            { key: "ref", header: "Reference", render: (r) => <span className="font-mono text-[11.5px]">{String(r.ref)}</span> },
            { key: "member", header: "Member", render: (r) => <span className="font-medium text-ivory">{String(r.member)}</span> },
            { key: "item", header: "Item" },
            { key: "amount", header: "Amount" },
            { key: "status", header: "Status", render: (r) => <Pill tone={r.status === "Paid" ? "green" : r.status === "Overdue" ? "red" : "gold"}>{String(r.status).toUpperCase()}</Pill> },
            { key: "act", header: "", render: (r) => <button onClick={() => pending(`Ledger action for ${r.ref}`)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">{r.status === "Paid" ? "RECEIPT" : "REMIND"} →</button> },
          ]}
        />
      </Panel>
      <Modal open={open} onClose={() => setOpen(false)} title="Record a Payment — Sample Form">
        <form onSubmit={(e) => { e.preventDefault(); setOpen(false); pending("Manual payment recording"); }} className="space-y-5">
          <Field label="Member">
            <select required className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory"><option value="">Select member (sample)…</option>{SAMPLE_MEMBERS.map((m) => <option key={m.id}>{m.name}</option>)}</select>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Item"><Input required placeholder="e.g. Annual Subscription" /></Field>
            <Field label="Amount (£)"><Input required inputMode="decimal" placeholder="0.00" /></Field>
          </div>
          <Field label="Method">
            <select className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory"><option>Bank Transfer</option><option>Card (Gateway)</option><option>Cash — recorded by Treasurer</option></select>
          </Field>
          <GoldButton type="submit" className="w-full">RECORD PAYMENT</GoldButton>
          <p className="text-center text-[11.5px] text-faint">Manual entries are demonstrations. Live payments reconcile automatically through the gateway.</p>
        </form>
      </Modal>
    </AdminShell>
  );
}
