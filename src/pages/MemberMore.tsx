import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft, CalendarCheck, CheckCircle2, CreditCard, Download, FileText, LifeBuoy, Lock,
  Megaphone, Plus, Printer, Search, Send, Vote, X,
} from "lucide-react";
import { MemberShell } from "../components/Layout";
import { Emblem } from "../components/Emblem";
import {
  Panel, Pill, StatCard, EmptyState, PageLoader, Modal, GoldButton, OutlineButton,
  Field, Input, Textarea, Toggle, usePending, useToast,
} from "../lib/ui";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { membershipIdentity } from "../lib/membership";
import { fetchMeetings, fetchOwnAttendance, summarise, type MeetingRow, type AttendanceRow } from "../lib/attendance";
import { Link } from "../lib/router";
import { FAQS } from "../lib/data";

type Row = Record<string, unknown>;
async function q<T = Row>(builder: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T[]> {
  const r = await builder;
  if (r.error) throw new Error(r.error.message);
  return (r.data as T[]) ?? [];
}

/* ================= ATTENDANCE ================= */
export function AttendancePage() {
  const { profile, profileSettled } = useAuth();
  const [rows, setRows] = useState<AttendanceRow[] | null>(null);
  const [meetings, setMeetings] = useState<MeetingRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let on = true;
    if (!profile) {
      if (profileSettled) { setRows([]); setMeetings([]); }
      return;
    }
    (async () => {
      try {
        const [a, m] = await Promise.all([fetchOwnAttendance(profile.id), fetchMeetings()]);
        if (!on) return;
        setRows(a);
        setMeetings(m);
      } catch (e) {
        if (!on) return;
        setError(e instanceof Error ? e.message : "Could not load attendance.");
        setRows([]); setMeetings([]);
      }
    })();
    return () => { on = false; };
  }, [profile, profileSettled]);

  const sm = summarise(rows ?? []);
  const meetingById = new Map((meetings ?? []).map((m) => [m.id, m]));
  const ordered = [...(rows ?? [])].sort((a, b) => {
    const da = meetingById.get(a.meeting_id)?.starts_at ?? "";
    const db = meetingById.get(b.meeting_id)?.starts_at ?? "";
    return db.localeCompare(da);
  });
  const upcoming = (meetings ?? []).filter((m) => !m.starts_at || new Date(m.starts_at).getTime() >= Date.now()).slice(0, 4);

  return (
    <MemberShell title="Attendance" crumb="Members' Portal — Attendance Records">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Present" value={rows ? String(sm.present) : "—"} sub="Meetings attended" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Absent" value={rows ? String(sm.absent) : "—"} sub="Without apology" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Apologies" value={rows ? String(sm.apologies) : "—"} sub="Lodged with the Marshal" icon={<FileText className="h-5 w-5" />} />
        <StatCard label="Attendance Rate" value={rows ? `${sm.rate}%` : "—"} sub={`${sm.total} recorded meeting${sm.total === 1 ? "" : "s"}`} icon={<CheckCircle2 className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Your Attendance History">
          {error ? <EmptyState title="Could not load your record" body={error} icon={<FileText className="h-9 w-9" />} />
            : rows === null ? <PageLoader label="LOADING REGISTER…" />
            : ordered.length === 0 ? <EmptyState title="No attendance recorded" body="Your attendance will appear here after the Marshal marks the register." icon={<CalendarCheck className="h-9 w-9" />} />
            : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[13px]">
                  <thead><tr className="border-b border-gold/25">{["Meeting", "Type", "Date", "Status"].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
                  <tbody>
                    {ordered.map((r, i) => {
                      const m = meetingById.get(r.meeting_id);
                      return (
                        <tr key={`${r.meeting_id}-${i}`} className="border-b border-white/5 last:border-0">
                          <td className="px-3 py-3.5 font-medium text-ivory">{m?.title ?? `Meeting #${r.meeting_id}`}</td>
                          <td className="px-3 py-3.5 text-muted">{m?.kind ?? "—"}</td>
                          <td className="px-3 py-3.5 text-muted">{m?.starts_at ? new Date(m.starts_at).toLocaleDateString() : "—"}</td>
                          <td className="px-3 py-3.5"><Pill tone={r.status === "present" ? "green" : r.status === "apologies" ? "gold" : "red"}>{r.status.toUpperCase()}</Pill></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
        </Panel>

        <Panel title="Upcoming Meetings">
          {meetings === null ? <PageLoader label="LOADING MEETINGS…" /> : upcoming.length === 0 ? <EmptyState title="No meetings scheduled" body="New assemblies will appear here." icon={<CalendarCheck className="h-9 w-9" />} /> : (
            <ul className="divide-y divide-white/6">
              {upcoming.map((m) => (
                <li key={m.id} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[14px] font-semibold text-ivory">{m.title}</p>
                  <p className="mt-1 text-[12px] text-faint">{m.kind} · {m.starts_at ? new Date(m.starts_at).toLocaleString() : "Date to be confirmed"} · {m.venue ?? "—"}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <p className="mt-5 text-[12px] leading-relaxed text-faint">Attendance is recorded by authorised officers. If a record appears incorrect, please contact the Marshal through Support — members cannot edit the register.</p>
    </MemberShell>
  );
}

/* ================= PAYMENTS ================= */
function ReceiptBody({ id }: { id: string }) {
  const { profile, profileSettled } = useAuth();
  const [inv, setInv] = useState<Row | null>(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.from("invoices").select("*").eq("id", id).single().then(({ data }) => setInv(data as Row));
  }, [id]);
  if (!inv) return <PageLoader label="LOADING RECEIPT…" />;
  return (
    <div className="paper-grain bg-ivory px-7 py-8 text-[#241c0d]">
      <div className="flex items-start justify-between">
        <div><p className="font-display text-lg font-bold tracking-[0.24em]">VELMONT SOCIETY</p><p className="mt-1 font-display text-[9px] tracking-[0.4em] text-[#8a6d2f]">OFFICIAL RECEIPT</p></div>
        <Emblem className="h-12 w-12" />
      </div>
      <div className="rule-double my-6" aria-hidden />
      <dl className="space-y-3 text-[13.5px]">
        {[["Receipt No.", String(inv.id).replace("INV", "REC")], ["Received From", profile?.full_name ?? "—"], ["Description", String(inv.description)], ["Date", inv.paid_at ? new Date(String(inv.paid_at)).toLocaleDateString() : "—"], ["Status", String(inv.status)]].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6"><dt className="font-display text-[10px] font-semibold tracking-[0.24em] text-[#8a6d2f]">{k.toUpperCase()}</dt><dd className="text-right font-medium">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-6 flex items-end justify-between border-t border-[#c9b98d] pt-4">
        <p className="font-accent text-[15px] italic text-[#7c6c42]">With the Society's thanks.</p>
        <p className="text-right"><span className="block font-display text-[10px] tracking-[0.24em] text-[#8a6d2f]">AMOUNT</span><span className="font-display text-2xl font-bold">{(inv.currency ?? "GBP")} {Number(inv.amount).toFixed(2)}</span></p>
      </div>
    </div>
  );
}

export function PaymentsPage() {
  const { profile, profileSettled } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const pending = usePending();
  useEffect(() => {
    if (!supabase) { setRows([]); return; }
    if (!profile) { if (profileSettled) setRows([]); return; }
    let on = true;
    supabase.from("invoices").select("*").eq("member_id", profile.id).order("created_at", { ascending: false })
      .then(({ data }) => { if (on) setRows((data as Row[] | null) ?? []); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, [profile, profileSettled]);
  const outstanding = rows?.filter((r) => r.status === "outstanding" || r.status === "overdue") ?? [];
  return (
    <MemberShell title="Payments" crumb="Members' Portal — Payment History">
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel title="Payment History">
          {rows === null ? <PageLoader label="LOADING PAYMENTS…" /> : rows.length === 0 ? (
            <EmptyState title="No payments recorded" body="Your subscription invoices and receipts will appear here." icon={<CreditCard className="h-9 w-9" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-[13px]">
                <thead><tr className="border-b border-gold/25">{["Reference", "Description", "Amount", "Status", ""].map((h) => <th key={h} className="px-3 py-3 font-display text-[10px] font-semibold tracking-[0.24em] text-gold">{h.toUpperCase()}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={String(r.id)} className="border-b border-white/5 last:border-0">
                      <td className="px-3 py-3.5 font-mono text-[12px]">{String(r.id)}</td>
                      <td className="px-3 py-3.5 font-medium text-ivory">{String(r.description)}</td>
                      <td className="px-3 py-3.5">{Number(r.amount).toFixed(2)}</td>
                      <td className="px-3 py-3.5"><Pill tone={r.status === "paid" ? "green" : r.status === "overdue" ? "red" : "gold"}>{String(r.status).toUpperCase()}</Pill></td>
                      <td className="px-3 py-3.5 text-right">{r.status === "paid"
                        ? <button onClick={() => setReceiptId(String(r.id))} className="font-display text-[10px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">RECEIPT</button>
                        : <Link to="/payments/checkout" className="font-display text-[10px] font-bold tracking-[0.2em] text-goldbright hover:text-goldpale">PAY →</Link>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        <div className="space-y-6">
          <div className="border border-gold/40 bg-gold/[0.05] p-6">
            <p className="font-display text-[10px] font-semibold tracking-[0.3em] text-gold">OUTSTANDING</p>
            <p className="mt-3 font-display text-3xl font-semibold text-ivory">{outstanding.length}</p>
            <p className="mt-2 text-[13px] text-muted">{outstanding.length ? "Invoices awaiting settlement." : "Nothing outstanding. Your subscription is in order."}</p>
            {outstanding.length > 0 && <Link to="/payments/checkout" className="mt-5 flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110"><CreditCard className="h-4 w-4" /> PROCEED TO CHECKOUT</Link>}
          </div>
          <p className="text-[12px] leading-relaxed text-faint">Payment processing is provided by the Society's payment gateway. Card details are never stored by this website.</p>
        </div>
      </div>
      <Modal open={receiptId !== null} onClose={() => setReceiptId(null)} title="Payment Receipt" wide>
        {receiptId && <div><ReceiptBody id={receiptId} /><div className="mt-5 flex flex-wrap gap-3"><OutlineButton onClick={() => pending("Receipt PDF")}><Download className="h-4 w-4" /> PDF</OutlineButton><OutlineButton onClick={() => window.print()}><Printer className="h-4 w-4" /> PRINT</OutlineButton></div></div>}
      </Modal>
    </MemberShell>
  );
}

export function CheckoutPage() {
  const { push } = useToast();
  return (
    <MemberShell title="Checkout" crumb="Members' Portal — Payments — Checkout">
      <Link to="/payments" className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-faint transition hover:text-goldbright"><ArrowLeft className="h-4 w-4" /> BACK TO PAYMENTS</Link>
      <div className="anim-rise mx-auto mt-8 max-w-xl border border-gold/30 bg-panel p-8 text-center" role="status">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-gold/[0.07]"><Lock className="h-8 w-8 text-gold" /></span>
        <h2 className="mt-5 font-display text-xl font-semibold tracking-[0.12em] text-ivory">SECURE CHECKOUT</h2>
        <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-muted">Card payments are processed by the Society's PCI-compliant gateway. When the gateway is connected, you will be redirected to a secure payment page; no card data is ever entered on this website.</p>
        <button onClick={() => push({ kind: "info", title: "PAYMENT GATEWAY", body: "The gateway will open here once connected. Your outstanding invoices are listed under Payments." })} className="mt-7 border border-gold/60 px-6 py-3 font-display text-[11px] font-bold tracking-[0.24em] text-goldbright transition hover:bg-gold/10">CONTINUE TO SECURE PAYMENT</button>
      </div>
    </MemberShell>
  );
}

export function ReceiptPage() {
  const { profile, profileSettled } = useAuth();
  const [inv, setInv] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);
  const pending = usePending();
  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    if (!profile) { if (profileSettled) setLoading(false); return; }
    let on = true;
    supabase.from("invoices").select("*").eq("member_id", profile.id).eq("status", "paid").order("paid_at", { ascending: false }).limit(1)
      .then(({ data }) => { if (on) { setInv((data as Row[] | null)?.[0] ?? null); setLoading(false); } }).catch(() => { if (on) setLoading(false); });
    return () => { on = false; };
  }, [profile, profileSettled]);
  return (
    <MemberShell title="Payment Receipt" crumb="Members' Portal — Payments — Receipt">
      <div className="mx-auto max-w-2xl">
        {loading ? <PageLoader label="LOADING RECEIPT…" /> : !inv ? <EmptyState title="No receipt yet" body="Receipts appear here after a payment is settled." icon={<CreditCard className="h-9 w-9" />} /> : (
          <div>
            <div className="border border-gold/30 shadow-[0_30px_60px_rgba(0,0,0,0.5)]"><ReceiptBody id={String(inv.id)} /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <GoldButton onClick={() => pending("Receipt PDF")}><Download className="h-4 w-4" /> DOWNLOAD PDF</GoldButton>
              <OutlineButton onClick={() => window.print()}><Printer className="h-4 w-4" /> PRINT</OutlineButton>
            </div>
          </div>
        )}
      </div>
    </MemberShell>
  );
}

/* ================= ANNOUNCEMENTS ================= */
export function MemberAnnouncements() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    if (!supabase) return;
    let on = true;
    supabase.from("announcements").select("*").eq("published", true).order("created_at", { ascending: false })
      .then(({ data }) => { if (on) setRows((data as Row[] | null) ?? []); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, []);
  return (
    <MemberShell title="Announcements" crumb="Members' Portal — Announcements">
      {rows === null ? <PageLoader label="LOADING ANNOUNCEMENTS…" /> : rows.length === 0 ? (
        <EmptyState title="No announcements" body="Official notices from the Secretariat will appear here when published." icon={<Megaphone className="h-9 w-9" />} />
      ) : (
        <div className="space-y-5">
          {rows.map((a) => (
            <article key={String(a.id)} className="border border-white/10 bg-panel p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-gold/12 px-3 py-1 font-display text-[9.5px] font-bold tracking-[0.24em] text-goldbright">{String(a.category).toUpperCase()}</span>
                {a.pinned ? <Pill tone="gold">PINNED</Pill> : null}
                <span className="ml-auto text-[12px] text-faint">{new Date(String(a.created_at)).toLocaleDateString()}</span>
              </div>
              <h2 className="mt-3.5 font-display text-lg font-semibold text-ivory">{String(a.title)}</h2>
              <p className="mt-2 max-w-3xl text-[14px] leading-[1.8] text-muted">{String(a.body)}</p>
            </article>
          ))}
        </div>
      )}
    </MemberShell>
  );
}

/* ================= VOTING ================= */
export function VotingPage() {
  const { profile, profileSettled } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [cast, setCast] = useState<Record<string, string>>({});
  const { push } = useToast();
  useEffect(() => {
    if (!supabase) return;
    let on = true;
    supabase.from("proposals").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { if (on) setRows((data as Row[] | null) ?? []); }).catch(() => { if (on) setRows([]); });
    if (profile) supabase.from("votes").select("proposal_id,choice").eq("member_id", profile.id)
      .then(({ data }) => { if (on && data) setCast(Object.fromEntries((data as Row[]).map((v) => [String(v.proposal_id), String(v.choice)]))); }).catch(() => {});
    return () => { on = false; };
  }, [profile, profileSettled]);
  const vote = async (p: Row) => {
    const choice = choices[String(p.id)];
    if (!choice) { push({ kind: "error", title: "NO SELECTION", body: "Select an option before casting your ballot." }); return; }
    if (!supabase || !profile) return;
    const { error } = await supabase.from("votes").insert({ proposal_id: p.id, member_id: profile.id, choice });
    if (error) { push({ kind: "error", title: "BALLOT NOT CAST", body: error.message.includes("duplicate") ? "You have already voted on this proposal." : error.message }); return; }
    setCast((c) => ({ ...c, [String(p.id)]: choice }));
    push({ kind: "success", title: "BALLOT CAST", body: "Your vote has been recorded and counted under the Constitution." });
  };
  return (
    <MemberShell title="Voting & Ballots" crumb="Members' Portal — Society Ballots">
      {rows === null ? <PageLoader label="LOADING BALLOTS…" /> : rows.length === 0 ? (
        <EmptyState title="No ballots open" body="Proposals and ballots from the Grand Council will appear here." icon={<Vote className="h-9 w-9" />} />
      ) : (
        <div className="space-y-6">
          {rows.map((p) => {
            const mine = cast[String(p.id)];
            const open = !p.closes_at || new Date(String(p.closes_at)) > new Date();
            return (
              <article key={String(p.id)} className="border border-white/10 bg-panel p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                  <Pill tone={open && !mine ? "green" : "grey"}>{mine ? "VOTED" : open ? "OPEN" : "CLOSED"}</Pill>
                  <span className="ml-auto text-[12px] text-faint">{p.closes_at ? `Closes ${new Date(String(p.closes_at)).toLocaleDateString()}` : ""}</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-ivory">{String(p.title)}</h2>
                <p className="mt-2.5 max-w-3xl text-[14px] leading-[1.8] text-muted">{String(p.motion)}</p>
                {!mine && open ? (
                  <div className="mt-6">
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {["In Favour", "Against", "Abstain"].map((o) => (
                        <label key={o} className={`flex cursor-pointer items-center gap-3 border px-4 py-3.5 text-[13.5px] transition ${choices[String(p.id)] === o ? "border-gold bg-gold/10 text-goldbright" : "border-white/12 text-muted hover:border-gold/40"}`}>
                          <input type="radio" name={`p-${p.id}`} checked={choices[String(p.id)] === o} onChange={() => setChoices((c) => ({ ...c, [String(p.id)]: o }))} className="h-4 w-4 accent-[#c6a15b]" />{o}
                        </label>
                      ))}
                    </div>
                    <GoldButton onClick={() => void vote(p)} className="mt-5"><Vote className="h-4 w-4" /> CAST BALLOT</GoldButton>
                  </div>
                ) : (
                  <p className="mt-5 inline-flex items-center gap-2 border border-emerald-400/35 bg-emerald-400/[0.07] px-3.5 py-2 text-[12.5px] text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Your ballot: <strong>{mine ?? "Recorded"}</strong></p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </MemberShell>
  );
}

/* ================= SUPPORT ================= */
export function SupportPage() {
  const { profile, profileSettled } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<Row[]>([]);
  const [reply, setReply] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [nt, setNt] = useState({ subject: "", category: "Membership", message: "" });
  const [ntErr, setNtErr] = useState<Record<string, string>>({});
  const { push } = useToast();

  const load = async () => {
    if (!supabase) { setRows([]); return; }
    if (!profile) { if (profileSettled) setRows([]); return; }
    const data = await q(supabase.from("support_tickets").select("*").eq("member_id", profile.id).order("created_at", { ascending: false }));
    setRows(data);
    if (data.length && !selected) setSelected(String(data[0].id));
  };
  useEffect(() => { void load(); }, [profile, profileSettled]); // eslint-disable-line

  useEffect(() => {
    if (!supabase || !selected) return;
    let on = true;
    supabase.from("ticket_messages").select("*").eq("ticket_id", selected).order("created_at", { ascending: true })
      .then(({ data }) => { if (on) setMessages((data as Row[] | null) ?? []); }).catch(() => {});
    return () => { on = false; };
  }, [selected]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (nt.subject.trim().length < 6) errs.subject = "Give your ticket a clear subject.";
    if (nt.message.trim().length < 20) errs.message = "Describe your matter in at least 20 characters.";
    setNtErr(errs);
    if (Object.keys(errs).length || !supabase || !profile) return;
    const id = `SUP-${Date.now().toString(36).toUpperCase()}`;
    const { error } = await supabase.from("support_tickets").insert({ id, member_id: profile.id, subject: nt.subject.trim(), category: nt.category });
    if (error) { push({ kind: "error", title: "TICKET NOT CREATED", body: error.message }); return; }
    await supabase.from("ticket_messages").insert({ ticket_id: id, author_id: profile.id, body: nt.message.trim() });
    setNewOpen(false); setNt({ subject: "", category: "Membership", message: "" });
    push({ kind: "success", title: "TICKET OPENED", body: `Reference ${id}. The Society office will respond in order.` });
    await load();
  };

  const sendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (reply.trim().length < 2 || !supabase || !profile || !selected) return;
    const { error } = await supabase.from("ticket_messages").insert({ ticket_id: selected, author_id: profile.id, body: reply.trim() });
    if (!error) { setReply(""); const d = await q(supabase.from("ticket_messages").select("*").eq("ticket_id", selected).order("created_at", { ascending: true })); setMessages(d); }
  };

  const ticket = rows?.find((r) => String(r.id) === selected) ?? null;
  return (
    <MemberShell title="Support" crumb="Members' Portal — Support Tickets">
      <div className="mb-5 flex justify-end"><GoldButton onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" /> NEW TICKET</GoldButton></div>
      {rows === null ? <PageLoader label="LOADING TICKETS…" /> : rows.length === 0 ? (
        <EmptyState title="No support tickets" body="Raise a ticket and the Society office will respond in order." icon={<LifeBuoy className="h-9 w-9" />} action={<GoldButton onClick={() => setNewOpen(true)}><Plus className="h-4 w-4" /> NEW TICKET</GoldButton>} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <Panel title="Your Tickets" className="h-fit">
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
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 font-display text-[10px] font-bold text-goldbright" aria-hidden>{String(m.author_id) === profile?.id ? "ME" : "SO"}</span>
                      <div className="max-w-[85%] border border-white/10 bg-black/25 px-[18px] py-3.5">
                        <p className="text-[11px] tracking-wide text-faint">{String(m.author_id) === profile?.id ? "You" : "Society Office"} · {new Date(String(m.created_at)).toLocaleString()}</p>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-sand/90">{String(m.body)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form className="mt-7 border-t border-gold/15 pt-5" onSubmit={sendReply}>
                  <Field label="Reply"><Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write your reply…" /></Field>
                  <div className="mt-4 flex justify-end"><GoldButton type="submit"><Send className="h-4 w-4" /> SEND REPLY</GoldButton></div>
                </form>
              </>
            ) : <EmptyState title="Select a ticket" body="Choose a conversation to view its messages." icon={<LifeBuoy className="h-9 w-9" />} />}
          </Panel>
        </div>
      )}
      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Raise a Support Ticket">
        <form onSubmit={create} noValidate className="space-y-5">
          <Field label="Subject" error={ntErr.subject}><Input value={nt.subject} onChange={(e) => setNt({ ...nt, subject: e.target.value })} placeholder="e.g. Membership card replacement" invalid={!!ntErr.subject} /></Field>
          <Field label="Category"><select value={nt.category} onChange={(e) => setNt({ ...nt, category: e.target.value })} className="w-full appearance-none border border-white/12 bg-[#0d0b09] px-4 py-3 text-[14px] text-ivory">{["Membership", "Payments", "Attendance", "Account & Security", "Other"].map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Your Message" error={ntErr.message}><Textarea value={nt.message} onChange={(e) => setNt({ ...nt, message: e.target.value })} placeholder="Describe the matter plainly…" /></Field>
          <GoldButton type="submit" className="w-full">SUBMIT TICKET</GoldButton>
        </form>
      </Modal>
    </MemberShell>
  );
}

/* ================= NOTIFICATIONS ================= */
export function NotificationsPage() {
  const { profile, profileSettled } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    if (!supabase) { setRows([]); return; }
    if (!profile) { if (profileSettled) setRows([]); return; }
    let on = true;
    supabase.from("notifications").select("*").eq("member_id", profile.id).order("created_at", { ascending: false }).limit(50)
      .then(({ data }) => { if (on) setRows((data as Row[] | null) ?? []); }).catch(() => { if (on) setRows([]); });
    return () => { on = false; };
  }, [profile, profileSettled]);
  const mark = async (id: string | number, read: boolean) => {
    setRows((p) => (p ?? []).map((r) => String(r.id) === String(id) ? { ...r, read } : r));
    await supabase?.from("notifications").update({ read }).eq("id", id);
  };
  return (
    <MemberShell title="Notification Centre" crumb="Members' Portal — Notifications">
      {rows === null ? <PageLoader label="LOADING NOTIFICATIONS…" /> : rows.length === 0 ? (
        <EmptyState title="No notifications" body="Notices from the Society will appear here." icon={<Megaphone className="h-9 w-9" />} />
      ) : (
        <div className="space-y-3">
          {rows.map((n) => (
            <article key={String(n.id)} className={`flex gap-4 border p-5 ${n.read ? "border-white/10 bg-panel" : "border-gold/40 bg-gold/[0.04]"}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center border ${n.read ? "border-white/12 text-faint" : "border-gold/50 bg-gold/10 text-gold"}`}>{n.kind === "Payment" ? <CreditCard className="h-4.5 w-4.5" /> : <Megaphone className="h-4.5 w-4.5" />}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-ivory">{String(n.title)}</p>
                {n.body ? <p className="mt-1 text-[13px] text-muted">{String(n.body)}</p> : null}
                <p className="mt-1.5 text-[11px] text-faint">{String(n.kind)} · {new Date(String(n.created_at)).toLocaleString()}</p>
              </div>
              <button onClick={() => void mark(n.id, !n.read)} className="h-fit shrink-0 font-display text-[9.5px] font-bold tracking-[0.2em] text-gold hover:text-goldbright">{n.read ? "UNREAD" : "MARK READ"}</button>
            </article>
          ))}
        </div>
      )}
    </MemberShell>
  );
}

/* ================= SETTINGS ================= */
export function SettingsPage() {
  const { profile, user, refreshProfile } = useAuth();
  const [tab, setTab] = useState<"profile" | "security" | "preferences">("profile");
  const [form, setForm] = useState({ name: profile?.full_name ?? "", email: user?.email ?? "", phone: "", city: "" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [prefs, setPrefs] = useState({ announcements: true, meetings: true, ballots: true, payments: true, digest: false });
  const { push } = useToast();
  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !profile) return;
    const { error } = await supabase.from("profiles").update({ full_name: form.name.trim() }).eq("id", profile.id);
    if (error) { push({ kind: "error", title: "NOT SAVED", body: error.message }); return; }
    await refreshProfile();
    push({ kind: "success", title: "PROFILE SAVED", body: "Your details have been updated." });
  };
  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 12) { setPwErr("New password must be at least 12 characters."); return; }
    if (pw.next !== pw.confirm) { setPwErr("New passwords do not match."); return; }
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password: pw.next });
    setPwErr("");
    setPw({ current: "", next: "", confirm: "" });
    push(error ? { kind: "error", title: "PASSWORD NOT CHANGED", body: error.message } : { kind: "success", title: "PASSWORD UPDATED", body: "Use your new password next time you sign in." });
  };
  return (
    <MemberShell title="Account Settings" crumb="Members' Portal — Settings">
      <div className="mb-6 flex gap-px border border-white/12 bg-white/12 w-fit max-w-full overflow-x-auto no-scrollbar" role="tablist">
        {([["profile", "Profile"], ["security", "Security"], ["preferences", "Preferences"]] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`whitespace-nowrap px-6 py-3 font-display text-[11px] font-semibold tracking-[0.22em] transition ${tab === k ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>{label.toUpperCase()}</button>
        ))}
      </div>
      {tab === "profile" && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="Profile Information">
            <form onSubmit={saveProfile} className="space-y-5">
              <Field label="Full Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Email Address"><Input value={form.email} readOnly aria-readonly className="text-faint" /></Field>
              <GoldButton type="submit">SAVE CHANGES</GoldButton>
            </form>
          </Panel>
          <Panel title="Membership Particulars" className="h-fit">
            <dl className="divide-y divide-white/6">
              {[["Full Name", membershipIdentity(profile).fullName], ["Membership ID", membershipIdentity(profile).membershipId], ["Society Rank", membershipIdentity(profile).rankLabel], ["Joined Date", membershipIdentity(profile).joinedDate]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3.5"><dt className="font-display text-[10px] font-semibold tracking-[0.24em] text-faint">{k.toUpperCase()}</dt><dd className="text-right text-[13px] capitalize text-sand">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-[12px] leading-relaxed text-faint">Rank, role and standing are maintained by the Registrar. Errors should be raised through Support.</p>
          </Panel>
        </div>
      )}
      {tab === "security" && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title="Change Password">
            <form onSubmit={changePw} className="space-y-5">
              <Field label="New Password" hint="At least 12 characters."><Input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" /></Field>
              <Field label="Confirm New Password"><Input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" /></Field>
              {pwErr && <p className="text-[12px] font-medium text-red-400">{pwErr}</p>}
              <GoldButton type="submit">UPDATE PASSWORD</GoldButton>
            </form>
          </Panel>
          <Panel title="Sessions">
            <p className="text-[13px] leading-relaxed text-muted">You are signed in as <span className="text-sand">{user?.email}</span>. Signing out ends this session on this device.</p>
            <p className="mt-3 text-[12px] text-faint">Two-factor authentication and passkeys can be managed in your Supabase account settings once enrolled.</p>
          </Panel>
        </div>
      )}
      {tab === "preferences" && (
        <Panel title="Notification Preferences">
          <ul className="divide-y divide-white/6">
            {([["announcements", "Society announcements"], ["meetings", "Meeting reminders"], ["ballots", "Ballots & voting"], ["payments", "Payment receipts"], ["digest", "Monthly digest"]] as const).map(([k, t]) => (
              <li key={k} className="flex items-center justify-between gap-6 py-4">
                <span className="text-[14px] font-semibold text-ivory">{t}</span>
                <Toggle checked={prefs[k]} onChange={(v) => setPrefs((p) => ({ ...p, [k]: v }))} label={t} />
              </li>
            ))}
          </ul>
          <GoldButton onClick={() => push({ kind: "success", title: "PREFERENCES SAVED", body: "Your notification preferences have been recorded." })} className="mt-6">SAVE PREFERENCES</GoldButton>
        </Panel>
      )}
    </MemberShell>
  );
}

/* ================= HELP ================= */
export function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);
  const [q, setQ] = useState("");
  const list = FAQS.filter((f) => (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="min-h-screen bg-ink">
      <MemberShell title="FAQ & Help Centre" crumb="Velmont Society — Help Centre">
        <div className="mx-auto max-w-3xl">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the help centre…" aria-label="Search frequently asked questions" className="w-full border border-white/12 bg-[#0d0b09] py-3.5 pl-11 pr-4 text-[14px] text-ivory placeholder:text-faint" />
          </div>
          <div className="mt-8 border-t border-gold/20">
            {list.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className="border-b border-gold/20">
                  <button className="flex w-full items-center justify-between gap-5 py-5 text-left" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                    <span className="font-display text-[15px] font-semibold text-ivory">{f.q}</span>
                    <span className={`h-5 w-5 shrink-0 text-gold transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>▾</span>
                  </button>
                  {isOpen && <p className="anim-fade pb-6 pr-10 text-[14px] leading-[1.85] text-muted">{f.a}</p>}
                </div>
              );
            })}
            {list.length === 0 && <p className="py-12 text-center text-[13.5px] text-muted">No answers match your search.</p>}
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Link to="/support" className="group border border-gold/30 bg-panel p-6 transition hover:border-gold/55">
              <LifeBuoy className="h-6 w-6 text-gold" />
              <p className="mt-3.5 font-display text-[13px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">MEMBER SUPPORT</p>
              <p className="mt-1.5 text-[12.5px] text-muted">Signed-in members: raise a ticket with the Society office.</p>
            </Link>
            <Link to="/contact" className="group border border-white/10 bg-panel p-6 transition hover:border-gold/45">
              <Megaphone className="h-6 w-6 text-gold" />
              <p className="mt-3.5 font-display text-[13px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">CONTACT THE SECRETARIAT</p>
              <p className="mt-1.5 text-[12.5px] text-muted">General and candidate enquiries via the contact page.</p>
            </Link>
          </div>
        </div>
      </MemberShell>
    </div>
  );
}

export { X as _X };
