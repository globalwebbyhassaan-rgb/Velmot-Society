import { useState, type FormEvent } from "react";
import { Award, Download, LifeBuoy, Megaphone, PenLine, Plus, ShieldAlert, Vote } from "lucide-react";
import { AdminShell } from "../components/Layout";
import {
  EmptyState, Panel, Pill, PendingNotice, StatCard, GoldButton, OutlineButton,
  Field, Input, Textarea, Toggle, usePending, useToast,
} from "../lib/ui";
import { useAuth } from "../lib/auth";
import { supabase, describeDbError } from "../lib/supabase";

/* ================= CONTENT MANAGER ================= */
const CONTENT_TABS = ["Announcements", "Events & Meetings", "Hall of Honour", "Gallery"] as const;

export function AdminContent() {
  const [tab, setTab] = useState<(typeof CONTENT_TABS)[number]>("Announcements");
  const [form, setForm] = useState({ title: "", category: "Official Notice", body: "" });
  const [busy, setBusy] = useState(false);
  const { push } = useToast();

  const publish = async (e: FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 4 || form.body.trim().length < 10) {
      push({ kind: "error", title: "INCOMPLETE NOTICE", body: "A notice requires a title and a message." });
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase!.from("form_submissions").insert({
        name: `Announcement — ${form.category}`,
        message: `${form.title}\n\n${form.body}`,
      });
      if (error) push({ kind: "error", title: "COULD NOT PUBLISH", body: describeDbError(error.message) });
      else {
        push({ kind: "success", title: "NOTICE FILED", body: "The notice has been recorded for the Secretariat to publish to members." });
        setForm({ title: "", category: "Official Notice", body: "" });
      }
    } catch {
      push({ kind: "error", title: "CONNECTION FAILED", body: "The register could not be reached." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminShell title="Content Manager" crumb="Administration — Website & Society Content">
      <div className="mb-6 flex max-w-full gap-px overflow-x-auto border border-white/12 bg-white/12 no-scrollbar" role="tablist" aria-label="Content sections">
        {CONTENT_TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.2em] transition ${tab === t ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>{t.toUpperCase()}</button>
        ))}
      </div>

      {tab === "Announcements" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Panel title="Notices to Members">
            <EmptyState icon={<Megaphone className="h-6 w-6" />} title="No notices published" body="Notices published to members appear here and on the members' announcements page." />
          </Panel>
          <Panel title="Compose a Notice" className="h-fit">
            <form onSubmit={publish} className="space-y-4">
              <Field label="Title"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notice title" /></Field>
              <Field label="Category">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">
                  {["Official Notice", "Assembly", "Ceremony", "Membership", "Ballot"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Body"><Textarea required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write the notice…" /></Field>
              <GoldButton type="submit" loading={busy} className="w-full"><Megaphone className="h-4 w-4" /> {busy ? "FILING…" : "FILE NOTICE"}</GoldButton>
            </form>
          </Panel>
        </div>
      )}

      {tab === "Events & Meetings" && (
        <Panel title="Scheduled Events">
          <EmptyState icon={<PenLine className="h-6 w-6" />} title="No events scheduled" body="Assemblies, dinners and council sessions appear here once the Secretariat schedules them." />
        </Panel>
      )}

      {tab === "Hall of Honour" && (
        <Panel title="Honour Entries">
          <EmptyState icon={<Award className="h-6 w-6" />} title="No honours ratified" body="Entries publish to the Hall of Honour only after ratification by the Grand Council." />
        </Panel>
      )}

      {tab === "Gallery" && (
        <Panel title="Society Gallery">
          <EmptyState icon={<PenLine className="h-6 w-6" />} title="Gallery managed by the Secretariat" body="Photographs approved for publication are added to the gallery through the Society's media office." />
        </Panel>
      )}
    </AdminShell>
  );
}

/* ================= VOTING ================= */
export function AdminVoting() {
  const pending = usePending();
  return (
    <AdminShell title="Voting Management" crumb="Administration — Proposals & Ballots">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Open Ballots" value="0" sub="No ballot is currently before the membership" icon={<Vote className="h-5 w-5" />} />
        <StatCard label="Ranks of the Society" value="4" sub="Aspirant · Squire · Knight · Grandmaster" icon={<Award className="h-5 w-5" />} />
        <StatCard label="Ballot Authority" value="Grand Council" sub="Proposals are opened under the Constitution" icon={<ShieldAlert className="h-5 w-5" />} />
      </div>
      <div className="mb-5 mt-6 flex justify-end">
        <GoldButton onClick={() => pending("Proposal creation")}><Plus className="h-4 w-4" /> NEW PROPOSAL</GoldButton>
      </div>
      <Panel title="Proposals">
        <EmptyState icon={<Vote className="h-6 w-6" />} title="No proposals" body="Motions brought before the membership appear here with their ballot status and certified result." />
      </Panel>
    </AdminShell>
  );
}

/* ================= SUPPORT ================= */
export function AdminSupport() {
  return (
    <AdminShell title="Support Tickets" crumb="Administration — Member Support Desk">
      <Panel title="Ticket Queue">
        <EmptyState
          icon={<LifeBuoy className="h-6 w-6" />}
          title="No tickets in the queue"
          body="Tickets raised by members appear here. Each opens a conversation kept against the member's account."
        />
      </Panel>
      <PendingNotice className="mt-6">Ticket replies are delivered to members through the support desk once the office console is connected to the register.</PendingNotice>
    </AdminShell>
  );
}

/* ================= ACTIVITY LOGS ================= */
export function AdminLogs() {
  return (
    <AdminShell title="Activity Logs" crumb="Administration — Audit Trail">
      <Panel title="Audit Trail">
        <EmptyState
          icon={<Download className="h-6 w-6" />}
          title="No entries recorded"
          body="Administrative actions — role changes, elevations, published notices and register edits — are recorded here as they occur."
        />
      </Panel>
    </AdminShell>
  );
}

/* ================= ADMIN SETTINGS ================= */
export function AdminSettings() {
  const { user, role } = useAuth();
  const [digest, setDigest] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const pending = usePending();

  return (
    <AdminShell title="Admin Settings" crumb="Administration — System & Access">
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Your Authority">
          <dl className="divide-y divide-white/6">
            {[["Account", user?.email ?? "—"], ["Role", role === "grandmaster" ? "Grandmaster" : "Leadership"], ["Authority", role === "grandmaster" ? "Full administration, role assignment, ranks, finance" : "Assigned management features only"]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="font-display text-[10px] font-semibold tracking-[0.24em] text-faint">{k.toUpperCase()}</dt><dd className="break-all text-right text-[13px] text-sand">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-[12px] leading-relaxed text-faint">Roles are assigned by the Grandmaster and enforced by the Society's database policies. They cannot be changed from an ordinary account.</p>
        </Panel>

        <Panel title="Society Notices">
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-[13.5px] text-muted">Monthly digest to all members <Toggle checked={digest} onChange={setDigest} label="Monthly digest" /></label>
            <label className="flex items-center justify-between gap-4 text-[13.5px] text-muted">Maintenance notice on the portal <Toggle checked={maintenance} onChange={setMaintenance} label="Maintenance notice" /></label>
          </div>
          <GoldButton onClick={() => pending("Society notice settings")} className="mt-6">SAVE SETTINGS</GoldButton>
          <p className="mt-3 text-[11.5px] text-faint">Society-wide settings are stored with the content connection.</p>
        </Panel>
      </div>

      <Panel title="System Connections" className="mt-6">
        <ul className="divide-y divide-white/6">
          {[
            ["Supabase Authentication", "Sign-in, registration, sessions and password recovery", "Connected"],
            ["Society Register (profiles)", "Members, roles, ranks — enforced by row-level security", "Connected"],
            ["Submissions Register", "Registration and enquiry records", "Connected"],
            ["Payments Gateway", "Subscriptions, levies and receipts", "Not connected"],
          ].map(([name, purpose, status]) => (
            <li key={name} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
              <span className={`h-2 w-2 shrink-0 rounded-full ${status === "Connected" ? "bg-emerald-400" : "bg-white/25"}`} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-ivory">{name}</p>
                <p className="mt-0.5 text-[12px] text-faint">{purpose}</p>
              </div>
              <Pill tone={status === "Connected" ? "green" : "grey"}>{String(status).toUpperCase()}</Pill>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <OutlineButton onClick={() => pending("Connection configuration")}><ShieldAlert className="h-4 w-4" /> CONFIGURE CONNECTIONS</OutlineButton>
          <span className="text-[12px] text-faint">Credentials are held in environment variables and never exposed to the browser.</span>
        </div>
      </Panel>
    </AdminShell>
  );
}
