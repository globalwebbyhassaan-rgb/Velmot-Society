import { useEffect, type ReactNode } from "react";
import { RouterProvider, useRoute, Link } from "./lib/router";
import { ToastProvider } from "./lib/ui";
import { AuthProvider, useAuth } from "./lib/auth";
import { RequireAuth } from "./components/Guards";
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
import { MemberDailyPage, AdminDailyAttendancePage } from "./pages/DailyAttendance";
import { MemberDailyVerify, OfficerDailyVerify } from "./pages/DailyVerify";
import { AdminOverview, AdminMembers, AdminApplications, AdminRanks, AdminAttendance, AdminMeetings, AdminPayments } from "./pages/Admin";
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

const MEMBER = (node: ReactNode) => <RequireAuth>{node}</RequireAuth>;
const OFFICER = (node: ReactNode) => <RequireAuth role={["leadership", "grandmaster"]}>{node}</RequireAuth>;

const ROUTES: Record<string, () => ReactNode> = {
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
  "/login": () => <Login />,
  "/register": () => <Register />,
  "/forgot-password": () => <ForgotPassword />,
  "/reset-password": () => <ResetPassword />,
  "/verify-email": () => <VerifyEmail />,
  "/two-factor": () => <TwoFactor />,
  "/passkey": () => <Passkey />,
  "/auth/redirect": () => <AuthRedirect />,
  "/dashboard": () => MEMBER(<MemberDashboard />),
  "/membership-card": () => MEMBER(<MembershipCardPage />),
  "/attendance": () => MEMBER(<AttendancePage />),
  "/daily-attendance": () => MEMBER(<MemberDailyPage />),
  "/daily-attendance/verify": () => MEMBER(<MemberDailyVerify />),
  "/payments": () => MEMBER(<PaymentsPage />),
  "/payments/checkout": () => MEMBER(<CheckoutPage />),
  "/payments/receipt": () => MEMBER(<ReceiptPage />),
  "/member-announcements": () => MEMBER(<MemberAnnouncements />),
  "/voting": () => MEMBER(<VotingPage />),
  "/support": () => MEMBER(<SupportPage />),
  "/notifications": () => MEMBER(<NotificationsPage />),
  "/settings": () => MEMBER(<SettingsPage />),
  "/help": () => <HelpPage />,
  "/admin": () => OFFICER(<AdminOverview />),
  "/admin/members": () => OFFICER(<AdminMembers />),
  "/admin/applications": () => OFFICER(<AdminApplications />),
  "/admin/ranks": () => OFFICER(<AdminRanks />),
  "/admin/attendance": () => OFFICER(<AdminAttendance />),
  "/admin/daily-attendance": () => OFFICER(<AdminDailyAttendancePage />),
  "/admin/daily-attendance/verify": () => OFFICER(<OfficerDailyVerify />),
  "/admin/meetings": () => OFFICER(<AdminMeetings />),
  "/admin/payments": () => OFFICER(<AdminPayments />),
  "/admin/content": () => OFFICER(<AdminContent />),
  "/admin/voting": () => OFFICER(<AdminVoting />),
  "/admin/support": () => OFFICER(<AdminSupport />),
  "/admin/logs": () => OFFICER(<AdminLogs />),
  "/admin/settings": () => OFFICER(<AdminSettings />),
};

function AuthRedirect() {
  const { user, initializing } = useAuth();
  const { navigate } = useRoute();
  useEffect(() => { if (!initializing && user) navigate("/dashboard"); }, [initializing, user, navigate]);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink px-5 text-center" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" aria-hidden />
      <p className="font-display text-[10.5px] font-semibold tracking-[0.34em] text-muted">{initializing || user ? "COMPLETING SIGN-IN…" : "SIGNED OUT"}</p>
      {!initializing && !user && (
        <Link to="/login" className="font-display text-[10.5px] font-bold tracking-[0.24em] text-goldbright hover:underline underline-offset-4">RETURN TO SIGN IN →</Link>
      )}
    </div>
  );
}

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
