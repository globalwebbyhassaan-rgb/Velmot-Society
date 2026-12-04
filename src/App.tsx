import { RouterProvider, useRoute, Link } from "./lib/router";
import { ToastProvider } from "./lib/ui";
import { AuthProvider, useAuth } from "./lib/auth";
import { RequireAuth, FullScreenLoader } from "./lib/guards";
import { useEffect } from "react";
import { PublicLayout } from "./components/Layout";
import { Emblem } from "./components/Emblem";
import Home from "./pages/Home";
import { About, Leadership, Ranks, Membership } from "./pages/PublicPages1";
import { HallOfHonour, History, Announcements, Gallery, Constitution, Contact, PrivacyPolicy, TermsOfUse, CookiePolicy } from "./pages/PublicPages2";
import { Login, Register, ForgotPassword, ResetPassword, VerifyEmail, TwoFactor, Passkey } from "./pages/Auth";
import { MemberDashboard, MembershipCardPage } from "./pages/Member";
import {
  AttendancePage, PaymentsPage, CheckoutPage, ReceiptPage, MemberAnnouncements,
  VotingPage, SupportPage, NotificationsPage, SettingsPage, HelpPage,
} from "./pages/MemberMore";
import { AdminOverview, AdminMembers, AdminApplications, AdminRanks, AdminAttendance, AdminPayments } from "./pages/Admin";
import { AdminContent, AdminVoting, AdminSupport, AdminLogs, AdminSettings } from "./pages/AdminMore";

function NotFound() {
  return (
    <PublicLayout>
      <section className="dark-grain relative flex min-h-[80vh] items-center justify-center px-5 pb-24 pt-40">
        <div className="anim-rise text-center">
          <Emblem className="mx-auto h-20 w-20" />
          <p className="mt-8 font-display text-[11px] font-semibold tracking-[0.5em] text-gold">ERROR 404</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-ivory sm:text-5xl">This Chamber Does Not Exist</h1>
          <p className="mx-auto mt-5 max-w-md font-accent text-lg italic leading-relaxed text-muted">The page you seek is not among the rooms of the Society. Perhaps the link was misdirected — return to the hall and begin again.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link to="/" className="bg-gradient-to-b from-goldbright via-gold to-golddeep px-7 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">RETURN TO THE HALL</Link>
            <Link to="/contact" className="border border-gold/50 px-7 py-3.5 font-display text-[11.5px] font-semibold tracking-[0.26em] text-goldbright transition hover:bg-gold/10">CONTACT THE SOCIETY</Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

/** /dashboard routes members to the member portal and staff to the administration console. */
function DashboardGate() {
  const { user, role, roleLoading, initializing } = useAuth();
  const { navigate } = useRoute();
  const staff = role === "grandmaster" || role === "leadership";
  const ready = !initializing && !roleLoading;
  useEffect(() => {
    if (ready && user && staff) navigate("/admin");
  }, [ready, user, staff, navigate]);
  if (initializing || (user && roleLoading)) return <FullScreenLoader label="PREPARING YOUR DASHBOARD" />;
  if (staff) return null;
  return <RequireAuth><MemberDashboard /></RequireAuth>;
}

const member = (node: React.ReactNode) => <RequireAuth>{node}</RequireAuth>;
const staff = (node: React.ReactNode) => <RequireAuth allow={["grandmaster", "leadership"]}>{node}</RequireAuth>;
const grandmaster = (node: React.ReactNode) => <RequireAuth allow={["grandmaster"]}>{node}</RequireAuth>;

const ROUTES: Record<string, () => React.ReactNode> = {
  /* Public */
  "/": () => <Home />,
  "/about": () => <About />,
  "/leadership": () => <Leadership />,
  "/ranks": () => <Ranks />,
  "/membership": () => <Membership />,
  "/hall-of-honour": () => <HallOfHonour />,
  "/history": () => <History />,
  "/announcements": () => <Announcements />,
  "/gallery": () => <Gallery />,
  "/constitution": () => <Constitution />,
  "/contact": () => <Contact />,
  "/privacy-policy": () => <PrivacyPolicy />,
  "/terms-of-use": () => <TermsOfUse />,
  "/cookie-policy": () => <CookiePolicy />,
  "/help": () => <HelpPage />,

  /* Authentication */
  "/login": () => <Login />,
  "/register": () => <Register />,
  "/forgot-password": () => <ForgotPassword />,
  "/reset-password": () => <ResetPassword />,
  "/verify-email": () => <VerifyEmail />,
  "/two-factor": () => <TwoFactor />,
  "/passkey": () => <Passkey />,

  /* Member portal (signed in) */
  "/dashboard": () => <DashboardGate />,
  "/membership-card": () => member(<MembershipCardPage />),
  "/attendance": () => member(<AttendancePage />),
  "/payments": () => member(<PaymentsPage />),
  "/payments/checkout": () => member(<CheckoutPage />),
  "/payments/receipt": () => member(<ReceiptPage />),
  "/member-announcements": () => member(<MemberAnnouncements />),
  "/voting": () => member(<VotingPage />),
  "/support": () => member(<SupportPage />),
  "/notifications": () => member(<NotificationsPage />),
  "/settings": () => member(<SettingsPage />),

  /* Administration (role-restricted) */
  "/admin": () => staff(<AdminOverview />),
  "/admin/members": () => grandmaster(<AdminMembers />),
  "/admin/applications": () => grandmaster(<AdminApplications />),
  "/admin/ranks": () => grandmaster(<AdminRanks />),
  "/admin/attendance": () => staff(<AdminAttendance />),
  "/admin/payments": () => grandmaster(<AdminPayments />),
  "/admin/content": () => staff(<AdminContent />),
  "/admin/voting": () => staff(<AdminVoting />),
  "/admin/support": () => staff(<AdminSupport />),
  "/admin/logs": () => grandmaster(<AdminLogs />),
  "/admin/settings": () => grandmaster(<AdminSettings />),
};

function CurrentPage() {
  const { path } = useRoute();
  const render = ROUTES[path];
  return <>{render ? render() : <NotFound />}</>;
}

export default function App() {
  return (
    <RouterProvider>
      <ToastProvider>
        <AuthProvider>
          <CurrentPage />
        </AuthProvider>
      </ToastProvider>
    </RouterProvider>
  );
}
