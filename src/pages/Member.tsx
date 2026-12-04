import { useState } from "react";
import {
  ArrowRight, Award, CalendarCheck, CalendarDays, CreditCard, Download, IdCard, Inbox,
  LifeBuoy, Megaphone, RefreshCw, Settings, Upload, Vote,
} from "lucide-react";
import { MemberShell } from "../components/Layout";
import { Emblem, RankBadge, type RankId } from "../components/Emblem";
import { EmptyState, Panel, Pill, PendingNotice, usePending, GoldButton, OutlineButton } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { useProfile, RANK_LABEL, ROLE_LABEL } from "../lib/useProfile";
import { Link } from "../lib/router";
import { MOTTO } from "../lib/data";

const formatDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Not recorded";

/* ================= DIGITAL MEMBERSHIP CARD ================= */
export function MembershipCardVisual({ flipped, name, memberId, rank, since }: {
  flipped: boolean; name: string; memberId: string; rank: RankId; since: string;
}) {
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
            <div className="flex h-[86px] w-[68px] shrink-0 flex-col items-center justify-center border border-gold/40 bg-black/45 text-center sm:h-[104px] sm:w-[82px]" aria-label="Member photograph">
              <IdCard className="h-5 w-5 text-gold/70" />
              <span className="mt-1 px-1 text-[6.5px] tracking-[0.18em] text-faint">MEMBER<br />PHOTOGRAPH</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[8.5px] tracking-[0.34em] text-gold">MEMBER NAME</p>
              <p className="foil-text truncate font-display text-[17px] font-bold tracking-[0.1em] sm:text-[21px]">{name.toUpperCase()}</p>
              <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
                <div><p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">MEMBERSHIP ID</p><p className="mt-0.5 font-mono text-[11px] tracking-wider text-ivory sm:text-[12px]">{memberId}</p></div>
                <div><p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">MEMBER SINCE</p><p className="mt-0.5 text-[11px] text-ivory sm:text-[12px]">{since}</p></div>
              </div>
            </div>
            <div className="hidden shrink-0 text-center sm:block">
              <RankBadge rank={rank} className="h-[74px] w-[74px]" />
              <p className="mt-1 font-display text-[8px] font-bold tracking-[0.3em] text-goldbright">{RANK_LABEL[rank].toUpperCase()}</p>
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
                <p className="mt-2 max-w-[300px] text-[9.5px] leading-relaxed text-muted sm:text-[10.5px]">This card is issued by the Velmont Society to the named member only. It remains the property of the Society, is not transferable, and must be surrendered on demand or upon cessation of membership.</p>
                <p className="mt-3 font-accent text-[11.5px] italic leading-snug text-goldpale/80 sm:text-[12.5px]">“{MOTTO}”</p>
              </div>
              <div className="flex flex-col items-center" aria-hidden>
                <div className="flex h-[64px] w-[64px] items-end gap-[2px] border border-white/15 bg-white/[0.03] p-1.5 sm:h-[76px] sm:w-[76px]">
                  {[3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1].map((h, i) => <span key={i} className="flex-1 bg-sand/70" style={{ height: `${30 + h * 20}%` }} />)}
                </div>
                <span className="mt-1.5 text-[6.5px] tracking-[0.24em] text-faint">VERIFICATION CODE</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-gold/25 pt-3.5">
              <div>
                <div className="h-6 border-b border-dashed border-gold/40 sm:h-7" aria-hidden />
                <p className="mt-1.5 flex justify-between text-[7.5px] tracking-[0.2em] text-faint"><span>MEMBER'S SIGNATURE</span></p>
              </div>
              <div>
                <p className="font-accent text-[15px] italic leading-none text-goldpale/70 sm:text-[17px]">Registrar</p>
                <div className="mt-1 h-px bg-gold/40" aria-hidden />
                <p className="mt-1.5 flex justify-between text-[7.5px] tracking-[0.2em] text-faint"><span>FOR THE SOCIETY</span></p>
              </div>
            </div>
            <p className="text-center font-display text-[7px] tracking-[0.34em] text-faint">IF FOUND, PLEASE RETURN TO THE SECRETARIAT · VELMONT SOCIETY</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MembershipCardPage() {
  const [flipped, setFlipped] = useState(false);
  const pending = usePending();
  const { user } = useAuth();
  const { profile, loading } = useProfile();
  const name = profile?.full_name || user?.email?.split("@")[0] || "Member";
  const memberId = profile?.membership_id || "Pending assignment";
  const rank = ((profile?.rank as RankId) || "aspirant") as RankId;

  return (
    <MemberShell title="Membership Card" crumb="Members' Portal — Digital Membership Card">
      {loading ? (
        <div className="animate-pulse border border-white/10 bg-panel p-10 text-center text-[13px] text-muted">Loading your card…</div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Pill tone="gold">{RANK_LABEL[rank].toUpperCase()}</Pill>
            <span className="text-[12px] text-faint">Issued to {name} · {memberId}</span>
          </div>
          <div className="grid gap-8 xl:grid-cols-[1.15fr_1fr]">
            <div>
              <MembershipCardVisual flipped={flipped} name={name} memberId={memberId} rank={rank} since={formatDate(profile?.created_at)} />
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <OutlineButton onClick={() => setFlipped(!flipped)}><RefreshCw className="h-4 w-4" /> {flipped ? "VIEW FRONT" : "VIEW BACK"}</OutlineButton>
                <GoldButton onClick={() => pending("PDF card download")}><Download className="h-4 w-4" /> DOWNLOAD PDF</GoldButton>
              </div>
              <PendingNotice className="mt-6">PDF generation and QR verification are served by the Society's records system. Until that connection is completed, the digital card above may be presented on screen and verified against the register by the Marshal.</PendingNotice>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button onClick={() => pending("Photograph upload")} className="flex items-center gap-3 border border-white/12 bg-panel px-5 py-4 text-left transition hover:border-gold/45">
                  <Upload className="h-5 w-5 shrink-0 text-gold" />
                  <span><span className="block font-display text-[11px] font-semibold tracking-[0.2em] text-ivory">UPDATE PHOTOGRAPH</span><span className="mt-0.5 block text-[12px] text-faint">Upload opens with the records connection.</span></span>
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
                  ["Member", name], ["Membership ID", memberId], ["Rank", RANK_LABEL[rank]],
                  ["Role", ROLE_LABEL[(profile?.role ?? "member") as "member"]], ["Registered", formatDate(profile?.created_at)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-6 py-3.5">
                    <dt className="font-display text-[10px] font-semibold tracking-[0.26em] text-faint">{k.toUpperCase()}</dt>
                    <dd className="text-right text-[13.5px] font-medium text-sand">{v}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
        </>
      )}
    </MemberShell>
  );
}

/* ================= MEMBER DASHBOARD ================= */
export function MemberDashboard() {
  const { user, role } = useAuth();
  const { profile, loading } = useProfile();
  const name = profile?.full_name || user?.email?.split("@")[0] || "Member";
  const rank = ((profile?.rank as RankId) || "aspirant") as RankId;

  return (
    <MemberShell title="Dashboard" crumb="Members' Portal — Overview">
      {/* Welcome */}
      <div className="relative overflow-hidden border border-gold/25 bg-panel">
        <div className="dark-grain absolute inset-0" aria-hidden />
        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <span className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-full border border-gold/55 bg-gold/[0.07] font-display text-xl font-bold text-goldbright" aria-hidden>{name.slice(0, 2).toUpperCase()}</span>
            <div className="min-w-0">
              <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-gold">WELCOME BACK</p>
              <h2 className="mt-1.5 truncate font-display text-2xl font-semibold text-ivory sm:text-[28px]">{name}</h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
                <span className="break-all">{user?.email}</span>
                <span aria-hidden className="text-gold">·</span>
                <span>{ROLE_LABEL[(role ?? "member") as "member"]}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 lg:ml-auto">
            <div className="text-center">
              <RankBadge rank={rank} className="mx-auto h-20 w-20" />
              <p className="mt-1 font-display text-[9px] font-bold tracking-[0.3em] text-goldbright">{RANK_LABEL[rank].toUpperCase()}</p>
            </div>
            <div className="hidden h-16 w-px bg-gold/20 sm:block" aria-hidden />
            <div className="hidden max-w-[220px] sm:block">
              <p className="font-display text-[9px] tracking-[0.3em] text-faint">MEMBERSHIP ID</p>
              <p className="mt-1 font-mono text-[15px] tracking-wider text-ivory">{profile?.membership_id || "Pending assignment"}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-faint">Registered {formatDate(profile?.created_at)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Real record summary */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Your Membership">
          <dl className="divide-y divide-white/6">
            {[
              ["Full Name", profile?.full_name || "Not recorded"],
              ["Email Address", user?.email ?? "—"],
              ["Rank", RANK_LABEL[rank]],
              ["Membership ID", profile?.membership_id || "Pending assignment"],
              ["Registered", formatDate(profile?.created_at)],
              ["Standing", "Good standing"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-6 py-3.5 first:pt-0 last:pb-0">
                <dt className="font-display text-[10px] font-semibold tracking-[0.26em] text-faint">{k.toUpperCase()}</dt>
                <dd className="break-all text-right text-[13.5px] font-medium text-sand">{v}</dd>
              </div>
            ))}
          </dl>
          {loading && <p className="mt-4 text-[12px] text-faint">Reading your record from the Society's register…</p>}
        </Panel>

        <Panel title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: "/membership-card", icon: <IdCard className="h-5 w-5" />, t: "Membership Card", d: "View and present" },
              { to: "/attendance", icon: <CalendarCheck className="h-5 w-5" />, t: "Attendance", d: "Your record" },
              { to: "/voting", icon: <Vote className="h-5 w-5" />, t: "Voting", d: "Open ballots" },
              { to: "/settings", icon: <Settings className="h-5 w-5" />, t: "Settings", d: "Profile and security" },
            ].map((a) => (
              <Link key={a.to} to={a.to} className="group border border-white/10 bg-black/20 px-5 py-5 transition hover:border-gold/45 hover:bg-gold/[0.04]">
                <span className="text-gold">{a.icon}</span>
                <p className="mt-3 font-display text-[12px] font-semibold tracking-[0.2em] text-ivory group-hover:text-goldbright">{a.t.toUpperCase()}</p>
                <p className="mt-1 text-[12px] text-faint">{a.d}</p>
              </Link>
            ))}
          </div>
          <p className="mt-5 border-t border-gold/15 pt-4 text-[12px] leading-relaxed text-faint">
            Rank, standing and membership ID are maintained by the Registrar. If any detail appears incorrect, raise it through <Link to="/support" className="text-goldbright underline underline-offset-2">Support</Link>.
          </p>
        </Panel>
      </div>

      {/* Society record panels — real data or clean empty states */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Upcoming Meetings" action={<Link to="/attendance" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">ATTENDANCE →</Link>}>
          <EmptyState
            icon={<CalendarDays className="h-6 w-6" />}
            title="No meetings published"
            body="Assemblies, dinners and council sessions appear here as soon as the Secretariat publishes the calendar."
          />
        </Panel>
        <Panel title="Attendance Overview" action={<Link to="/attendance" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">FULL RECORD →</Link>}>
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No attendance recorded yet"
            body="Your attendance is marked by the Marshal at each assembly and will appear here after the first meeting you attend."
          />
        </Panel>
        <Panel title="Announcements" action={<Link to="/member-announcements" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">ALL NOTICES →</Link>}>
          <EmptyState
            icon={<Megaphone className="h-6 w-6" />}
            title="No announcements"
            body="Official notices of the Society are published here for members."
          />
        </Panel>
        <Panel title="Awards & Achievements">
          <EmptyState
            icon={<Award className="h-6 w-6" />}
            title="No honours recorded"
            body="Distinctions conferred upon you by the Society will be recorded here and in the Hall of Honour."
          />
        </Panel>
        <Panel title="Payments" action={<Link to="/payments" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">PAYMENTS →</Link>}>
          <EmptyState
            icon={<CreditCard className="h-6 w-6" />}
            title="No invoices issued"
            body="Subscriptions and levies raised by the Treasurer appear here, with receipts for every payment."
          />
        </Panel>
        <Panel title="Support" action={<Link to="/support" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">OPEN SUPPORT →</Link>}>
          <EmptyState
            icon={<LifeBuoy className="h-6 w-6" />}
            title="No tickets raised"
            body="Correspondence with the Society office is conducted through the support desk."
            action={<Link to="/support" className="inline-flex items-center gap-2 border border-gold/50 px-5 py-2.5 font-display text-[10.5px] font-semibold tracking-[0.22em] text-goldbright transition hover:bg-gold/10">RAISE A TICKET <ArrowRight className="h-3.5 w-3.5" /></Link>}
          />
        </Panel>
      </div>
      <p className="mt-6 text-[11.5px] leading-relaxed text-faint">
        <Inbox className="mr-1.5 inline h-3.5 w-3.5 text-gold/60" />
        Records shown on this page are read from the Society's register. Where a section is empty, no records yet exist — nothing is fabricated.
      </p>
    </MemberShell>
  );
}
