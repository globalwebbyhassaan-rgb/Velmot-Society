import { useState, type FormEvent } from "react";
import {
  Award, CalendarDays, Download, Megaphone, PenLine, Plus, Send, Trash2, Upload,
} from "lucide-react";
import { AdminShell } from "../components/Layout";
import {
  Panel, Pill, ProgressBar, SampleTag, StatCard, DataTable, Modal, PendingNotice, GoldButton,
  OutlineButton, Field, Input, Textarea, Toggle, usePending, useToast,
} from "../lib/ui";
import { isSupabaseConfigured } from "../lib/api/supabase";
import { ANNOUNCEMENTS, GALLERY, SAMPLE_PROPOSALS, SAMPLE_TICKETS, SAMPLE_TICKET_THREAD } from "../lib/data";

/* ================= CONTENT MANAGER ================= */
const CONTENT_TABS = ["Announcements", "Events & Meetings", "Hall of Honour", "Gallery", "Website Content"] as const;

export function AdminContent() {
  const [tab, setTab] = useState<(typeof CONTENT_TABS)[number]>("Announcements");
  const pending = usePending();
  const { push } = useToast();
  const [form, setForm] = useState({ title: "", category: "Official Notice", body: "", pinned: false });
  const [honour, setHonour] = useState({ recipient: "", distinction: "Commendation for Service", citation: "", year: "" });

  return (
    <AdminShell title="Content Manager" crumb="Administration — Website & Society Content">
      <div className="mb-6 flex max-w-full gap-px overflow-x-auto border border-white/12 bg-white/12 no-scrollbar" role="tablist" aria-label="Content sections">
        {CONTENT_TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.2em] transition ${tab === t ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>{t.toUpperCase()}</button>
        ))}
      </div>

      {tab === "Announcements" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Panel title="Published & Draft Notices — Sample">
            <ul className="divide-y divide-white/6">
              {ANNOUNCEMENTS.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-ivory">{a.title}{a.pinned && <Pill tone="gold">PINNED</Pill>}</p>
                    <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{a.body}</p>
                    <p className="mt-1 text-[11px] text-faint">{a.category} · {a.date}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => pending("Announcement editing")} className="border border-white/12 p-2 text-muted transition hover:border-gold/50 hover:text-goldbright" aria-label="Edit announcement"><PenLine className="h-4 w-4" /></button>
                    <button onClick={() => pending("Announcement deletion")} className="border border-white/12 p-2 text-muted transition hover:border-red-400/50 hover:text-red-300" aria-label="Delete announcement"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Compose Announcement" className="h-fit">
            <form onSubmit={(e) => { e.preventDefault(); pending("Announcement publication"); }} className="space-y-4">
              <Field label="Title"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notice title" /></Field>
              <Field label="Category">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
                  {["Official Notice", "Assembly", "Ceremony", "Membership", "Ballot"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Body"><Textarea required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write the notice…" /></Field>
              <label className="flex items-center justify-between gap-4 text-[13px] text-muted">Pin to the top of the notice board <Toggle checked={form.pinned} onChange={(v) => setForm({ ...form, pinned: v })} label="Pin announcement" /></label>
              <GoldButton type="submit" className="w-full"><Megaphone className="h-4 w-4" /> PUBLISH ANNOUNCEMENT</GoldButton>
              <p className="text-center text-[11.5px] text-faint">Publishing activates with the backend; members will be notified automatically.</p>
            </form>
          </Panel>
        </div>
      )}

      {tab === "Events & Meetings" && (
        <div>
          <div className="mb-5 flex justify-end"><GoldButton onClick={() => pending("Event creation")}><Plus className="h-4 w-4" /> SCHEDULE EVENT</GoldButton></div>
          <Panel title="Scheduled Events — Sample">
            <DataTable
              rows={[
                { event: "General Assembly (sample)", type: "Assembly", date: "To be confirmed", venue: "The Great Hall (placeholder)", attendance: "Mandatory" },
                { event: "Society Dinner (sample)", type: "Dinner", date: "To be confirmed", venue: "Banquet Hall (placeholder)", attendance: "By RSVP" },
                { event: "Council Session (sample)", type: "Council", date: "To be confirmed", venue: "Council Chamber (placeholder)", attendance: "Council only" },
              ] as unknown as Record<string, unknown>[]}
              searchKeys={["event", "type"]}
              searchPlaceholder="Search events…"
              filters={[{ key: "type", label: "Type", options: ["Assembly", "Dinner", "Council"] }]}
              columns={[
                { key: "event", header: "Event", render: (r) => <span className="font-medium text-ivory">{String(r.event)}</span> },
                { key: "type", header: "Type", render: (r) => <Pill tone="gold">{String(r.type).toUpperCase()}</Pill> },
                { key: "date", header: "Date" },
                { key: "venue", header: "Venue" },
                { key: "attendance", header: "Attendance" },
                { key: "act", header: "", render: () => <button onClick={() => pending("Event editing")} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">MANAGE →</button> },
              ]}
            />
          </Panel>
        </div>
      )}

      {tab === "Hall of Honour" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Panel title="Honour Entries — Sample">
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <Award className="h-9 w-9 text-gold/60" />
              <p className="mt-4 font-display text-[12px] tracking-[0.26em] text-ivory">NO ENTRIES PUBLISHED</p>
              <p className="mt-2 max-w-sm text-[13px] text-muted">The roll is empty until the Grand Council ratifies the first honours. Entries composed here will appear in the public Hall of Honour only after ratification.</p>
            </div>
          </Panel>
          <Panel title="Compose Honour Entry" className="h-fit">
            <form onSubmit={(e) => { e.preventDefault(); pending("Honour entry submission for ratification"); }} className="space-y-4">
              <Field label="Recipient (Member)"><Input required value={honour.recipient} onChange={(e) => setHonour({ ...honour, recipient: e.target.value })} placeholder="Member's full name as on the roll" /></Field>
              <Field label="Distinction">
                <select value={honour.distinction} onChange={(e) => setHonour({ ...honour, distinction: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
                  {["The Velmont Cross", "Commendation for Service", "The Founder's Medal", "Long & Faithful Service"].map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Year"><Input value={honour.year} onChange={(e) => setHonour({ ...honour, year: e.target.value })} placeholder="Year conferred" /></Field>
              <Field label="Citation"><Textarea required value={honour.citation} onChange={(e) => setHonour({ ...honour, citation: e.target.value })} placeholder="The citation as read at the ceremony…" /></Field>
              <GoldButton type="submit" className="w-full">SUBMIT FOR RATIFICATION</GoldButton>
              <p className="text-center text-[11.5px] text-faint">Entries publish only after Grand Council ratification.</p>
            </form>
          </Panel>
        </div>
      )}

      {tab === "Gallery" && (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <SampleTag>Placeholder Photography</SampleTag>
            <GoldButton onClick={() => pending("Gallery upload")}><Upload className="h-4 w-4" /> UPLOAD PHOTOGRAPHS</GoldButton>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY.map((g, i) => (
              <figure key={i} className="group border border-white/10 bg-panel">
                <div className="relative overflow-hidden">
                  <img src={g.src} alt={g.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  <span className="absolute right-2.5 top-2.5 bg-black/70 px-2 py-1 font-display text-[8.5px] font-bold tracking-[0.22em] text-goldbright">PLACEHOLDER</span>
                </div>
                <figcaption className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0"><p className="truncate text-[13px] font-semibold text-ivory">{g.title}</p><p className="truncate text-[11px] text-faint">{g.note}</p></div>
                  <div className="flex shrink-0 gap-1.5">
                    <button onClick={() => pending("Caption editing")} className="border border-white/12 p-2 text-muted transition hover:border-gold/50 hover:text-goldbright" aria-label="Edit caption"><PenLine className="h-3.5 w-3.5" /></button>
                    <button onClick={() => pending("Photograph removal")} className="border border-white/12 p-2 text-muted transition hover:border-red-400/50 hover:text-red-300" aria-label="Remove photograph"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <PendingNotice className="mt-6">Uploads will be stored in Supabase Storage with captions managed here. Only photography approved by the Secretariat may be published.</PendingNotice>
        </div>
      )}

      {tab === "Website Content" && (
        <form onSubmit={(e) => { e.preventDefault(); push({ kind: "pending", title: "CONTENT NOT SAVED", body: "Website content will persist once the content backend (Supabase) is connected. Nothing has been changed." }); }} className="grid gap-6 xl:grid-cols-2">
          <Panel title="Homepage & About">
            <div className="space-y-5">
              <Field label="Homepage Introduction"><Textarea defaultValue="The Velmont Society is a private fellowship of gentlemen united not by birth, wealth or profession, but by a shared standard of conduct." /></Field>
              <Field label="About — Opening Statement"><Textarea defaultValue="The Velmont Society exists to gather men of proven character into a fellowship of mutual obligation…" /></Field>
              <Field label="Membership Invitation"><Textarea defaultValue="Admission is by proposal, examination and ballot." /></Field>
            </div>
          </Panel>
          <Panel title="Official Details — Placeholders">
            <div className="space-y-5">
              <Field label="Correspondence Address"><Textarea defaultValue="[Official address — placeholder, to be confirmed]" /></Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Public Email"><Input defaultValue="" placeholder="[Email — placeholder]" /></Field>
                <Field label="Telephone"><Input defaultValue="" placeholder="[Telephone — placeholder]" /></Field>
              </div>
              <Field label="Footer Notice"><Input defaultValue="© Velmont Society. All rights reserved." /></Field>
            </div>
          </Panel>
          <div className="xl:col-span-2 flex flex-wrap items-center gap-4">
            <GoldButton type="submit">SAVE WEBSITE CONTENT</GoldButton>
            <span className="text-[12px] text-faint">Changes are drafts in this demonstration and publish only through the connected CMS.</span>
          </div>
        </form>
      )}
    </AdminShell>
  );
}

/* ================= VOTING ADMIN ================= */
export function AdminVoting() {
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<(typeof SAMPLE_PROPOSALS)[0] | null>(null);
  const pending = usePending();
  return (
    <AdminShell title="Voting Management" crumb="Administration — Proposals & Ballots">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Open Ballots (Sample)" value="2" sub="Currently before the membership" icon={<CalendarDays className="h-5 w-5" />} />
        <StatCard label="Turnout — Last Ballot" value="81%" sub="Sample figure" icon={<Send className="h-5 w-5" />} />
        <StatCard label="Proposals This Year" value="5" sub="Sample figure" icon={<PenLine className="h-5 w-5" />} />
      </div>
      <div className="mb-5 mt-6 flex flex-wrap items-center justify-between gap-3">
        <SampleTag>Sample Ballots</SampleTag>
        <GoldButton onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> NEW PROPOSAL</GoldButton>
      </div>
      <Panel>
        <DataTable
          rows={SAMPLE_PROPOSALS.map((p) => ({ id: `BAL-SAMPLE-00${p.id}`, title: p.title, status: p.status, closes: p.closes })) as unknown as Record<string, unknown>[]}
          searchKeys={["title", "status"]}
          searchPlaceholder="Search proposals…"
          filters={[{ key: "status", label: "Status", options: ["Open for ballot (sample)", "Closed (sample)"] }]}
          columns={[
            { key: "id", header: "Reference", render: (r) => <span className="font-mono text-[11.5px]">{String(r.id)}</span> },
            { key: "title", header: "Proposal", render: (r) => <span className="font-medium text-ivory">{String(r.title)}</span> },
            { key: "status", header: "Status", render: (r) => <Pill tone={String(r.status).startsWith("Open") ? "green" : "grey"}>{String(r.status).toUpperCase()}</Pill> },
            { key: "closes", header: "Closes" },
            { key: "act", header: "", render: (r) => (
              <span className="flex gap-4">
                <button onClick={() => setResults(SAMPLE_PROPOSALS.find((p) => `BAL-SAMPLE-00${p.id}` === r.id) ?? null)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">RESULTS</button>
                <button onClick={() => pending("Ballot management")} className="font-display text-[10px] font-bold tracking-[0.2em] text-muted hover:text-goldbright">MANAGE</button>
              </span>
            ) },
          ]}
        />
      </Panel>

      <Modal open={open} onClose={() => setOpen(false)} title="New Proposal — Sample Form" wide>
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); setOpen(false); pending("Proposal creation"); }} className="space-y-5">
          <Field label="Proposal Title"><Input required placeholder="The motion as it will appear on the ballot" /></Field>
          <Field label="Full Motion & Supporting Summary"><Textarea required placeholder="The motion, its constitutional basis and supporting papers…" /></Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Eligible Ranks">
              <select className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory"><option>All sworn members</option><option>Knights &amp; Grandmasters</option><option>Grand Council</option></select>
            </Field>
            <Field label="Opens"><Input type="date" /></Field>
            <Field label="Closes"><Input type="date" /></Field>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-muted"><input type="checkbox" defaultChecked className="h-4 w-4 accent-[#c6a15b]" /> Options: In Favour / Against / Abstain (constitutional standard)</label>
          <GoldButton type="submit" className="w-full">CREATE &amp; SCHEDULE BALLOT</GoldButton>
          <p className="text-center text-[11.5px] text-faint">Ballots are published to eligible members only, and counted under the Constitution.</p>
        </form>
      </Modal>

      <Modal open={results !== null} onClose={() => setResults(null)} title="Ballot Results — Sample" wide>
        {results && (
          <div>
            <h4 className="font-display text-[16px] font-semibold leading-snug text-ivory">{results.title}</h4>
            <p className="mt-1.5 text-[12px] text-faint">{results.status} · {results.closes}</p>
            <div className="mt-6 space-y-4">
              {results.options.map((o, i) => (
                <div key={o}>
                  <div className="flex justify-between text-[12.5px]"><span className="text-sand">{o}</span><span className="text-faint">{results.results[i]}% (sample)</span></div>
                  <div className="mt-1.5"><ProgressBar value={results.results[i]} /></div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <OutlineButton onClick={() => pending("Result certification")}><Award className="h-4 w-4" /> CERTIFY RESULT</OutlineButton>
              <OutlineButton onClick={() => pending("Result export")}><Download className="h-4 w-4" /> EXPORT COUNT</OutlineButton>
            </div>
            <PendingNotice className="mt-6">Figures are illustrative. Certified results are produced by the connected voting system and recorded in the minutes.</PendingNotice>
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}

/* ================= SUPPORT ADMIN ================= */
export function AdminSupport() {
  const [selected, setSelected] = useState(SAMPLE_TICKETS[0].id);
  const [reply, setReply] = useState("");
  const pending = usePending();
  const { push } = useToast();
  const ticket = SAMPLE_TICKETS.find((t) => t.id === selected) ?? SAMPLE_TICKETS[0];
  return (
    <AdminShell title="Support Tickets" crumb="Administration — Member Support Desk">
      <div className="mb-5 flex items-center gap-3"><SampleTag>Sample Queue</SampleTag><span className="text-[12px] text-faint">Response standard: two working days (placeholder).</span></div>
      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
        <Panel title="Ticket Queue" className="h-fit">
          <DataTable
            rows={SAMPLE_TICKETS as unknown as Record<string, unknown>[]}
            searchKeys={["subject", "id", "category", "status"]}
            searchPlaceholder="Search tickets…"
            filters={[{ key: "status", label: "Status", options: ["Open", "Awaiting Reply", "Resolved"] }]}
            columns={[
              { key: "subject", header: "Ticket", render: (r) => (
                <button onClick={() => setSelected(String(r.id))} className="text-left">
                  <span className={`block font-medium ${selected === r.id ? "text-goldbright" : "text-ivory"}`}>{String(r.subject)}</span>
                  <span className="mt-0.5 block text-[11px] text-faint">{String(r.id)} · {String(r.category)}</span>
                </button>
              ) },
              { key: "status", header: "Status", render: (r) => <Pill tone={r.status === "Resolved" ? "green" : r.status === "Open" ? "gold" : "blue"}>{String(r.status).toUpperCase()}</Pill> },
            ]}
          />
        </Panel>
        <Panel title={`Conversation — ${ticket.id}`} action={<Pill tone={ticket.status === "Resolved" ? "green" : "gold"}>{ticket.status.toUpperCase()}</Pill>}>
          <h3 className="font-display text-[15px] font-semibold text-ivory">{ticket.subject}</h3>
          <p className="mt-1 text-[12px] text-faint">Category: {ticket.category} · Priority: {ticket.priority} · Member: A. Member (Sample)</p>
          <div className="mt-6 space-y-5">
            {SAMPLE_TICKET_THREAD.map((m, i) => (
              <div key={i} className={`flex gap-3.5 ${m.from === "office" ? "flex-row-reverse" : ""}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-[10px] font-bold ${m.from === "office" ? "border-gold/50 bg-gold/10 text-goldbright" : "border-white/15 bg-white/[0.04] text-sand"}`} aria-hidden>{m.from === "office" ? "SO" : "AM"}</span>
                <div className={`max-w-[85%] border px-[18px] py-3.5 ${m.from === "office" ? "border-gold/30 bg-gold/[0.05]" : "border-white/10 bg-black/25"}`}>
                  <p className="text-[11px] tracking-wide text-faint">{m.author} · {m.time}</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-sand/90">{m.body}</p>
                </div>
              </div>
            ))}
          </div>
          <form className="mt-7 border-t border-gold/15 pt-5" onSubmit={(e) => { e.preventDefault(); if (reply.trim().length < 2) { push({ kind: "error", title: "EMPTY REPLY", body: "Write a reply before sending." }); return; } setReply(""); pending("Office reply"); }}>
            <Field label="Reply as the Society Office"><Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write the office reply…" maxLength={2000} /></Field>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <GoldButton type="submit"><Send className="h-4 w-4" /> SEND REPLY</GoldButton>
              <OutlineButton type="button" onClick={() => pending("Ticket resolution")}>MARK RESOLVED</OutlineButton>
              <OutlineButton type="button" onClick={() => pending("Ticket reassignment")}>ASSIGN</OutlineButton>
            </div>
          </form>
        </Panel>
      </div>
    </AdminShell>
  );
}

/* ================= ACTIVITY LOGS ================= */
const LOGS = [
  { time: "Sample timestamp", actor: "Registrar (Sample)", action: "Advanced application APP-SAMPLE-001 to ballot", area: "Applications", result: "Recorded (sample)" },
  { time: "Sample timestamp", actor: "Secretary (Sample)", action: "Created announcement draft “General Assembly”", area: "Content", result: "Recorded (sample)" },
  { time: "Sample timestamp", actor: "Marshal (Sample)", action: "Closed the attendance register — General Assembly", area: "Attendance", result: "Recorded (sample)" },
  { time: "Sample timestamp", actor: "System (Sample)", action: "Ballot “Ceremonial calendar” opened to eligible members", area: "Voting", result: "Recorded (sample)" },
  { time: "Sample timestamp", actor: "Society Office (Sample)", action: "Replied to ticket SUP-SAMPLE-001", area: "Support", result: "Recorded (sample)" },
  { time: "Sample timestamp", actor: "Treasurer (Sample)", action: "Exported the subscription ledger", area: "Payments", result: "Recorded (sample)" },
  { time: "Sample timestamp", actor: "Unknown (Sample)", action: "Failed sign-in attempt flagged for review", area: "Security", result: "Flagged (sample)" },
];

export function AdminLogs() {
  const pending = usePending();
  return (
    <AdminShell title="Activity Logs" crumb="Administration — Audit Trail">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SampleTag>Sample Audit Trail</SampleTag>
        <OutlineButton onClick={() => pending("Log export")}><Download className="h-4 w-4" /> EXPORT LOG</OutlineButton>
      </div>
      <Panel>
        <DataTable
          rows={LOGS as unknown as Record<string, unknown>[]}
          searchKeys={["actor", "action", "area"]}
          searchPlaceholder="Search the audit trail…"
          filters={[{ key: "area", label: "Area", options: ["Applications", "Content", "Attendance", "Voting", "Support", "Payments", "Security"] }]}
          columns={[
            { key: "time", header: "Timestamp", render: (r) => <span className="whitespace-nowrap text-faint">{String(r.time)}</span> },
            { key: "actor", header: "Actor", render: (r) => <span className="font-medium text-ivory">{String(r.actor)}</span> },
            { key: "action", header: "Action" },
            { key: "area", header: "Area", render: (r) => <Pill tone="grey">{String(r.area).toUpperCase()}</Pill> },
            { key: "result", header: "Result", render: (r) => <span className={String(r.result).startsWith("Flagged") ? "text-red-300" : "text-muted"}>{String(r.result)}</span> },
          ]}
        />
        <p className="mt-4 border-t border-gold/15 pt-4 text-[12px] leading-relaxed text-faint">In production, the audit trail is written server-side for every administrative action and is tamper-evident. Logs are retained per the Society's records policy [Placeholder].</p>
      </Panel>
    </AdminShell>
  );
}

/* ================= ADMIN SETTINGS ================= */
const INTEGRATIONS = [
  { name: "Supabase PostgreSQL", purpose: "Member roll, attendance, payments, ballots, content", envReady: true },
  { name: "Supabase Authentication", purpose: "Accounts, sessions, two-factor, WebAuthn passkeys", envReady: true },
  { name: "Supabase Storage", purpose: "Photographs, membership cards, documents, gallery", envReady: true },
  { name: "Payment Gateway", purpose: "Subscriptions and levies (PCI-compliant, server-side)", envReady: false },
  { name: "Email Service", purpose: "Verification, receipts, notices and ballots", envReady: false },
  { name: "Server-side Authorisation", purpose: "Role-based access enforced on the server, never the browser", envReady: false },
];

export function AdminSettings() {
  const pending = usePending();
  const [general, setGeneral] = useState({ name: "Velmont Society", email: "", phone: "", digest: true, maintenance: false });
  return (
    <AdminShell title="Admin Settings" crumb="Administration — System & Access">
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="General Settings">
          <form onSubmit={(e) => { e.preventDefault(); pending("Settings save"); }} className="space-y-5">
            <Field label="Society Name"><Input value={general.name} onChange={(e) => setGeneral({ ...general, name: e.target.value })} /></Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Office Email"><Input placeholder="[Email — placeholder]" value={general.email} onChange={(e) => setGeneral({ ...general, email: e.target.value })} /></Field>
              <Field label="Office Telephone"><Input placeholder="[Telephone — placeholder]" value={general.phone} onChange={(e) => setGeneral({ ...general, phone: e.target.value })} /></Field>
            </div>
            <label className="flex items-center justify-between gap-4 border-t border-gold/15 pt-4 text-[13.5px] text-muted">Monthly digest to all members <Toggle checked={general.digest} onChange={(v) => setGeneral({ ...general, digest: v })} label="Monthly digest" /></label>
            <label className="flex items-center justify-between gap-4 text-[13.5px] text-muted">Maintenance mode (portal notice) <Toggle checked={general.maintenance} onChange={(v) => setGeneral({ ...general, maintenance: v })} label="Maintenance mode" /></label>
            <GoldButton type="submit">SAVE SETTINGS</GoldButton>
          </form>
        </Panel>

        <Panel title="Roles & Permissions — Sample">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[430px] text-left text-[12.5px]">
              <thead><tr className="border-b border-gold/25">
                {["ROLE", "MEMBERS", "CONTENT", "FINANCE", "BALLOTS"].map((h) => <th key={h} className="px-3 py-3 font-display text-[9px] font-semibold tracking-[0.22em] text-gold">{h}</th>)}
              </tr></thead>
              <tbody>
                {[["Grandmaster", "Full", "Full", "Full", "Full"], ["Registrar", "Manage", "View", "View", "View"], ["Treasurer", "View", "—", "Manage", "—"], ["Secretary", "View", "Manage", "—", "Manage"], ["Marshal", "Attendance", "—", "—", "—"]].map((row) => (
                  <tr key={row[0]} className="border-b border-white/5 last:border-0">
                    {row.map((c, i) => <td key={i} className={`px-3 py-3 ${i === 0 ? "font-semibold text-ivory" : c === "Full" ? "text-goldbright" : "text-muted"}`}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-faint">Permissions are enforced server-side in production. This matrix defines the intended model; the interface alone grants no access.</p>
          <button onClick={() => pending("Role management")} className="mt-3 font-display text-[10.5px] font-bold tracking-[0.22em] text-gold hover:text-goldbright">MANAGE ADMINISTRATORS →</button>
        </Panel>
      </div>

      <Panel title="Backend Integration Status" className="mt-6" action={
        isSupabaseConfigured
          ? <Pill tone="gold">SUPABASE CLIENT CONFIGURED — DATA ACCESS PENDING</Pill>
          : <Pill tone="red">NOTHING CONNECTED</Pill>
      }>
        <ul className="divide-y divide-white/6">
          {INTEGRATIONS.map((s) => {
            const ready = s.envReady && isSupabaseConfigured;
            return (
              <li key={s.name} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
                <span className={`h-2 w-2 shrink-0 rounded-full ${ready ? "bg-gold" : "bg-red-400"}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-ivory">{s.name}</p>
                  <p className="mt-0.5 text-[12px] text-faint">{s.purpose}</p>
                </div>
                <Pill tone={ready ? "gold" : "red"}>{ready ? "CLIENT CONFIGURED" : "NOT CONNECTED"}</Pill>
                <button onClick={() => pending(`${s.name} configuration`)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">CONFIGURE</button>
              </li>
            );
          })}
        </ul>
        <PendingNotice className="mt-5">
          {isSupabaseConfigured
            ? "Supabase environment variables are present, so the frontend client is configured. Live behaviour still requires implementing the functions in src/lib/api/supabase.ts and applying supabase/schema.sql — until then, every action remains honestly pending. See INTEGRATION.md."
            : "No Supabase credentials detected. Copy .env.example to .env, add your project URL and anon key (see INTEGRATION.md), and this panel updates automatically. Connection is performed server-side with environment-managed credentials; no secrets are ever placed in this frontend."}
        </PendingNotice>
      </Panel>
    </AdminShell>
  );
}
