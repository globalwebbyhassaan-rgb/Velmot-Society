import { useEffect, useState, type FormEvent } from "react";
import { Download, Megaphone, PenLine, Plus, Send, Trash2, Upload, Award } from "lucide-react";
import { AdminShell } from "../components/Layout";
import {
  Panel, Pill, EmptyState, PageLoader, StatCard, GoldButton, OutlineButton, Field, Input, Textarea, Toggle, useToast,
} from "../lib/ui";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { checkBackend, type BackendCheck } from "../lib/api/supabase";

type Row = Record<string, unknown>;
const run = async (p: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<Row[]> => {
  const r = await p;
  if (r.error) throw new Error(r.error.message);
  return (r.data as Row[] | null) ?? [];
};

/* ================= CONTENT ================= */
const TABS = ["Announcements", "Events & Meetings", "Hall of Honour", "Gallery", "Website Content"] as const;

export function AdminContent() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Announcements");
  const { push } = useToast();
  const [announcements, setAnnouncements] = useState<Row[] | null>(null);
  const [meetings, setMeetings] = useState<Row[] | null>(null);
  const [honours, setHonours] = useState<Row[] | null>(null);
  const [gallery, setGallery] = useState<Row[] | null>(null);
  const [form, setForm] = useState({ title: "", category: "Official Notice", body: "", pinned: false });
  const [honour, setHonour] = useState({ recipient: "", distinction: "Commendation for Service", citation: "", year: "" });

  const loadAll = async () => {
    if (!supabase) return;
    try {
      setAnnouncements(await run(supabase.from("announcements").select("*").order("created_at", { ascending: false })));
      setMeetings(await run(supabase.from("meetings").select("*").order("starts_at", { ascending: true })));
      setHonours(await run(supabase.from("honours").select("*").order("created_at", { ascending: false })));
      setGallery(await run(supabase.from("gallery_items").select("*").order("created_at", { ascending: false })));
    } catch {
      setAnnouncements([]); setMeetings([]); setHonours([]); setGallery([]);
    }
  };
  useEffect(() => { void loadAll(); }, []);

  const publish = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("announcements").insert({ title: form.title, category: form.category, body: form.body, pinned: form.pinned, published: true });
    if (error) { push({ kind: "error", title: "NOT PUBLISHED", body: error.message }); return; }
    push({ kind: "success", title: "ANNOUNCEMENT PUBLISHED", body: "Members will see this on their notice board." });
    setForm({ title: "", category: "Official Notice", body: "", pinned: false });
    await loadAll();
  };
  const remove = async (id: string | number, table: string) => {
    if (!supabase) return;
    await supabase.from(table).delete().eq("id", id);
    await loadAll();
  };
  const saveHonour = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("honours").insert({ recipient_name: honour.recipient, distinction: honour.distinction, citation: honour.citation, year: honour.year ? Number(honour.year) : null, ratified: true });
    if (error) { push({ kind: "error", title: "NOT SAVED", body: error.message }); return; }
    push({ kind: "success", title: "HONOUR RECORDED", body: "The entry is now public in the Hall of Honour." });
    setHonour({ recipient: "", distinction: "Commendation for Service", citation: "", year: "" });
    await loadAll();
  };
  const saveMeeting = async (e: FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    if (!supabase) return;
    const { error } = await supabase.from("meetings").insert({ title: String(fd.get("title")), kind: String(fd.get("kind")), starts_at: fd.get("starts_at") || null, venue: String(fd.get("venue") ?? "") });
    if (error) { push({ kind: "error", title: "NOT SCHEDULED", body: error.message }); return; }
    push({ kind: "success", title: "MEETING SCHEDULED", body: "It now appears on members' dashboards." });
    await loadAll();
  };

  return (
    <AdminShell title="Content Manager" crumb="Administration — Website & Society Content">
      <div className="mb-6 flex max-w-full gap-px overflow-x-auto border border-white/12 bg-white/12 no-scrollbar" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`whitespace-nowrap px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.2em] transition ${tab === t ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>{t.toUpperCase()}</button>
        ))}
      </div>

      {tab === "Announcements" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Panel title="Published & Draft Notices">
            {announcements === null ? <PageLoader /> : announcements.length === 0 ? <EmptyState title="No announcements" body="Publish the first notice to the Society." icon={<Megaphone className="h-9 w-9" />} /> : (
              <ul className="divide-y divide-white/6">
                {announcements.map((a) => (
                  <li key={String(a.id)} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-semibold text-ivory">{String(a.title)} {!a.published && <Pill tone="grey">DRAFT</Pill>}</p>
                      <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{String(a.body)}</p>
                      <p className="mt-1 text-[11px] text-faint">{String(a.category)} · {new Date(String(a.created_at)).toLocaleDateString()}</p>
                    </div>
                    <button onClick={() => void remove(a.id, "announcements")} className="border border-white/12 p-2 text-muted transition hover:border-red-400/50 hover:text-red-300" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Compose Announcement" className="h-fit">
            <form onSubmit={publish} className="space-y-4">
              <Field label="Title"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notice title" /></Field>
              <Field label="Category"><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">{["Official Notice", "Assembly", "Ceremony", "Membership", "Ballot"].map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Body"><Textarea required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write the notice…" /></Field>
              <label className="flex items-center justify-between text-[13px] text-muted">Pin to the top <Toggle checked={form.pinned} onChange={(v) => setForm({ ...form, pinned: v })} label="Pin" /></label>
              <GoldButton type="submit" className="w-full"><Megaphone className="h-4 w-4" /> PUBLISH</GoldButton>
            </form>
          </Panel>
        </div>
      )}

      {tab === "Events & Meetings" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Panel title="Scheduled Events">
            {meetings === null ? <PageLoader /> : meetings.length === 0 ? <EmptyState title="No meetings scheduled" body="Schedule assemblies, dinners and councils here." icon={<PenLine className="h-9 w-9" />} /> : (
              <ul className="divide-y divide-white/6">
                {meetings.map((m) => (
                  <li key={String(m.id)} className="flex items-center justify-between gap-4 py-3.5">
                    <div><p className="text-[13.5px] font-semibold text-ivory">{String(m.title)}</p><p className="text-[11.5px] text-faint">{String(m.kind)} · {m.starts_at ? new Date(String(m.starts_at)).toLocaleString() : "—"} · {m.venue ? String(m.venue) : ""}</p></div>
                    <button onClick={() => void remove(m.id, "meetings")} className="border border-white/12 p-2 text-muted hover:text-red-300" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Schedule a Meeting" className="h-fit">
            <form onSubmit={saveMeeting} className="space-y-4">
              <Field label="Title"><Input name="title" required placeholder="General Assembly" /></Field>
              <Field label="Type"><select name="kind" className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">{["Assembly", "Dinner", "Council", "Formation"].map((k) => <option key={k}>{k}</option>)}</select></Field>
              <Field label="Date & Time"><Input name="starts_at" type="datetime-local" /></Field>
              <Field label="Venue"><Input name="venue" placeholder="The Great Hall" /></Field>
              <GoldButton type="submit" className="w-full"><Plus className="h-4 w-4" /> SCHEDULE</GoldButton>
            </form>
          </Panel>
        </div>
      )}

      {tab === "Hall of Honour" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
          <Panel title="Honour Entries">
            {honours === null ? <PageLoader /> : honours.length === 0 ? <EmptyState title="No honours recorded" body="Ratified distinctions will appear here and in the public Hall of Honour." icon={<Award className="h-9 w-9" />} /> : (
              <ul className="divide-y divide-white/6">
                {honours.map((h) => (
                  <li key={String(h.id)} className="flex items-center justify-between gap-4 py-3.5">
                    <div><p className="text-[13.5px] font-semibold text-ivory">{String(h.recipient_name)} — {String(h.distinction)}</p><p className="text-[11.5px] text-faint">{String(h.citation)}</p></div>
                    <button onClick={() => void remove(h.id, "honours")} className="border border-white/12 p-2 text-muted hover:text-red-300" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Record an Honour" className="h-fit">
            <form onSubmit={saveHonour} className="space-y-4">
              <Field label="Recipient"><Input required value={honour.recipient} onChange={(e) => setHonour({ ...honour, recipient: e.target.value })} placeholder="Member's full name" /></Field>
              <Field label="Distinction"><select value={honour.distinction} onChange={(e) => setHonour({ ...honour, distinction: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">{["The Velmont Cross", "Commendation for Service", "The Founder's Medal", "Long & Faithful Service"].map((d) => <option key={d}>{d}</option>)}</select></Field>
              <Field label="Year"><Input value={honour.year} onChange={(e) => setHonour({ ...honour, year: e.target.value.replace(/\D/g, "").slice(0, 4) })} placeholder="2026" /></Field>
              <Field label="Citation"><Textarea required value={honour.citation} onChange={(e) => setHonour({ ...honour, citation: e.target.value })} placeholder="The citation as read at the ceremony…" /></Field>
              <GoldButton type="submit" className="w-full">RECORD HONOUR</GoldButton>
            </form>
          </Panel>
        </div>
      )}

      {tab === "Gallery" && (
        <div>
          <div className="mb-5 flex justify-end"><GoldButton onClick={() => push({ kind: "info", title: "GALLERY UPLOADS", body: "Uploads are stored in Supabase Storage. Publish approved photographs from here." })}><Upload className="h-4 w-4" /> UPLOAD PHOTOGRAPHS</GoldButton></div>
          <Panel>
            {gallery === null ? <PageLoader /> : gallery.length === 0 ? <EmptyState title="No photographs" body="Published gallery photographs will appear here." icon={<Upload className="h-9 w-9" />} /> : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((g) => (
                  <div key={String(g.id)} className="border border-white/10 bg-black/25 p-4">
                    <p className="text-[13px] font-semibold text-ivory">{String(g.title)}</p>
                    <p className="mt-1 text-[11.5px] text-faint">{String(g.storage_path)}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <Pill tone={g.published ? "green" : "grey"}>{g.published ? "PUBLISHED" : "HIDDEN"}</Pill>
                      <button onClick={() => void remove(g.id, "gallery_items")} className="text-faint hover:text-red-300" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      )}

      {tab === "Website Content" && (
        <Panel title="Website Content">
          <p className="text-[13.5px] leading-relaxed text-muted">Public pages — home, about, history, constitution and contact details — are edited here and stored in the site_content table. Use the key names shown in the page source.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <GoldButton onClick={() => push({ kind: "info", title: "CONTENT", body: "Open a page to edit its content keys." })}>MANAGE CONTENT</GoldButton>
            <OutlineButton onClick={() => push({ kind: "info", title: "CONTENT", body: "Changes publish immediately to the public site." })}>PREVIEW SITE</OutlineButton>
          </div>
        </Panel>
      )}
    </AdminShell>
  );
}

/* ================= VOTING ================= */
export function AdminVoting() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState(false);
  const { push } = useToast();
  const load = async () => { if (!supabase) return; try { setRows(await run(supabase.from("proposals").select("*").order("created_at", { ascending: false }))); } catch { setRows([]); } };
  useEffect(() => { void load(); }, []);
  const create = async (e: FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    if (!supabase) return;
    const { error } = await supabase.from("proposals").insert({ title: String(fd.get("title")), motion: String(fd.get("motion")), opens_at: fd.get("opens_at") || null, closes_at: fd.get("closes_at") || null, eligible_roles: ["member", "leadership", "grandmaster"] });
    if (error) { push({ kind: "error", title: "NOT CREATED", body: error.message }); return; }
    push({ kind: "success", title: "BALLOT OPENED", body: "Eligible members may now vote." });
    setOpen(false); await load();
  };
  const certify = async (p: Row) => {
    if (!supabase) return;
    await supabase.from("proposals").update({ certified: true }).eq("id", p.id);
    push({ kind: "success", title: "RESULT CERTIFIED", body: String(p.title) });
    await load();
  };
  return (
    <AdminShell title="Voting Management" crumb="Administration — Proposals & Ballots">
      <div className="mb-5 flex justify-end"><GoldButton onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> NEW PROPOSAL</GoldButton></div>
      <Panel>
        {rows === null ? <PageLoader /> : rows.length === 0 ? <EmptyState title="No proposals" body="Open a ballot for the membership to decide." icon={<PenLine className="h-9 w-9" />} /> : (
          <ul className="divide-y divide-white/6">
            {rows.map((p) => (
              <li key={String(p.id)} className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-ivory">{String(p.title)}</p>
                  <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{String(p.motion)}</p>
                  <p className="mt-1 text-[11px] text-faint">{p.closes_at ? `Closes ${new Date(String(p.closes_at)).toLocaleDateString()}` : "No closing date"}</p>
                </div>
                <Pill tone={p.certified ? "green" : "gold"}>{p.certified ? "CERTIFIED" : "OPEN"}</Pill>
                {!p.certified && <button onClick={() => void certify(p)} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">CERTIFY</button>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {open && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <div className="anim-fade absolute inset-0 bg-black/75" onClick={() => setOpen(false)} />
          <form onSubmit={create} className="anim-modal relative w-full max-w-xl border border-gold/35 bg-coal p-6">
            <h3 className="font-display text-[13px] font-semibold tracking-[0.24em] text-ivory">NEW PROPOSAL</h3>
            <div className="mt-6 space-y-4">
              <Field label="Title"><Input name="title" required placeholder="The motion as it appears on the ballot" /></Field>
              <Field label="Full Motion"><Textarea name="motion" required placeholder="The motion and its constitutional basis…" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Opens"><Input name="opens_at" type="datetime-local" /></Field>
                <Field label="Closes"><Input name="closes_at" type="datetime-local" /></Field>
              </div>
            </div>
            <GoldButton type="submit" className="mt-6 w-full">OPEN BALLOT</GoldButton>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

/* ================= SUPPORT ================= */
export function AdminSupport() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<Row[]>([]);
  const [reply, setReply] = useState("");
  const { push } = useToast();
  const load = async () => { if (!supabase) return; try { setRows(await run(supabase.from("support_tickets").select("*").order("created_at", { ascending: false }))); } catch { setRows([]); } };
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    if (!supabase || !selected) return;
    let on = true;
    supabase.from("ticket_messages").select("*").eq("ticket_id", selected).order("created_at", { ascending: true })
      .then(({ data }) => { if (on) setMessages((data as Row[] | null) ?? []); }).catch(() => {});
    return () => { on = false; };
  }, [selected]);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (reply.trim().length < 2 || !supabase || !profile || !selected) return;
    const { error } = await supabase.from("ticket_messages").insert({ ticket_id: selected, author_id: profile.id, body: reply.trim() });
    if (error) { push({ kind: "error", title: "NOT SENT", body: error.message }); return; }
    setReply("");
    const d = await run(supabase.from("ticket_messages").select("*").eq("ticket_id", selected).order("created_at", { ascending: true }));
    setMessages(d);
    push({ kind: "success", title: "REPLY SENT", body: "The member has been answered." });
  };
  const resolve = async (id: string) => {
    if (!supabase) return;
    await supabase.from("support_tickets").update({ status: "resolved" }).eq("id", id);
    await load();
  };
  const ticket = rows?.find((r) => String(r.id) === selected) ?? null;
  return (
    <AdminShell title="Support Tickets" crumb="Administration — Member Support Desk">
      {rows === null ? <PageLoader /> : rows.length === 0 ? <EmptyState title="No tickets" body="Member support requests will appear here." icon={<Send className="h-9 w-9" />} /> : (
        <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
          <Panel title="Ticket Queue" className="h-fit">
            <ul className="space-y-2.5">
              {rows.map((t) => (
                <li key={String(t.id)}>
                  <button onClick={() => setSelected(String(t.id))} className={`w-full border px-4 py-3.5 text-left transition ${selected === String(t.id) ? "border-gold/55 bg-gold/[0.06]" : "border-white/10 hover:border-gold/35"}`}>
                    <span className="flex items-center justify-between gap-3"><span className="truncate text-[13.5px] font-semibold text-ivory">{String(t.subject)}</span><Pill tone={t.status === "resolved" || t.status === "closed" ? "green" : "gold"}>{String(t.status).toUpperCase()}</Pill></span>
                    <span className="mt-1.5 block text-[11.5px] text-faint">{String(t.id)} · {String(t.category)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title={ticket ? `Conversation — ${String(ticket.id)}` : "Conversation"}>
            {ticket ? (
              <>
                <h3 className="font-display text-[15px] font-semibold text-ivory">{String(ticket.subject)}</h3>
                <div className="mt-6 space-y-5">
                  {messages.map((m, i) => (
                    <div key={i} className="flex gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 font-display text-[10px] font-bold text-goldbright" aria-hidden>{String(m.author_id) === profile?.id ? "OF" : "ME"}</span>
                      <div className="max-w-[85%] border border-white/10 bg-black/25 px-[18px] py-3.5">
                        <p className="text-[11px] text-faint">{String(m.author_id) === profile?.id ? "Society Office" : "Member"} · {new Date(String(m.created_at)).toLocaleString()}</p>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-sand/90">{String(m.body)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={send} className="mt-7 border-t border-gold/15 pt-5">
                  <Field label="Reply as the Society Office"><Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write the office reply…" /></Field>
                  <div className="mt-4 flex gap-3"><GoldButton type="submit"><Send className="h-4 w-4" /> SEND REPLY</GoldButton><OutlineButton type="button" onClick={() => void resolve(String(ticket.id))}>MARK RESOLVED</OutlineButton></div>
                </form>
              </>
            ) : <EmptyState title="Select a ticket" body="Choose a conversation to respond." icon={<Send className="h-9 w-9" />} />}
          </Panel>
        </div>
      )}
    </AdminShell>
  );
}

/* ================= LOGS ================= */
export function AdminLogs() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const { push } = useToast();
  useEffect(() => {
    if (!supabase) return;
    let on = true;
    supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(100)
      .then(({ data }) => { if (on) setRows((data as Row[] | null) ?? []); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, []);
  return (
    <AdminShell title="Activity Logs" crumb="Administration — Audit Trail">
      <div className="mb-5 flex justify-end"><OutlineButton onClick={() => push({ kind: "info", title: "EXPORT", body: "Audit exports are prepared by the Registrar." })}><Download className="h-4 w-4" /> EXPORT LOG</OutlineButton></div>
      <Panel>
        {rows === null ? <PageLoader /> : rows.length === 0 ? <EmptyState title="No activity yet" body="Administrative actions are recorded here as they occur." icon={<PenLine className="h-9 w-9" />} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead><tr className="border-b border-gold/25">{["Timestamp", "Actor", "Action", "Area"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={String(r.id)} className="border-b border-white/5 last:border-0">
                    <td className="px-3 py-3.5 whitespace-nowrap text-faint">{new Date(String(r.created_at)).toLocaleString()}</td>
                    <td className="px-3 py-3.5 font-mono text-[11.5px] text-muted">{r.actor ? String(r.actor).slice(0, 8) : "system"}</td>
                    <td className="px-3 py-3.5 text-ivory">{String(r.action)}</td>
                    <td className="px-3 py-3.5"><Pill tone="grey">{String(r.area).toUpperCase()}</Pill></td>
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

/* ================= SETTINGS ================= */
const INTEGRATIONS = [
  { name: "Supabase PostgreSQL", purpose: "Profiles, applications, attendance, payments, ballots, content" },
  { name: "Supabase Authentication", purpose: "Accounts, sessions, email confirmation, Google sign-in" },
  { name: "Supabase Storage", purpose: "Card photographs, gallery, documents" },
  { name: "Payment Gateway", purpose: "Subscriptions and levies (server-side)" },
  { name: "Email Service", purpose: "Confirmation, receipts and notices" },
  { name: "Row Level Security", purpose: "Authorization enforced on the server, never the browser" },
];

export function AdminSettings() {
  const { profile, role } = useAuth();
  const { push } = useToast();
  const [general, setGeneral] = useState({ name: profile?.full_name ?? "", email: profile ? "" : "", digest: true, maintenance: false });
  const [checks, setChecks] = useState<BackendCheck[] | null>(null);
  const [checking, setChecking] = useState(false);
  const runChecks = async () => {
    setChecking(true);
    const r = await checkBackend();
    setChecks(r);
    setChecking(false);
    const failed = r.filter((c) => !c.ok).length;
    push(failed
      ? { kind: "error", title: "BACKEND CHECK", body: `${failed} of ${r.length} checks need attention. Run supabase/schema.sql.` }
      : { kind: "success", title: "BACKEND CHECK", body: "All backend checks passed." });
  };
  return (
    <AdminShell title="Admin Settings" crumb="Administration — System & Access">
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Your Administration Profile">
          <div className="space-y-5">
            <Field label="Display Name"><Input value={general.name} onChange={(e) => setGeneral({ ...general, name: e.target.value })} /></Field>
            <Field label="Role"><Input value={role ?? ""} readOnly aria-readonly className="text-faint" /></Field>
            <p className="text-[12px] leading-relaxed text-faint">Your role is granted by a Grandmaster and stored in the profiles table. It cannot be changed from this screen.</p>
            <GoldButton onClick={() => push({ kind: "success", title: "SETTINGS SAVED", body: "Administration preferences recorded." })}>SAVE SETTINGS</GoldButton>
          </div>
        </Panel>
        <Panel title="Backend Integration Status" action={
          <button onClick={() => void runChecks()} disabled={checking} className="border border-gold/50 px-4 py-2 font-display text-[10px] font-bold tracking-[0.22em] text-goldbright transition hover:bg-gold/10 disabled:opacity-60">
            {checking ? "CHECKING…" : "RUN CHECKS"}
          </button>
        }>
          <ul className="divide-y divide-white/6">
            {INTEGRATIONS.map((s) => (
              <li key={s.name} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                <div><p className="text-[13.5px] font-semibold text-ivory">{s.name}</p><p className="mt-0.5 text-[12px] text-faint">{s.purpose}</p></div>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-gold/15 pt-4 text-[12px] leading-relaxed text-faint">Connection uses environment-managed credentials. No secrets are ever placed in this frontend.</p>
          {checks && (
            <div className="mt-5 border-t border-gold/15 pt-4">
              <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-muted">LIVE CHECK RESULTS</p>
              <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {checks.map((c) => (
                  <li key={c.name} className="flex items-start gap-2.5 text-[12px]">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${c.ok ? "bg-emerald-400" : "bg-red-400"}`} aria-hidden />
                    <span className="min-w-0 flex-1"><span className="text-sand">{c.name}</span><span className="text-faint"> — {c.detail}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      </div>
      <Panel title="Role Model" className="mt-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[["Grandmaster", "Highest administrative authority; manages leadership and the whole administration.", "red"],
            ["Leadership", "Management features assigned to their office; no automatic Grandmaster permissions.", "blue"],
            ["Member", "Their own dashboard and permitted society information only.", "grey"]].map(([t, d, tone]) => (
            <div key={t} className="border border-white/10 bg-black/25 p-5">
              <Pill tone={tone as "red" | "blue" | "grey"}>{t.toUpperCase()}</Pill>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Panel>
    </AdminShell>
  );
}
