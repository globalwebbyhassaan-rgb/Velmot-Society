import { useEffect, useState, type ReactNode } from "react";
import {
  Menu, X, LogOut, Search, Bell, LayoutDashboard, IdCard, CalendarCheck, CreditCard, Megaphone,
  LifeBuoy, Settings, Vote, CircleHelp, Users, FileCheck2, Crown, ClipboardList, Banknote,
  PenLine, ScrollText, ShieldCheck, ChevronRight, Lock,
} from "lucide-react";
import { Link, useRoute } from "../lib/router";
import { Emblem } from "./Emblem";
import { MOTTO } from "../lib/data";
import { useAuth } from "../lib/auth";
import { Pill, usePending, useToast } from "../lib/ui";

/* ============================================================
   PUBLIC HEADER
============================================================ */
const PUBLIC_NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/leadership", label: "Leadership" },
  { to: "/ranks", label: "Ranks" },
  { to: "/membership", label: "Membership" },
  { to: "/hall-of-honour", label: "Hall of Honour" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
];

export function PublicHeader() {
  const { path } = useRoute();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); }, [path]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[90] transition-all duration-500 ${scrolled || open ? "border-b border-gold/20 bg-ink/95 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-md" : "border-b border-white/5 bg-gradient-to-b from-black/70 to-transparent"}`}>
        <div className="hidden border-b border-gold/10 lg:block">
          <p className="mx-auto max-w-7xl px-6 py-1.5 text-center font-accent text-[13px] italic tracking-[0.18em] text-gold/80">{MOTTO}</p>
        </div>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 lg:px-8">
          <Link to="/" className="flex items-center gap-3.5" aria-label="Velmont Society — home">
            <Emblem className="h-11 w-11 shrink-0" />
            <span className="leading-tight">
              <span className="block font-display text-[17px] font-bold tracking-[0.3em] text-ivory">VELMONT</span>
              <span className="block font-display text-[9px] font-medium tracking-[0.52em] text-gold">SOCIETY</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 xl:flex 2xl:gap-7" aria-label="Primary">
            {PUBLIC_NAV.map((n) => (
              <Link key={n.to} to={n.to} className={`group relative py-2 font-display text-[10.5px] font-semibold tracking-[0.24em] transition ${path === n.to ? "text-goldbright" : "text-sand/85 hover:text-ivory"}`}>
                {n.label.toUpperCase()}
                <span className={`absolute inset-x-0 -bottom-0.5 h-px bg-gold transition-transform duration-300 ${path === n.to ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} aria-hidden />
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="hidden bg-gradient-to-b from-goldbright via-gold to-golddeep px-5 py-2.5 font-display text-[10.5px] font-bold tracking-[0.24em] text-[#171106] transition hover:brightness-110 sm:block">DASHBOARD</Link>
            ) : (
              <>
                <Link to="/login" className="hidden font-display text-[10.5px] font-semibold tracking-[0.24em] text-sand transition hover:text-goldbright sm:block">MEMBER LOGIN</Link>
                <Link to="/register" className="hidden bg-gradient-to-b from-goldbright via-gold to-golddeep px-5 py-2.5 font-display text-[10.5px] font-bold tracking-[0.24em] text-[#171106] transition hover:brightness-110 sm:block">REGISTER</Link>
              </>
            )}
            <button className="text-ivory xl:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="anim-fade fixed inset-0 z-[85] overflow-y-auto bg-ink/[0.985] pt-28 xl:hidden">
          <nav className="mx-auto max-w-md px-8 pb-16" aria-label="Mobile">
            {PUBLIC_NAV.map((n, i) => (
              <Link key={n.to} to={n.to} className={`flex items-center justify-between border-b border-white/8 py-4 font-display text-[15px] tracking-[0.3em] ${path === n.to ? "text-goldbright" : "text-ivory"}`}>
                <span><span className="mr-4 text-[11px] text-gold/70">0{i + 1}</span>{n.label.toUpperCase()}</span>
                <ChevronRight className="h-4 w-4 text-gold/60" />
              </Link>
            ))}
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-[13px] text-muted">
              <Link to="/history" className="hover:text-goldbright">Society History</Link>
              <Link to="/announcements" className="hover:text-goldbright">Announcements</Link>
              <Link to="/constitution" className="hover:text-goldbright">Constitution &amp; Rules</Link>
              <Link to="/help" className="hover:text-goldbright">FAQ &amp; Help Centre</Link>
              {user ? (
                <Link to="/dashboard" className="text-goldbright">Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" className="hover:text-goldbright">Member Login</Link>
                  <Link to="/register" className="text-goldbright">Register</Link>
                </>
              )}
            </div>
            <p className="mt-10 text-center font-accent text-[15px] italic text-gold/75">{MOTTO}</p>
          </nav>
        </div>
      )}
    </>
  );
}

/* ============================================================
   PUBLIC PAGE HERO
============================================================ */
export function PageHero({ tag, title, intro, image }: { tag: string; title: string; intro?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
      {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/55 to-ink" aria-hidden />
      <div className="dark-grain absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[11px] tracking-[0.2em] text-faint">
          <Link to="/" className="transition hover:text-goldbright">HOME</Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <span className="text-gold">{tag.toUpperCase()}</span>
        </nav>
        <div className="anim-rise">
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-gold" aria-hidden />
            <span className="font-display text-[11px] font-semibold tracking-[0.42em] text-gold">{tag.toUpperCase()}</span>
          </div>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.08] text-ivory sm:text-5xl lg:text-6xl">{title}</h1>
          {intro && <p className="mt-6 max-w-2xl font-accent text-xl italic leading-relaxed text-sand/90 sm:text-[22px]">{intro}</p>}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   PUBLIC FOOTER
============================================================ */
export function PublicFooter() {
  const year = new Date().getFullYear();
  const cols: { title: string; links: { to: string; label: string }[] }[] = [
    { title: "The Society", links: [
      { to: "/about", label: "About Us" }, { to: "/leadership", label: "Leadership" },
      { to: "/history", label: "Society History" }, { to: "/constitution", label: "Constitution & Rules" },
      { to: "/hall-of-honour", label: "Hall of Honour" }] },
    { title: "Membership", links: [
      { to: "/membership", label: "Membership" }, { to: "/ranks", label: "Rank Structure" },
      { to: "/register", label: "Register" },
      { to: "/login", label: "Member Login" },
      { to: "/dashboard", label: "Member Dashboard" }] },
    { title: "Information", links: [
      { to: "/announcements", label: "Announcements" }, { to: "/gallery", label: "Gallery" },
      { to: "/help", label: "FAQ & Help Centre" }, { to: "/contact", label: "Contact Us" }] },
    { title: "Legal", links: [
      { to: "/privacy-policy", label: "Privacy Policy" }, { to: "/terms-of-use", label: "Terms of Use" },
      { to: "/cookie-policy", label: "Cookie Policy" }] },
  ];
  return (
    <footer className="border-t border-gold/20 bg-[#070605]">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <Emblem className="h-20 w-20" />
          <p className="mt-5 font-display text-lg font-bold tracking-[0.34em] text-ivory">VELMONT SOCIETY</p>
          <p className="mt-3 max-w-xl font-accent text-[17px] italic leading-relaxed text-gold/85">{MOTTO}</p>
          <div className="rule-double mt-8 w-56" aria-hidden />
        </div>
        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <p className="font-display text-[11px] font-semibold tracking-[0.3em] text-gold">CORRESPONDENCE</p>
            <address className="mt-4 text-[13px] not-italic leading-relaxed text-muted">
              The Secretariat<br />Velmont Society<br />
              <span className="text-faint">[Official address — to be confirmed]</span><br /><br />
              <span className="text-faint">[Email — to be confirmed]</span><br />
              <span className="text-faint">[Telephone — to be confirmed]</span>
            </address>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="font-display text-[11px] font-semibold tracking-[0.3em] text-gold">{c.title.toUpperCase()}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.to}><Link to={l.to} className="text-[13px] text-muted transition hover:text-goldbright">{l.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/8 pt-7 text-center sm:text-left lg:flex-row">
          <p className="text-[12px] text-faint">© {year} Velmont Society. All rights reserved. The emblem and insignia of the Society are its exclusive property.</p>
          <p className="flex items-center gap-2 text-[11px] tracking-wide text-faint"><Lock className="h-3.5 w-3.5 text-gold/60" /> Secured by Supabase Row Level Security.</p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-ink">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}

/* ============================================================
   PORTAL SHELLS (Member & Admin)
============================================================ */
interface NavItem { to: string; label: string; icon: ReactNode; badge?: string }
interface NavGroup { title: string; items: NavItem[] }

function ShellSidebar({ brand, sub, groups, foot }: { brand: string; sub: string; groups: NavGroup[]; foot: ReactNode }) {
  const { path } = useRoute();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-gold/15 px-5 py-5">
        <Emblem className="h-11 w-11 shrink-0" />
        <div className="leading-tight">
          <p className="font-display text-[14px] font-bold tracking-[0.26em] text-ivory">{brand}</p>
          <p className="mt-0.5 font-display text-[8.5px] font-medium tracking-[0.4em] text-gold">{sub}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Portal">
        {groups.map((g) => (
          <div key={g.title} className="mb-6">
            <p className="px-3 pb-2 font-display text-[9px] font-semibold tracking-[0.36em] text-faint">{g.title.toUpperCase()}</p>
            <ul className="space-y-1">
              {g.items.map((item) => {
                const active = path === item.to;
                return (
                  <li key={item.to}>
                    <Link to={item.to} aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 text-[13px] transition ${active ? "border-l-2 border-gold bg-gold/10 font-semibold text-goldbright" : "border-l-2 border-transparent text-muted hover:bg-white/[0.04] hover:text-ivory"}`}>
                      <span className={active ? "text-gold" : "text-faint"}>{item.icon}</span>
                      <span className="flex-1">{item.label}</span>
                      {item.badge && <span className="bg-gold px-1.5 py-0.5 font-display text-[9px] font-bold text-[#171106]">{item.badge}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-gold/15 p-4">{foot}</div>
    </div>
  );
}

function PortalShell({ title, crumb, groups, brand, sub, foot, children, admin = false }: {
  title: string; crumb: string; groups: NavGroup[]; brand: string; sub: string; foot: ReactNode; children: ReactNode; admin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { path, navigate } = useRoute();
  const pending = usePending();
  const { user, profile } = useAuth();
  useEffect(() => { setOpen(false); }, [path]);
  const initials = (profile?.full_name || user?.email || "M").slice(0, 2).toUpperCase();
  const identity = profile?.full_name || user?.email || "Member";
  const roleLabel = profile?.role ?? "member";

  return (
    <div className="min-h-screen bg-ink lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[278px] shrink-0 border-r border-gold/15 bg-coal lg:block">
        <ShellSidebar brand={brand} sub={sub} groups={groups} foot={foot} />
      </aside>
      {open && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div className="anim-fade absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="anim-modal absolute left-0 top-0 h-full w-[290px] max-w-[86vw] border-r border-gold/25 bg-coal">
            <ShellSidebar brand={brand} sub={sub} groups={groups} foot={foot} />
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-[80] border-b border-gold/15 bg-ink/92 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <button className="text-ivory lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation menu"><Menu className="h-6 w-6" /></button>
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold tracking-[0.18em] text-ivory sm:text-base">{title.toUpperCase()}</p>
              <p className="hidden text-[11px] tracking-[0.14em] text-faint sm:block">{crumb}</p>
            </div>
            <div className="ml-auto flex items-center gap-2.5 sm:gap-4">
              <form className="relative hidden md:block" onSubmit={(e) => { e.preventDefault(); pending("Portal search"); }} role="search">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <input placeholder={admin ? "Search records…" : "Search the portal…"} aria-label="Search"
                  className="w-52 border border-white/12 bg-[#0d0b09] py-2 pl-9 pr-3 text-[12.5px] text-ivory placeholder:text-faint xl:w-64" />
              </form>
              {admin ? (
                <span className="hidden items-center gap-2 border border-gold/40 bg-gold/[0.08] px-3 py-1.5 font-display text-[9px] font-semibold tracking-[0.22em] text-goldbright sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden /> {roleLabel.toUpperCase()}
                </span>
              ) : (
                <button onClick={() => navigate("/notifications")} className="relative p-2 text-muted transition hover:text-goldbright" aria-label="Open notification centre">
                  <Bell className="h-5 w-5" />
                </button>
              )}
              <div className="flex items-center gap-2.5 border-l border-white/10 pl-3 sm:pl-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/10 font-display text-[11px] font-bold text-goldbright" aria-hidden>{initials}</span>
                <span className="hidden max-w-[220px] leading-tight xl:block">
                  <span className="block truncate text-[12.5px] font-semibold text-ivory">{identity}</span>
                  <span className="block text-[10.5px] tracking-wide text-faint">{roleLabel}</span>
                </span>
              </div>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1200px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">{children}</main>
      </div>
    </div>
  );
}

const iconCls = "h-[18px] w-[18px]";

export function MemberShell({ title, crumb, children }: { title: string; crumb: string; children: ReactNode }) {
  const { profile, role, profileError, refreshProfile, user, signOut } = useAuth();
  const { navigate } = useRoute();
  const { push } = useToast();
  const handleSignOut = async () => {
    await signOut();
    push({ kind: "info", title: "SIGNED OUT", body: "Your session has ended. Farewell, until the next assembly." });
    navigate("/login");
  };
  const groups: NavGroup[] = [
    { title: "Principal", items: [
      { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className={iconCls} /> },
      { to: "/membership-card", label: "Membership Card", icon: <IdCard className={iconCls} /> },
      { to: "/attendance", label: "Attendance", icon: <CalendarCheck className={iconCls} /> },
      { to: "/daily-attendance", label: "Daily Check-in", icon: <CalendarCheck className={iconCls} /> },
      { to: "/daily-attendance/verify", label: "Verify My Check-in", icon: <CalendarCheck className={iconCls} /> },
      { to: "/payments", label: "Payments", icon: <CreditCard className={iconCls} /> },
      { to: "/member-announcements", label: "Announcements", icon: <Megaphone className={iconCls} /> },
    ]},
    { title: "Society", items: [
      { to: "/voting", label: "Voting & Ballots", icon: <Vote className={iconCls} /> },
      { to: "/notifications", label: "Notification Centre", icon: <Bell className={iconCls} /> },
      { to: "/help", label: "FAQ & Help Centre", icon: <CircleHelp className={iconCls} /> },
    ]},
    { title: "Account", items: [
      { to: "/support", label: "Support", icon: <LifeBuoy className={iconCls} /> },
      { to: "/settings", label: "Settings", icon: <Settings className={iconCls} /> },
    ]},
  ];
  if (role === "leadership" || role === "grandmaster") {
    groups.push({ title: "Administration", items: [
      { to: "/admin", label: "Admin Console", icon: <ShieldCheck className={iconCls} /> },
    ]});
  }
  const foot = (
    <div>
      <div className="mb-3"><Pill tone="green">SIGNED IN</Pill></div>
      <p className="text-[12px] leading-relaxed text-muted">
        <span className="break-all text-sand">{profile?.full_name || user?.email}</span><br />
        <span className="text-faint">Role: {role ?? "member"}{profile?.membership_id ? ` · ${profile.membership_id}` : ""}</span>
      </p>
      <button onClick={handleSignOut} className="mt-3 flex items-center gap-2 text-[12.5px] font-semibold text-goldbright transition hover:text-goldpale"><LogOut className="h-4 w-4" /> Sign Out</button>
      <Link to="/" className="mt-2 block text-[12px] text-faint transition hover:text-goldbright">← Return to public site</Link>
    </div>
  );
  return (
    <PortalShell title={title} crumb={crumb} groups={groups} brand="VELMONT" sub="MEMBERS' PORTAL" foot={foot}>
      {profileError && (
        <div role="alert" className="mb-6 flex flex-wrap items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-5 py-4">
          <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-red-100/90"><span className="font-display text-[10px] font-semibold tracking-[0.26em] text-red-300">MEMBER RECORD UNAVAILABLE — </span>{profileError}</p>
          <button onClick={() => void refreshProfile()} className="shrink-0 font-display text-[10px] font-bold tracking-[0.22em] text-goldbright hover:underline underline-offset-4">RETRY</button>
        </div>
      )}
      {children}
    </PortalShell>
  );
}

export function AdminShell({ title, crumb, children }: { title: string; crumb: string; children: ReactNode }) {
  const { profile, role, user, signOut } = useAuth();
  const { navigate } = useRoute();
  const { push } = useToast();
  const handleSignOut = async () => {
    await signOut();
    push({ kind: "info", title: "SIGNED OUT", body: "You have left the administration console." });
    navigate("/login");
  };
  const groups: NavGroup[] = [
    { title: "Administration", items: [
      { to: "/admin", label: "Overview", icon: <LayoutDashboard className={iconCls} /> },
      { to: "/admin/members", label: "Members", icon: <Users className={iconCls} /> },
      { to: "/admin/applications", label: "Applications", icon: <FileCheck2 className={iconCls} /> },
      { to: "/admin/ranks", label: "Rank Management", icon: <Crown className={iconCls} /> },
      { to: "/admin/attendance", label: "Attendance", icon: <ClipboardList className={iconCls} /> },
      { to: "/admin/daily-attendance", label: "Daily Register", icon: <ClipboardList className={iconCls} /> },
      { to: "/admin/daily-attendance/verify", label: "Verify Backend", icon: <ClipboardList className={iconCls} /> },
      { to: "/admin/meetings", label: "Meetings", icon: <CalendarCheck className={iconCls} /> },
      { to: "/admin/payments", label: "Payments", icon: <Banknote className={iconCls} /> },
    ]},
    { title: "Content & Governance", items: [
      { to: "/admin/content", label: "Content Manager", icon: <PenLine className={iconCls} /> },
      { to: "/admin/voting", label: "Voting", icon: <Vote className={iconCls} /> },
      { to: "/admin/support", label: "Support Tickets", icon: <LifeBuoy className={iconCls} /> },
      { to: "/admin/logs", label: "Activity Logs", icon: <ScrollText className={iconCls} /> },
    ]},
    { title: "System", items: [
      { to: "/admin/settings", label: "Admin Settings", icon: <ShieldCheck className={iconCls} /> },
    ]},
  ];
  const foot = (
    <div>
      <div className="mb-3"><Pill tone="green">OFFICER · {role?.toUpperCase()}</Pill></div>
      <p className="text-[12px] leading-relaxed text-muted">
        <span className="break-all text-sand">{profile?.full_name || user?.email}</span><br />
        <span className="text-faint">Administration console</span>
      </p>
      <button onClick={handleSignOut} className="mt-3 flex items-center gap-2 text-[12.5px] font-semibold text-goldbright transition hover:text-goldpale"><LogOut className="h-4 w-4" /> Sign Out</button>
      <Link to="/dashboard" className="mt-2 block text-[12.5px] font-semibold text-goldbright transition hover:text-goldpale">View Member Portal →</Link>
      <Link to="/" className="mt-2 block text-[12px] text-faint transition hover:text-goldbright">← Return to public site</Link>
    </div>
  );
  return <PortalShell title={title} crumb={crumb} groups={groups} brand="VELMONT" sub="ADMINISTRATION" foot={foot} admin>{children}</PortalShell>;
}
