import { useState } from "react";
import {
  ArrowRight, Award, CalendarCheck, CalendarDays, CreditCard, Download, IdCard, LifeBuoy,
  Megaphone, RefreshCw, Upload, Vote, BadgeCheck, Clock3, MapPin,
} from "lucide-react";
import { MemberShell } from "../components/Layout";
import { Emblem, RankBadge } from "../components/Emblem";
import { Panel, Pill, ProgressBar, SampleTag, StatCard, PendingNotice, usePending, GoldButton, OutlineButton } from "../lib/ui";
import { Link } from "../lib/router";
import {
  SAMPLE_MEETINGS, SAMPLE_PAYMENTS, SAMPLE_AWARDS, SAMPLE_PROMOTIONS,
  SAMPLE_TICKETS, ANNOUNCEMENTS, MOTTO,
} from "../lib/data";

/* ================= DIGITAL MEMBERSHIP CARD ================= */
export function MembershipCardVisual({ flipped }: { flipped: boolean }) {
  return (
    <div className={`card-flip mx-auto w-full max-w-[560px] ${flipped ? "flipped" : ""}`} aria-label={flipped ? "Membership card, back" : "Membership card, front"}>
      <div className="card-flip-inner relative aspect-[1.586/1] w-full">
        {/* FRONT */}
        <div className="card-face card-front-bg absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border border-gold/60 p-5 shadow-[0_35px_70px_rgba(0,0,0,0.65)] sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-14 opacity-[0.13]" aria-hidden><Emblem className="h-56 w-56" /></div>
          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Emblem className="h-11 w-11 sm:h-13 sm:w-13" />
              <div className="leading-tight">
                <p className="font-display text-[15px] font-bold tracking-[0.28em] text-ivory sm:text-[17px]">VELMONT</p>
                <p className="font-display text-[8px] font-medium tracking-[0.55em] text-gold">SOCIETY</p>
              </div>
            </div>
            <span className="border border-gold/50 bg-black/40 px-2.5 py-1 font-display text-[8.5px] font-bold tracking-[0.3em] text-goldbright">MEMBER</span>
          </div>
          <div className="relative flex items-end gap-4 sm:gap-5">
            <div className="flex h-[86px] w-[68px] shrink-0 flex-col items-center justify-center border border-gold/40 bg-black/45 text-center sm:h-[104px] sm:w-[82px]" aria-label="Member photograph placeholder">
              <span className="font-display text-lg text-gold/70">AM</span>
              <span className="mt-1 px-1 text-[6.5px] tracking-[0.18em] text-faint">PHOTOGRAPH<br />PLACEHOLDER</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[8.5px] tracking-[0.34em] text-gold">MEMBER NAME</p>
              <p className="foil-text truncate font-display text-[17px] font-bold tracking-[0.1em] sm:text-[21px]">A. MEMBER (SAMPLE)</p>
              <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
                <div><p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">MEMBERSHIP ID</p><p className="mt-0.5 font-mono text-[11px] tracking-wider text-ivory sm:text-[12px]">VLM-0000-SAMPLE</p></div>
                <div><p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">MEMBER SINCE</p><p className="mt-0.5 text-[11px] text-ivory sm:text-[12px]">— (Sample)</p></div>
              </div>
            </div>
            <div className="hidden shrink-0 text-center sm:block">
              <RankBadge rank="knight" className="h-[74px] w-[74px]" />
              <p className="mt-1 font-display text-[8px] font-bold tracking-[0.3em] text-goldbright">KNIGHT</p>
            </div>
          </div>
          <div className="relative flex items-center justify-between border-t border-gold/25 pt-3">
            <p className="font-accent text-[11px] italic text-goldpale/75 sm:text-[12px]">“Honour Is Earned.”</p>
            <div className="flex items-center gap-2" aria-hidden>
              <span className="gold-sheen h-[18px] w-[26px] rounded-[3px] opacity-90" />
              <span className="font-mono text-[9px] tracking-[0.2em] text-faint">EST · VLM</span>
            </div>
          </div>
        </div>
        {/* BACK */}
        <div className="card-face card-face-back card-back-bg absolute inset-0 flex flex-col overflow-hidden rounded-[18px] border border-gold/60 shadow-[0_35px_70px_rgba(0,0,0,0.65)]">
          <div className="h-9 w-full bg-black sm:h-11" aria-hidden />
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div className="grid grid-cols-[1fr_auto] gap-4">
              <div>
                <p className="font-display text-[8px] tracking-[0.32em] text-gold">CONDITIONS OF ISSUE</p>
                <p className="mt-2 max-w-[300px] text-[9.5px] leading-relaxed text-muted sm:text-[10.5px]">This card is issued by the Velmont Society to the named member only. It remains the property of the Society, is not transferable, and must be surrendered on demand or upon cessation of membership. Digital validity is confirmed by the live register.</p>
                <p className="mt-3 font-accent text-[11.5px] italic leading-snug text-goldpale/80 sm:text-[12.5px]">“{MOTTO}”</p>
              </div>
              <div className="flex flex-col items-center" aria-hidden>
                <div className="flex h-[64px] w-[64px] items-end gap-[2px] border border-white/15 bg-white/[0.03] p-1.5 sm:h-[76px] sm:w-[76px]">
                  {[3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1].map((h, i) => <span key={i} className="flex-1 bg-sand/70" style={{ height: `${30 + h * 20}%` }} />)}
                </div>
                <span className="mt-1.5 text-[6.5px] tracking-[0.24em] text-faint">QR — PLACEHOLDER</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-gold/25 pt-3.5">
              <div>
                <div className="h-6 border-b border-dashed border-gold/40 sm:h-7" aria-hidden />
                <p className="mt-1.5 flex justify-between text-[7.5px] tracking-[0.2em] text-faint"><span>MEMBER'S SIGNATURE</span><span>(PLACEHOLDER)</span></p>
              </div>
              <div>
                <p className="font-accent text-[15px] italic leading-none text-goldpale/70 sm:text-[17px]">Registrar</p>
                <div className="mt-1 h-px bg-gold/40" aria-hidden />
                <p className="mt-1.5 flex justify-between text-[7.5px] tracking-[0.2em] text-faint"><span>FOR THE SOCIETY</span><span>(PLACEHOLDER)</span></p>
              </div>
            </div>
            <p className="text-center font-display text-[7px] tracking-[0.34em] text-faint">IF FOUND, PLEASE RETURN TO THE SECRETARIAT · VELMONT SOCIETY · [CONTACT — PLACEHOLDER]</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MembershipCardPage() {
  const [flipped, setFlipped] = useState(false);
  const pending = usePending();
  return (
    <MemberShell title="Membership Card" crumb="Members' Portal — Digital Membership Card">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <SampleTag>Sample Card — Interface State</SampleTag>
        <Pill tone="grey">Live verification pending backend</Pill>
      </div>
      <div className="grid gap-8 xl:grid-cols-[1.15fr_1fr]">
        <div>
          <MembershipCardVisual flipped={flipped} />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <OutlineButton onClick={() => setFlipped(!flipped)}><RefreshCw className="h-4 w-4" /> {flipped ? "VIEW FRONT" : "VIEW BACK"}</OutlineButton>
            <GoldButton onClick={() => pending("PDF card download")}><Download className="h-4 w-4" /> DOWNLOAD PDF</GoldButton>
          </div>
          <PendingNotice className="mt-6">PDF generation, QR verification and photo upload will be served by the backend (Supabase Storage). Downloads are marked as awaiting integration; the card above is a visual sample and carries no validity.</PendingNotice>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button onClick={() => pending("Photograph update")} className="flex items-center gap-3 border border-white/12 bg-panel px-5 py-4 text-left transition hover:border-gold/45">
              <Upload className="h-5 w-5 shrink-0 text-gold" />
              <span><span className="block font-display text-[11px] font-semibold tracking-[0.2em] text-ivory">UPDATE PHOTOGRAPH</span><span className="mt-0.5 block text-[12px] text-faint">Upload activates with member storage.</span></span>
            </button>
            <button onClick={() => pending("Replacement card request")} className="flex items-center gap-3 border border-white/12 bg-panel px-5 py-4 text-left transition hover:border-gold/45">
              <IdCard className="h-5 w-5 shrink-0 text-gold" />
              <span><span className="block font-display text-[11px] font-semibold tracking-[0.2em] text-ivory">REQUEST REPLACEMENT</span><span className="mt-0.5 block text-[12px] text-faint">Raises a request with the Registrar.</span></span>
            </button>
          </div>
        </div>
        <Panel title="Card Particulars">
          <dl className="divide-y divide-white/6">
            {[
              ["Member", "A. Member (Sample Profile)"], ["Membership ID", "VLM-0000-SAMPLE"], ["Current Rank", "Knight — Rank III"],
              ["Member Since", "— (sample date)"], ["Card Issued", "— (sample)"], ["Card Status", "Active (sample state)"], ["Verification", "Pending live register connection"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-6 py-3.5">
                <dt className="font-display text-[10px] font-semibold tracking-[0.26em] text-faint">{k.toUpperCase()}</dt>
                <dd className="text-right text-[13.5px] font-medium text-sand">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-start gap-3 border border-gold/25 bg-gold/[0.05] p-4">
            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <p className="text-[12.5px] leading-relaxed text-muted">At assemblies, present this card (digital or printed) to the Marshal. In the live system the QR code resolves against the Society register; a screenshot alone will not verify.</p>
          </div>
        </Panel>
      </div>
    </MemberShell>
  );
}

/* ================= MEMBER DASHBOARD ================= */
export function MemberDashboard() {
  const pending = usePending();
  return (
    <MemberShell title="Dashboard" crumb="Members' Portal — Overview">
      {/* Welcome */}
      <div className="relative overflow-hidden border border-gold/25 bg-panel">
        <div className="dark-grain absolute inset-0" aria-hidden />
        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <span className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-full border border-gold/55 bg-gold/[0.07] font-display text-xl font-bold text-goldbright" aria-hidden>AM</span>
            <div>
              <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-gold">WELCOME BACK</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-ivory sm:text-[28px]">A. Member <span className="text-base font-medium text-faint">(Sample Profile)</span></h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
                <span className="font-mono tracking-wider">VLM-0000-SAMPLE</span><span aria-hidden className="text-gold">·</span>
                <span>Member since — (sample)</span><span aria-hidden className="text-gold">·</span>
                <Pill tone="green">GOOD STANDING (SAMPLE)</Pill>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 lg:ml-auto">
            <div className="text-center">
              <RankBadge rank="knight" className="mx-auto h-20 w-20" />
              <p className="mt-1 font-display text-[9px] font-bold tracking-[0.3em] text-goldbright">KNIGHT · III</p>
            </div>
            <div className="hidden h-16 w-px bg-gold/20 sm:block" aria-hidden />
            <div className="hidden sm:block">
              <p className="font-display text-[9px] tracking-[0.3em] text-faint">NEXT RANK</p>
              <p className="mt-1 font-display text-[15px] font-semibold tracking-[0.1em] text-ivory">GRANDMASTER</p>
              <p className="mt-1 max-w-[190px] text-[11.5px] leading-relaxed text-faint">Conferred by the Grand Council only. Criteria placeholder.</p>
            </div>
          </div>
        </div>
        <div className="relative border-t border-gold/15 bg-black/25 px-6 py-3 sm:px-8">
          <SampleTag>Demonstration — every figure on this page is a labelled sample interface state</SampleTag>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Attendance Rate" value="86%" sub="Sample: 18 of 21 meetings attended" icon={<CalendarCheck className="h-5 w-5" />} />
        <StatCard label="Current Rank" value="Knight" sub="Rank III of IV — conferred by ceremony (sample)" icon={<Award className="h-5 w-5" />} />
        <StatCard label="Outstanding Balance" value="£0.00" sub="One sample invoice outstanding — see Payments" icon={<CreditCard className="h-5 w-5" />} />
        <StatCard label="Open Ballots" value="2" sub="Sample proposals awaiting your vote" icon={<Vote className="h-5 w-5" />} />
      </div>
      <div className="mt-4 border border-white/10 bg-panel px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-muted">ATTENDANCE STANDARD — SAMPLE PROGRESS</p>
          <p className="text-[11.5px] text-faint">Constitutional minimum placeholder: 75%</p>
        </div>
        <div className="mt-3"><ProgressBar value={86} /></div>
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { to: "/membership-card", icon: <IdCard className="h-5 w-5" />, t: "Membership Card", d: "View & download" },
          { to: "/payments", icon: <CreditCard className="h-5 w-5" />, t: "Payments", d: "History & invoices" },
          { to: "/voting", icon: <Vote className="h-5 w-5" />, t: "Voting", d: "2 open ballots (sample)" },
          { to: "/support", icon: <LifeBuoy className="h-5 w-5" />, t: "Support", d: "Raise a ticket" },
        ].map((a) => (
          <Link key={a.to} to={a.to} className="group border border-white/10 bg-panel px-5 py-5 transition hover:border-gold/45 hover:bg-gold/[0.04]">
            <span className="text-gold">{a.icon}</span>
            <p className="mt-3 font-display text-[12px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">{a.t.toUpperCase()}</p>
            <p className="mt-1 text-[12px] text-faint">{a.d}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {/* Upcoming meetings */}
        <Panel title="Upcoming Meetings" action={<Link to="/attendance" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">ALL RECORDS →</Link>}>
          <ul className="divide-y divide-white/6">
            {SAMPLE_MEETINGS.map((m) => (
              <li key={m.title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/35 bg-gold/[0.06] text-gold"><CalendarDays className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-ivory">{m.title}</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-faint">
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{m.date} · {m.time}</span>
                    <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{m.venue}</span>
                  </p>
                </div>
                <Pill tone="gold">{m.type}</Pill>
              </li>
            ))}
          </ul>
          <button onClick={() => pending("RSVP recording")} className="mt-5 font-display text-[10.5px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">CONFIRM ATTENDANCE (RSVP) →</button>
        </Panel>

        {/* Announcements */}
        <Panel title="Latest Announcements" action={<Link to="/member-announcements" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">VIEW ALL →</Link>}>
          <ul className="divide-y divide-white/6">
            {ANNOUNCEMENTS.slice(0, 3).map((a) => (
              <li key={a.id} className="py-4 first:pt-0 last:pb-0">
                <p className="flex items-center gap-2 text-[11px] tracking-[0.18em] text-faint"><Megaphone className="h-3.5 w-3.5 text-gold" />{a.category.toUpperCase()} · {a.date}</p>
                <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ivory">{a.title}</p>
                <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Awards */}
        <Panel title="Awards & Achievements" action={<SampleTag>Awards — Sample</SampleTag>}>
          {SAMPLE_AWARDS.length ? (
            <ul className="divide-y divide-white/6">
              {SAMPLE_AWARDS.map((a) => (
                <li key={a.title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-gold/[0.07] text-gold"><Award className="h-5 w-5" /></span>
                  <div>
                    <p className="text-[14px] font-semibold text-ivory">{a.title}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{a.citation}</p>
                    <p className="mt-1 text-[11px] tracking-wider text-faint">Conferred: {a.date}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-[13px] text-muted">No awards recorded.</p>}
          <p className="mt-4 border-t border-gold/15 pt-4 text-[12px] text-faint">Official awards appear here upon ratification and are mirrored in the <Link to="/hall-of-honour" className="text-goldbright underline underline-offset-2">Hall of Honour</Link>.</p>
        </Panel>

        {/* Promotion history + payments snapshot */}
        <div className="space-y-6">
          <Panel title="Promotion History">
            <ol className="relative border-l border-gold/25 pl-6">
              {SAMPLE_PROMOTIONS.map((p, i) => (
                <li key={i} className="relative pb-5 last:pb-0">
                  <span className="absolute -left-[29px] top-1 h-2 w-2 rotate-45 bg-gold" aria-hidden />
                  <p className="text-[13.5px] font-semibold text-ivory">{p.from} <ArrowRight className="inline h-3.5 w-3.5 text-gold" /> {p.to}</p>
                  <p className="mt-0.5 text-[12px] text-faint">{p.date} · {p.note}</p>
                </li>
              ))}
              <li className="relative">
                <span className="absolute -left-[29px] top-1 h-2 w-2 rotate-45 border border-gold/60" aria-hidden />
                <p className="text-[13.5px] font-semibold text-muted">Admitted as Aspirant</p>
                <p className="mt-0.5 text-[12px] text-faint">— · Sample record</p>
              </li>
            </ol>
          </Panel>
          <Panel title="Payments Snapshot" action={<Link to="/payments" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">FULL HISTORY →</Link>}>
            <ul className="divide-y divide-white/6">
              {SAMPLE_PAYMENTS.slice(0, 3).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-sand">{p.description}</p>
                    <p className="text-[11px] text-faint">{p.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-semibold text-ivory">{p.amount}</p>
                    <Pill tone={p.status.startsWith("Paid") ? "green" : "red"}>{p.status.toUpperCase()}</Pill>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Support">
            <ul className="divide-y divide-white/6">
              {SAMPLE_TICKETS.slice(0, 2).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0"><p className="truncate text-[13px] font-medium text-sand">{t.subject}</p><p className="text-[11px] text-faint">{t.id} · Updated {t.updated}</p></div>
                  <Pill tone={t.status === "Resolved" ? "green" : "gold"}>{t.status.toUpperCase()}</Pill>
                </li>
              ))}
            </ul>
            <Link to="/support" className="mt-4 inline-block font-display text-[10.5px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">OPEN SUPPORT →</Link>
          </Panel>
        </div>
      </div>
    </MemberShell>
  );
}
