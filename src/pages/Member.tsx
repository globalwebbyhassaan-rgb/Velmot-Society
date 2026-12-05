import { useEffect, useState } from "react";
import {
  ArrowRight, Award, CalendarCheck, CalendarDays, CreditCard, Download, IdCard, RefreshCw,
  ShieldCheck, Clock3, MapPin, UserCheck,
} from "lucide-react";
import { MemberShell } from "../components/Layout";
import { Emblem, RankBadge } from "../components/Emblem";
import { EmptyState, PageLoader, Panel, Pill, GoldButton, OutlineButton, usePending } from "../lib/ui";
import { DailyCheckInCard } from "../components/DailyCheckIn";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";
import { membershipIdentity } from "../lib/membership";
import { Link, useRoute } from "../lib/router";

/* ---------- Digital membership card ---------- */
export function MembershipCardVisual({ flipped, name, mid, rank, since }: {
  flipped: boolean; name: string; mid: string; rank: "aspirant" | "squire" | "knight" | "grandmaster"; since: string;
}) {
  return (
    <div className={`card-flip mx-auto w-full max-w-[560px] ${flipped ? "flipped" : ""}`} aria-label={flipped ? "Membership card, back" : "Membership card, front"}>
      <div className="card-flip-inner relative aspect-[1.586/1] w-full">
        <div className="card-face card-front-bg absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[18px] border border-gold/60 p-5 shadow-[0_35px_70px_rgba(0,0,0,0.65)] sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-14 opacity-[0.13]" aria-hidden><Emblem className="h-56 w-56" /></div>
          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-3"><Emblem className="h-11 w-11" />
              <div className="leading-tight"><p className="font-display text-[15px] font-bold tracking-[0.28em] text-ivory sm:text-[17px]">VELMONT</p><p className="font-display text-[8px] font-medium tracking-[0.55em] text-gold">SOCIETY</p></div>
            </div>
            <span className="border border-gold/50 bg-black/40 px-2.5 py-1 font-display text-[8.5px] font-bold tracking-[0.3em] text-goldbright">MEMBER</span>
          </div>
          <div className="relative flex flex-1 flex-col justify-center py-4">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-[86px] w-[68px] shrink-0 flex-col items-center justify-center border border-gold/40 bg-black/45 text-center sm:h-[104px] sm:w-[82px]" aria-label="Member photograph">
                <span className="font-display text-lg text-gold/70">{name.slice(0, 2).toUpperCase() || "—"}</span>
                <span className="mt-1 px-1 text-[6.5px] tracking-[0.18em] text-faint">PHOTOGRAPH</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[8.5px] tracking-[0.34em] text-gold">FULL NAME</p>
                <p className="foil-text mt-1 line-clamp-2 font-display text-[20px] font-bold uppercase leading-tight tracking-[0.06em] sm:text-[25px]">{name || "—"}</p>
                <div className="mt-3 flex items-center gap-2.5">
                  <RankBadge rank={rank} className="h-10 w-10 shrink-0" />
                  <div>
                    <p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">SOCIETY RANK</p>
                    <p className="font-display text-[15px] font-semibold tracking-[0.14em] text-ivory sm:text-[17px]">{rank.replace(/^\w/, (c) => c.toUpperCase())}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gold/25 pt-4">
              <div>
                <p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">MEMBERSHIP ID</p>
                <p className="mt-1 font-mono text-[14px] font-semibold tracking-wider text-ivory sm:text-[16px]">{mid || "NOT YET ASSIGNED"}</p>
              </div>
              <div>
                <p className="font-display text-[7.5px] tracking-[0.3em] text-gold/80">JOINED DATE</p>
                <p className="mt-1 text-[13px] font-medium text-ivory sm:text-[14px]">{since}</p>
              </div>
            </div>
          </div>
          <div className="relative flex items-center justify-between border-t border-gold/25 pt-3">
            <p className="font-accent text-[11px] italic text-goldpale/75 sm:text-[12px]">“Honour Is Earned.”</p>
            <span className="font-mono text-[9px] tracking-[0.2em] text-faint">EST · VLM</span>
          </div>
        </div>
        <div className="card-face card-face-back card-back-bg absolute inset-0 flex flex-col overflow-hidden rounded-[18px] border border-gold/60 shadow-[0_35px_70px_rgba(0,0,0,0.65)]">
          <div className="h-9 w-full bg-black sm:h-11" aria-hidden />
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div className="grid grid-cols-[1fr_auto] gap-4">
              <div>
                <p className="font-display text-[8px] tracking-[0.32em] text-gold">CONDITIONS OF ISSUE</p>
                <p className="mt-2 max-w-[300px] text-[9.5px] leading-relaxed text-muted sm:text-[10.5px]">This card is issued by the Velmont Society to the named member only. It remains the property of the Society, is not transferable, and must be surrendered on demand or upon cessation of membership.</p>
                <p className="mt-3 font-accent text-[11.5px] italic text-goldpale/80 sm:text-[12.5px]">“Honour Is Earned. Character Is Our Crown.”</p>
              </div>
              <div className="flex flex-col items-center" aria-hidden>
                <div className="flex h-[64px] w-[64px] items-end gap-[2px] border border-white/15 bg-white/[0.03] p-1.5 sm:h-[76px] sm:w-[76px]">
                  {[3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1].map((h, i) => <span key={i} className="flex-1 bg-sand/70" style={{ height: `${30 + h * 20}%` }} />)}
                </div>
                <span className="mt-1.5 text-[6.5px] tracking-[0.24em] text-faint">QR · VERIFICATION</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 border-t border-gold/25 pt-3.5">
              <div><div className="h-6 border-b border-dashed border-gold/40 sm:h-7" aria-hidden /><p className="mt-1.5 text-[7.5px] tracking-[0.2em] text-faint">MEMBER'S SIGNATURE</p></div>
              <div><p className="font-accent text-[15px] italic leading-none text-goldpale/70 sm:text-[17px]">Registrar</p><div className="mt-1 h-px bg-gold/40" aria-hidden /><p className="mt-1.5 text-[7.5px] tracking-[0.2em] text-faint">FOR THE SOCIETY</p></div>
            </div>
            <p className="text-center font-display text-[7px] tracking-[0.34em] text-faint">VELMONT SOCIETY · THE SECRETARIAT</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MembershipCardPage() {
  const { profile } = useAuth();
  const [flipped, setFlipped] = useState(false);
  const pending = usePending();
  const identity = membershipIdentity(profile);
  return (
    <MemberShell title="Membership Card" crumb="Members' Portal — Digital Membership Card">
      <div className="grid gap-8 xl:grid-cols-[1.15fr_1fr]">
        <div>
          <MembershipCardVisual flipped={flipped} name={identity.fullName} mid={profile?.membership_id ?? ""} rank={identity.rank} since={identity.joinedDate} />
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <OutlineButton onClick={() => setFlipped(!flipped)}><RefreshCw className="h-4 w-4" /> {flipped ? "VIEW FRONT" : "VIEW BACK"}</OutlineButton>
            <GoldButton onClick={() => pending("PDF card download")}><Download className="h-4 w-4" /> DOWNLOAD PDF</GoldButton>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button onClick={() => pending("Photograph update")} className="flex items-center gap-3 border border-white/12 bg-panel px-5 py-4 text-left transition hover:border-gold/45">
              <IdCard className="h-5 w-5 shrink-0 text-gold" />
              <span><span className="block font-display text-[11px] font-semibold tracking-[0.2em] text-ivory">UPDATE PHOTOGRAPH</span><span className="mt-0.5 block text-[12px] text-faint">Upload a portrait for your card.</span></span>
            </button>
            <button onClick={() => pending("Replacement card request")} className="flex items-center gap-3 border border-white/12 bg-panel px-5 py-4 text-left transition hover:border-gold/45">
              <IdCard className="h-5 w-5 shrink-0 text-gold" />
              <span><span className="block font-display text-[11px] font-semibold tracking-[0.2em] text-ivory">REQUEST REPLACEMENT</span><span className="mt-0.5 block text-[12px] text-faint">Raise a request with the Registrar.</span></span>
            </button>
          </div>
        </div>
        <Panel title="Card Particulars">
          <dl className="divide-y divide-white/6">
            {[
              ["Full Name", identity.fullName],
              ["Society Rank", identity.rankLabel],
              ["Membership ID", identity.membershipId],
              ["Joined Date", identity.joinedDate],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-6 py-3.5">
                <dt className="font-display text-[10px] font-semibold tracking-[0.26em] text-faint">{k.toUpperCase()}</dt>
                <dd className="text-right text-[13.5px] font-medium text-sand">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-start gap-3 border border-gold/25 bg-gold/[0.05] p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <p className="text-[12.5px] leading-relaxed text-muted">Present this card at assemblies to the Marshal. In the live system the QR code resolves against the Society register.</p>
          </div>
        </Panel>
      </div>
    </MemberShell>
  );
}

function ProfileErrorCard({ message, onRetry, onSignOut }: { message: string; onRetry: () => Promise<void>; onSignOut: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const { navigate } = useRoute();
  return (
    <div className="mx-auto max-w-xl border border-red-400/35 bg-red-400/[0.06] p-8 text-center" role="alert">
      <ShieldCheck className="mx-auto h-9 w-9 text-red-300" />
      <h2 className="mt-5 font-display text-lg font-semibold tracking-[0.12em] text-ivory">WE COULDN’T LOAD YOUR MEMBER RECORD</h2>
      <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-red-100/90">{message}</p>
      <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">Your session is still active. Retry the lookup, or sign out and back in. If this continues, contact the Society office.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <GoldButton onClick={() => { setBusy(true); void onRetry().finally(() => setBusy(false)); }} loading={busy} disabled={busy}>{busy ? "RETRYING…" : "RETRY"}</GoldButton>
        <OutlineButton onClick={() => void onSignOut().then(() => navigate("/login"))}>SIGN OUT</OutlineButton>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */
interface Row { [k: string]: unknown }

export function MemberDashboard() {
  const { profile, profileError, role, refreshProfile, signOut } = useAuth();
  const [announcements, setAnnouncements] = useState<Row[] | null>(null);
  const [meetings, setMeetings] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let on = true;
    (async () => {
      const a = await supabase.from("announcements").select("id,title,category,body,published,created_at").eq("published", true).order("created_at", { ascending: false }).limit(3);
      if (on) setAnnouncements((a.data as Row[] | null) ?? []);
      const m = await supabase.from("meetings").select("id,title,kind,starts_at,venue").gte("starts_at", new Date().toISOString()).order("starts_at", { ascending: true }).limit(3);
      if (on) setMeetings((m.data as Row[] | null) ?? []);
    })().catch(() => { if (on) { setAnnouncements([]); setMeetings([]); } });
    return () => { on = false; };
  }, []);

  if (!profile) {
    return (
      <MemberShell title="Dashboard" crumb="Members' Portal — Overview">
        {profileError ? (
          <ProfileErrorCard message={profileError} onRetry={refreshProfile} onSignOut={signOut} />
        ) : (
          <div className="border border-white/10 bg-panel"><PageLoader label="LOADING YOUR RECORD…" /></div>
        )}
      </MemberShell>
    );
  }

  const identity = membershipIdentity(profile);
  const name = identity.fullName;
  const rank = identity.rank;
  const officer = role === "leadership" || role === "grandmaster";
  const isGrand = role === "grandmaster";

  return (
    <MemberShell title="Dashboard" crumb="Members' Portal — Overview">
      <div className="relative overflow-hidden border border-gold/25 bg-panel">
        <div className="dark-grain absolute inset-0" aria-hidden />
        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <span className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-full border border-gold/55 bg-gold/[0.07] font-display text-xl font-bold text-goldbright" aria-hidden>{name.slice(0, 2).toUpperCase()}</span>
            <div>
              <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-gold">WELCOME BACK</p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold text-ivory sm:text-[28px]">{name}</h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
                {profile.membership_id && <span className="font-mono tracking-wider">{profile.membership_id}</span>}
                <span aria-hidden className="text-gold">·</span><span>Rank: {rank.replace(/^\w/, (c) => c.toUpperCase())}</span>
                <span aria-hidden className="text-gold">·</span><span>Role: {role}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 lg:ml-auto">
            <div className="text-center">
              <RankBadge rank={rank} className="mx-auto h-20 w-20" />
              <p className="mt-1 font-display text-[9px] font-bold tracking-[0.3em] text-goldbright">{rank.toUpperCase()} · {["I", "II", "III", "IV"][["aspirant", "squire", "knight", "grandmaster"].indexOf(rank)]}</p>
            </div>
            {officer && (
              <Link to="/admin" className="border border-gold/50 bg-gold/[0.08] px-5 py-3.5 text-center font-display text-[11px] font-bold tracking-[0.22em] text-goldbright transition hover:bg-gold/[0.14]">
                {isGrand ? "GRANDMASTER CONSOLE" : "ADMIN CONSOLE"} <ArrowRight className="ml-1 inline h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <DailyCheckInCard compact />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Membership ID", value: identity.membershipId, icon: <IdCard className="h-5 w-5" /> },
          { label: "Rank", value: identity.rankLabel, icon: <Award className="h-5 w-5" /> },
          { label: "Portal Role", value: role ?? "member", icon: <UserCheck className="h-5 w-5" /> },
          { label: "Member Since", value: identity.joinedYear, icon: <CalendarCheck className="h-5 w-5" /> },
        ].map((s) => (
          <div key={s.label} className="border border-white/10 bg-panel p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-[10px] font-semibold tracking-[0.28em] text-muted">{s.label.toUpperCase()}</p>
              <span className="text-gold">{s.icon}</span>
            </div>
            <p className="mt-3 font-display text-[24px] font-semibold capitalize leading-none text-ivory">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Upcoming Meetings" action={<Link to="/attendance" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">ATTENDANCE →</Link>}>
          {meetings === null ? <PageLoader label="LOADING MEETINGS…" /> : meetings.length === 0 ? (
            <EmptyState title="No meetings scheduled" body="Assemblies and dinners will appear here once the Marshal publishes them." icon={<CalendarDays className="h-9 w-9" />} />
          ) : (
            <ul className="divide-y divide-white/6">
              {meetings.map((m) => (
                <li key={String(m.id)} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold/35 bg-gold/[0.06] text-gold"><CalendarDays className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-ivory">{String(m.title)}</p>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-faint">
                      <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{m.starts_at ? new Date(String(m.starts_at)).toLocaleString() : "Date to be confirmed"}</span>
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{m.venue ? String(m.venue) : "—"}</span>
                    </p>
                  </div>
                  <Pill tone="gold">{String(m.kind ?? "Meeting").toUpperCase()}</Pill>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Announcements" action={<Link to="/member-announcements" className="font-display text-[10px] font-bold tracking-[0.24em] text-gold hover:text-goldbright">VIEW ALL →</Link>}>
          {announcements === null ? <PageLoader label="LOADING ANNOUNCEMENTS…" /> : announcements.length === 0 ? (
            <EmptyState title="No announcements yet" body="Official notices from the Secretariat will appear here." icon={<CreditCard className="h-9 w-9" />} />
          ) : (
            <ul className="divide-y divide-white/6">
              {announcements.map((a) => (
                <li key={String(a.id)} className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[11px] tracking-[0.18em] text-faint">{String(a.category).toUpperCase()} · {new Date(String(a.created_at)).toLocaleDateString()}</p>
                  <p className="mt-1.5 text-[14px] font-semibold leading-snug text-ivory">{String(a.title)}</p>
                  <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{String(a.body)}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </MemberShell>
  );
}
