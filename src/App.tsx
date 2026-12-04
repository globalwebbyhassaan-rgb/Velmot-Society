import type { ReactNode } from "react";
import { RouterProvider, useRoute, Link } from "./lib/router";
import { ToastProvider } from "./lib/ui";
import { AuthProvider } from "./lib/auth";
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
  "/dashboard": () => <MemberDashboard />,
  "/membership-card": () => <MembershipCardPage />,
  "/attendance": () => <AttendancePage />,
  "/payments": () => <PaymentsPage />,
  "/payments/checkout": () => <CheckoutPage />,
  "/payments/receipt": () => <ReceiptPage />,
  "/member-announcements": () => <MemberAnnouncements />,
  "/voting": () => <VotingPage />,
  "/support": () => <SupportPage />,
  "/notifications": () => <NotificationsPage />,
  "/settings": () => <SettingsPage />,
  "/help": () => <HelpPage />,
  "/admin": () => <AdminOverview />,
  "/admin/members": () => <AdminMembers />,
  "/admin/applications": () => <AdminApplications />,
  "/admin/ranks": () => <AdminRanks />,
  "/admin/attendance": () => <AdminAttendance />,
  "/admin/payments": () => <AdminPayments />,
  "/admin/content": () => <AdminContent />,
  "/admin/voting": () => <AdminVoting />,
  "/admin/support": () => <AdminSupport />,
  "/admin/logs": () => <AdminLogs />,
  "/admin/settings": () => <AdminSettings />,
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
