import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, Fingerprint, KeyRound, Loader2, Lock, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { Emblem } from "../components/Emblem";
import { GoldButton, Field, Input, PendingNotice } from "../lib/ui";
import { useAuth } from "../lib/auth";
import { ROLE_HOME } from "../lib/guards";
import { supabase, describeDbError } from "../lib/supabase";
import { Link, useRoute } from "../lib/router";
import { IMAGES, MOTTO } from "../lib/data";

/* ---------- Shared auth shell ---------- */
function AuthShell({ title, subtitle, children, wide = false }: { title: string; subtitle: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen bg-ink">
      <aside className="relative hidden w-[44%] overflow-hidden lg:block" aria-hidden>
        <img src={IMAGES.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/35 to-ink" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
        <div className="relative flex h-full flex-col items-center justify-center px-12 text-center">
          <Emblem className="h-24 w-24" />
          <p className="mt-7 font-display text-2xl font-bold tracking-[0.32em] text-ivory">VELMONT</p>
          <p className="mt-1 font-display text-[10px] font-medium tracking-[0.6em] text-gold">SOCIETY</p>
          <p className="mt-8 max-w-sm font-accent text-[19px] italic leading-relaxed text-parchment/90">“{MOTTO}”</p>
        </div>
        <p className="absolute inset-x-0 bottom-6 text-center font-display text-[9px] tracking-[0.4em] text-sand/50">MEMBERS ONLY BEYOND THIS POINT</p>
      </aside>
      <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
        <div className={`w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
          <Link to="/" className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-faint transition hover:text-goldbright"><ArrowLeft className="h-4 w-4" /> RETURN TO THE PUBLIC SITE</Link>
          <div className="mt-8 flex items-center gap-3 lg:hidden">
            <Emblem className="h-10 w-10" />
            <span className="font-display text-[15px] font-bold tracking-[0.3em] text-ivory">VELMONT <span className="text-gold">SOCIETY</span></span>
          </div>
          <h1 className="mt-6 font-display text-[30px] font-semibold leading-tight text-ivory">{title}</h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

function NotConnected({ action }: { action: string }) {
  return (
    <div className="anim-rise" role="status">
      <PendingNotice title="Authentication not yet connected">
        <p>{action ? `${action} ` : ""}The Society's authentication service (Supabase Auth) has not been connected to this interface, so no account has been accessed, created or modified, and nothing you entered has been transmitted.</p>
        <p className="mt-2">You may preview the members' area exactly as it will appear:</p>
      </PendingNotice>
      <Link to="/dashboard" className="mt-5 flex items-center justify-center gap-2.5 border border-gold/60 px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-goldbright transition hover:bg-gold/10">
        PREVIEW THE MEMBER DASHBOARD →
      </Link>
    </div>
  );
}

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0..5
}
function StrengthMeter({ pw }: { pw: string }) {
  const s = strength(pw);
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  const colors = ["bg-red-500", "bg-red-400", "bg-amber-400", "bg-yellow-300", "bg-emerald-400", "bg-emerald-300"];
  return (
    <div className="mt-2.5" aria-live="polite">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < s ? colors[s] : "bg-white/12"}`} />)}
      </div>
      <p className="mt-1.5 text-[11.5px] text-faint">Password strength: <span className="text-sand">{pw ? labels[s] : "—"}</span> · Use 12+ characters with mixed case, numbers and symbols.</p>
    </div>
  );
}

/* ---------- Six-box code input ---------- */
function CodeInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, " ").slice(0, 6).split("");
  const setDigit = (i: number, d: string) => {
    const clean = d.replace(/\D/g, "").slice(-1);
    const arr = value.split("");
    arr[i] = clean;
    const next = arr.join("").slice(0, 6);
    onChange(next);
    if (clean && i < 5) refs.current[i + 1]?.focus();
  };
  return (
    <div>
      <span className="mb-2 block font-display text-[10px] font-semibold tracking-[0.3em] text-gold">{label.toUpperCase()}</span>
      <div className="flex gap-2.5" role="group" aria-label={label}>
        {digits.map((d, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} value={d.trim()} onChange={(e) => setDigit(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus(); }}
            onPaste={i === 0 ? (e) => { e.preventDefault(); const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); onChange(t); refs.current[Math.min(t.length, 5)]?.focus(); } : undefined}
            inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`Digit ${i + 1}`}
            className="h-14 w-full min-w-0 border border-white/15 bg-[#0d0b09] text-center font-display text-xl font-bold text-goldbright" />
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   GOOGLE SIGN-IN (official Google logo)
============================================================ */
function GoogleIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google logo">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function GoogleButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex w-full items-center justify-center gap-3 border border-white/15 bg-[#f7f2e5] px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.22em] text-[#241c0d] shadow-[0_8px_22px_rgba(0,0,0,0.35)] transition hover:border-gold/60 hover:bg-[#fdfaf1] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin text-[#241c0d]" /> : <GoogleIcon />}
      {loading ? "REDIRECTING TO GOOGLE…" : "CONTINUE WITH GOOGLE"}
    </button>
  );
}

function AuthDivider() {
  return (
    <div className="flex items-center gap-4 py-1" aria-hidden>
      <span className="h-px flex-1 bg-white/10" />
      <span className="font-display text-[9px] tracking-[0.34em] text-faint">OR</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="anim-fade flex items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function readOAuthReturnError(): string | null {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("error_description") ?? params.get("error");
  if (!raw) return null;
  return /access_denied/i.test(raw)
    ? "Google sign-in was cancelled or the request was denied. You can try again, or sign in with your password below."
    : decodeURIComponent(raw.replace(/\+/g, " "));
}

/* ================= LOGIN ================= */
export function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleErr, setGoogleErr] = useState<string | null>(null);
  const { signIn, signInWithGoogle, user, role, roleLoading, initializing, configured } = useAuth();
  const { navigate } = useRoute();
  useEffect(() => {
    // Already signed in? Go straight to the dashboard for this role.
    if (!initializing && !roleLoading && user) navigate(ROLE_HOME[role ?? "member"]);
  }, [initializing, roleLoading, user, role, navigate]);
  useEffect(() => {
    const oauthError = readOAuthReturnError();
    if (oauthError) setFormError(oauthError);
  }, []);
  const handleGoogle = () => {
    setGoogleErr(null);
    setGoogleBusy(true);
    void signInWithGoogle().then(({ error }) => {
      setGoogleBusy(false);
      if (error) setGoogleErr(error);
    });
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!emailOk(email)) errs.email = "Enter a valid email address.";
    if (pw.length < 1) errs.pw = "Enter your password.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError(null);
    if (!configured) {
      // Demo fallback when no Supabase credentials are present.
      window.setTimeout(() => { setBusy(false); setDone(true); }, 1000);
      return;
    }
    void signIn(email, pw).then(({ error, role: signedInRole }) => {
      setBusy(false);
      if (error) setFormError(error);
      else navigate(ROLE_HOME[signedInRole ?? "member"]);
    });
  };
  return (
    <AuthShell title="Member Login" subtitle="Sign in to the members' portal. Access is restricted to admitted members of the Society.">
      {done ? <NotConnected action="Your credentials passed frontend validation." /> : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Email Address" error={errors.email}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} /></Field>
          <Field label="Password" error={errors.pw}><Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Your password" autoComplete="current-password" invalid={!!errors.pw} /></Field>
          <div className="flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-muted"><input type="checkbox" className="h-4 w-4 accent-[#c6a15b]" /> Remember this device</label>
            <Link to="/forgot-password" className="font-semibold text-goldbright hover:underline underline-offset-4">Forgot password?</Link>
          </div>
          {formError && (
            <div role="alert" className="anim-fade flex items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "VERIFYING CREDENTIALS…" : "SIGN IN"}</GoldButton>

          <AuthDivider />

          {googleErr && <ErrorBanner message={googleErr} />}
          <GoogleButton onClick={handleGoogle} loading={googleBusy} />

          <p className="pt-1 text-center text-[13px] text-muted">
            <Link to="/passkey" className="font-semibold text-goldbright hover:underline underline-offset-4"><Fingerprint className="mr-1.5 inline h-4 w-4 text-gold" />Sign in with a passkey</Link>
            {" · "}
            <Link to="/forgot-password" className="text-faint hover:text-goldbright">Forgot password?</Link>
          </p>
          <p className="pt-2 text-center text-[13px] text-muted">Not yet a member account? <Link to="/register" className="font-semibold text-goldbright hover:underline underline-offset-4">Register</Link> · <Link to="/two-factor" className="text-faint hover:text-goldbright">Two-factor sign-in</Link></p>
          {configured ? (
            <p className="mt-2 flex items-center justify-center gap-2 text-center text-[11.5px] text-faint">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
              Connected to Supabase Auth — credentials are verified against the live service.
            </p>
          ) : (
            <PendingNotice className="mt-2">Authentication is not yet connected. This screen validates input in your browser only and cannot sign you in. Use “Preview the member dashboard” after submitting to explore the portal interface.</PendingNotice>
          )}
        </form>
      )}
    </AuthShell>
  );
}

/* ================= REGISTER ================= */
export function Register() {
  const [f, setF] = useState({ name: "", email: "", memberId: "", pw: "", pw2: "", terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleErr, setGoogleErr] = useState<string | null>(null);
  const { signUp, signInWithGoogle, user, role, roleLoading, initializing, configured } = useAuth();
  const { navigate } = useRoute();
  useEffect(() => {
    if (!initializing && !roleLoading && user) navigate(ROLE_HOME[role ?? "member"]);
  }, [initializing, roleLoading, user, role, navigate]);
  const handleGoogle = () => {
    setGoogleErr(null);
    setGoogleBusy(true);
    void signInWithGoogle().then(({ error }) => {
      setGoogleBusy(false);
      if (error) setGoogleErr(error);
    });
  };
  const set = (k: string, v: string | boolean) => { setF((p) => ({ ...p, [k]: v })); setErrors((p) => ({ ...p, [k]: "" })); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (f.name.trim().length < 3) errs.name = "Enter your full name as it appears on the Society roll.";
    if (!emailOk(f.email)) errs.email = "Enter a valid email address.";
    if (f.memberId && !/^VLM-/i.test(f.memberId)) errs.memberId = "Membership IDs begin with “VLM-”. Leave blank if you are a candidate.";
    if (strength(f.pw) < 3) errs.pw = "Choose a stronger password (12+ characters, mixed case, number, symbol).";
    if (f.pw2 !== f.pw) errs.pw2 = "Passwords do not match.";
    if (!f.terms) errs.terms = "You must accept the Terms of Use and Privacy Policy.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError(null);
    if (!configured) {
      // Demo fallback when no Supabase credentials are present.
      window.setTimeout(() => { setBusy(false); setDone(true); }, 1100);
      return;
    }
    void (async () => {
      // 1) Create the account (duplicate emails are refused by Supabase Auth).
      const { error, needsEmailConfirmation, role: newRole } = await signUp(f.email, f.pw, { fullName: f.name, membershipId: f.memberId });
      if (error) { setBusy(false); setFormError(error); return; }
      // 2) File the registration record in the Society's existing submissions
      //    register (duplicate filings are refused by a database constraint).
      try {
        await supabase!.from("form_submissions").insert({
          name: f.name,
          message: `Membership registration — Email: ${f.email}; Membership ID: ${f.memberId || "candidate (none provided)"}`,
        });
      } catch {
        /* account is created; the office can read it from the member register */
      }
      setBusy(false);
      if (needsEmailConfirmation) setDone(true);
      else navigate(ROLE_HOME[newRole ?? "member"]);
    })();
  };
  return (
    <AuthShell title="Create Your Account" subtitle="Portal accounts are issued to admitted members. Candidates may register an account to follow their application once the system is live." wide>
      {done ? (
        configured ? (
          <div className="anim-rise" role="status">
            <div className="border border-gold/40 bg-gold/[0.05] p-6 text-center">
              <Mail className="mx-auto h-10 w-10 text-gold" />
              <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">CHECK YOUR EMAIL</h2>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your account has been created. A confirmation link is on its way to <span className="text-goldbright">{f.email}</span> — open it to activate the account, then sign in.</p>
            </div>
            <Link to="/login" className="mt-5 flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">GO TO SIGN IN →</Link>
            <p className="mt-4 text-center text-[12px] text-faint">Nothing arrived? Check your spam folder — the message can take a minute.</p>
          </div>
        ) : (
          <div className="anim-rise">
            <div className="border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
              <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
              <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">REGISTRATION VALIDATED</h2>
              <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">Your details passed validation. The next step would normally be email verification — you can preview that screen below. No account has been created yet.</p>
            </div>
            <Link to="/verify-email" className="mt-5 flex items-center justify-center gap-2.5 bg-gradient-to-b from-goldbright via-gold to-golddeep px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-[#171106] transition hover:brightness-110">PREVIEW EMAIL VERIFICATION →</Link>
            <NotConnected action="" />
          </div>
        )
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full Name" error={errors.name}><Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="As on the Society roll" autoComplete="name" invalid={!!errors.name} /></Field>
            <Field label="Email Address" error={errors.email}><Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" invalid={!!errors.email} /></Field>
          </div>
          <Field label="Membership ID (members only)" error={errors.memberId} hint="Admitted members: enter the ID on your membership card to link your account. Candidates may leave this blank.">
            <Input value={f.memberId} onChange={(e) => set("memberId", e.target.value)} placeholder="VLM-____-____" invalid={!!errors.memberId} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Field label="Password" error={errors.pw}><Input type="password" value={f.pw} onChange={(e) => set("pw", e.target.value)} placeholder="Create a password" autoComplete="new-password" invalid={!!errors.pw} /></Field>
              <StrengthMeter pw={f.pw} />
            </div>
            <Field label="Confirm Password" error={errors.pw2}><Input type="password" value={f.pw2} onChange={(e) => set("pw2", e.target.value)} placeholder="Repeat the password" autoComplete="new-password" invalid={!!errors.pw2} /></Field>
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-muted">
            <input type="checkbox" checked={f.terms} onChange={(e) => set("terms", e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#c6a15b]" />
            <span>I accept the <Link to="/terms-of-use" className="text-goldbright underline underline-offset-2">Terms of Use</Link> and <Link to="/privacy-policy" className="text-goldbright underline underline-offset-2">Privacy Policy</Link>, and I understand that portal accounts are issued only to admitted members of the Society.</span>
          </label>
          {errors.terms && <p className="-mt-2 text-[12px] font-medium text-red-400">{errors.terms}</p>}
          {formError && (
            <div role="alert" className="anim-fade flex items-start gap-3 border border-red-400/40 bg-red-400/[0.07] px-4 py-3.5 text-[13px] leading-relaxed text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "CREATING ACCOUNT…" : "REGISTER"}</GoldButton>

          <AuthDivider />

          {googleErr && <ErrorBanner message={googleErr} />}
          <GoogleButton onClick={handleGoogle} loading={googleBusy} />

          <p className="text-center text-[13px] text-muted">Already registered? <Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Sign in</Link></p>
          {configured ? (
            <p className="flex items-center justify-center gap-2 text-center text-[11.5px] text-faint">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
              Connected to Supabase Auth — the account is created on the live service.
            </p>
          ) : (
            <PendingNotice>Registration is a frontend interface only. It will be connected to Supabase Auth; email verification and server-side checks are not active, and no data entered here is stored.</PendingNotice>
          )}
        </form>
      )}
    </AuthShell>
  );
}

/* ================= FORGOT PASSWORD ================= */
export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) { setError("Enter the email address associated with your account."); return; }
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 1000);
  };
  return (
    <AuthShell title="Forgot Password" subtitle="Enter your account email and we will send a secure reset link — once the mail service is connected.">
      {done ? (
        <div className="anim-rise">
          <div className="border border-gold/40 bg-gold/[0.05] p-6 text-center" role="status">
            <Mail className="mx-auto h-10 w-10 text-gold" />
            <h2 className="mt-4 font-display text-lg font-semibold tracking-[0.14em] text-ivory">REQUEST RECORDED — INTERFACE ONLY</h2>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-muted">A reset link would now be sent to <span className="text-goldbright">{email}</span>. No email has been sent — the mail service is not yet connected to this interface.</p>
          </div>
          <Link to="/reset-password" className="mt-5 flex items-center justify-center gap-2.5 border border-gold/60 px-6 py-3.5 font-display text-[11.5px] font-bold tracking-[0.26em] text-goldbright transition hover:bg-gold/10">PREVIEW THE RESET SCREEN →</Link>
          <p className="mt-5 text-center text-[13px] text-muted"><Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Return to sign in</Link></p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Account Email" error={error}><Input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@example.com" autoComplete="email" invalid={!!error} /></Field>
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "SENDING LINK…" : "SEND RESET LINK"}</GoldButton>
          <p className="text-center text-[13px] text-muted">Remembered it after all? <Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Sign in</Link></p>
          <PendingNotice>Password recovery requires the email service and Supabase Auth. This screen cannot reset a real password and sends no email.</PendingNotice>
        </form>
      )}
    </AuthShell>
  );
}

/* ================= RESET PASSWORD ================= */
export function ResetPassword() {
  const [f, setF] = useState({ pw: "", pw2: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (strength(f.pw) < 3) errs.pw = "Choose a stronger password (12+ characters, mixed case, number, symbol).";
    if (f.pw2 !== f.pw) errs.pw2 = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 1000);
  };
  return (
    <AuthShell title="Reset Your Password" subtitle="Choose a new password for your account. This screen is reached from a secure email link in the live system.">
      {done ? <NotConnected action="Your new password passed validation and the two entries match." /> : (
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Reset Token" hint="In the live system this is carried securely by your email link and is never typed by hand.">
            <Input value="•••••••••••••••••••• (from email link)" readOnly aria-readonly className="text-faint" />
          </Field>
          <div>
            <Field label="New Password" error={errors.pw}><Input type="password" value={f.pw} onChange={(e) => { setF({ ...f, pw: e.target.value }); setErrors({ ...errors, pw: "" }); }} placeholder="Create a new password" autoComplete="new-password" invalid={!!errors.pw} /></Field>
            <StrengthMeter pw={f.pw} />
          </div>
          <Field label="Confirm New Password" error={errors.pw2}><Input type="password" value={f.pw2} onChange={(e) => { setF({ ...f, pw2: e.target.value }); setErrors({ ...errors, pw2: "" }); }} placeholder="Repeat the new password" autoComplete="new-password" invalid={!!errors.pw2} /></Field>
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "UPDATING PASSWORD…" : "SET NEW PASSWORD"}</GoldButton>
          <PendingNotice>Resets are completed server-side in the live system. This interface cannot change any real password.</PendingNotice>
        </form>
      )}
    </AuthShell>
  );
}

/* ================= EMAIL VERIFICATION ================= */
export function VerifyEmail() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [seconds, setSeconds] = useState(45);
  const [resent, setResent] = useState(false);
  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.replace(/\s/g, "").length < 6) { setError("Enter the full six-digit code."); return; }
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 1000);
  };
  return (
    <AuthShell title="Verify Your Email" subtitle="A six-digit code would be sent to your email address in the live system. Enter any six digits to preview this screen's behaviour.">
      {done ? <NotConnected action="The verification code format was accepted." /> : (
        <form onSubmit={submit} noValidate className="space-y-6">
          <CodeInput label="Verification Code" value={code} onChange={(v) => { setCode(v); setError(""); }} />
          {error && <p className="-mt-3 text-[12px] font-medium text-red-400">{error}</p>}
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "VERIFYING…" : "VERIFY EMAIL"}</GoldButton>
          <p className="text-center text-[13px] text-muted">
            {seconds > 0 ? <>Didn't receive it? You may resend in <span className="font-semibold text-sand">{seconds}s</span></> : (
              <button type="button" onClick={() => { setSeconds(60); setResent(true); }} className="font-semibold text-goldbright hover:underline underline-offset-4">Resend verification code</button>
            )}
          </p>
          {resent && <p className="anim-fade text-center text-[12.5px] text-goldpale/85">A new code would be issued in the live system. No email has been sent.</p>}
          <PendingNotice>Email verification activates with Supabase Auth and the Society's mail service. Codes are neither generated nor checked by this interface.</PendingNotice>
        </form>
      )}
    </AuthShell>
  );
}

/* ================= TWO-FACTOR ================= */
export function TwoFactor() {
  const [method, setMethod] = useState<"app" | "sms">("app");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.replace(/\s/g, "").length < 6) { setError("Enter the full six-digit code."); return; }
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setDone(true); }, 1000);
  };
  return (
    <AuthShell title="Two-Factor Authentication" subtitle="A second proof of identity protects your membership account. Choose your enrolled method and enter the current code.">
      {done ? <NotConnected action="The two-factor code format was accepted." /> : (
        <form onSubmit={submit} noValidate className="space-y-6">
          <div className="grid grid-cols-2 gap-px border border-white/12 bg-white/12" role="tablist" aria-label="Second factor method">
            {([["app", "Authenticator App", <ShieldCheck key="a" className="h-4 w-4" />], ["sms", "Text Message", <Smartphone key="s" className="h-4 w-4" />]] as const).map(([m, label, icon]) => (
              <button key={m} type="button" role="tab" aria-selected={method === m} onClick={() => setMethod(m)}
                className={`flex items-center justify-center gap-2 px-3 py-3 font-display text-[10px] font-semibold tracking-[0.18em] transition ${method === m ? "bg-gold text-[#171106]" : "bg-[#0d0b09] text-muted hover:text-ivory"}`}>
                {icon}{label.toUpperCase()}
              </button>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed text-muted">{method === "app" ? "Open your authenticator app and enter the six-digit code shown for “Velmont Society”." : "A six-digit code would be sent by text message to your enrolled number (your enrolled number)."}</p>
          <CodeInput label="Six-Digit Code" value={code} onChange={(v) => { setCode(v); setError(""); }} />
          {error && <p className="-mt-3 text-[12px] font-medium text-red-400">{error}</p>}
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted"><input type="checkbox" className="h-4 w-4 accent-[#c6a15b]" /> Trust this device for 30 days</label>
          <GoldButton type="submit" loading={busy} className="w-full" disabled={busy}>{busy ? "CONFIRMING…" : "CONFIRM & SIGN IN"}</GoldButton>
          <p className="text-center text-[13px] text-muted">Lost your second factor? <Link to="/support" className="font-semibold text-goldbright hover:underline underline-offset-4">Contact the Society office</Link></p>
          <PendingNotice>Two-factor verification is enforced server-side in the live system. This interface validates code format only — it grants no access and provides no real protection by itself.</PendingNotice>
        </form>
      )}
    </AuthShell>
  );
}

/* ================= PASSKEY ================= */
export function Passkey() {
  const { path } = useRoute();
  void path;
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const supported = typeof window !== "undefined" && "PublicKeyCredential" in window;
  const begin = () => {
    setBusy(true);
    window.setTimeout(() => { setBusy(false); setAttempted(true); }, 1200);
  };
  return (
    <AuthShell title="Passkey Sign-In" subtitle="Sign in with your fingerprint, face, or device PIN. Passkeys are phishing-resistant and unique to this site.">
      <div className="space-y-6">
        <div className="flex flex-col items-center border border-gold/25 bg-panel px-6 py-9 text-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-gold/50 bg-gold/[0.07]">
            <Fingerprint className="h-10 w-10 text-gold" />
          </span>
          <p className="mt-5 max-w-xs text-[13.5px] leading-relaxed text-muted">Your device will ask you to confirm your identity. Your biometric data never leaves your device — the Society receives only a cryptographic proof.</p>
          <p className="mt-4 inline-flex items-center gap-2 border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] tracking-wide text-sand">
            <KeyRound className="h-3.5 w-3.5 text-gold" /> WebAuthn on this device: <span className={supported ? "text-emerald-300" : "text-red-300"}>{supported ? "Supported" : "Not detected"}</span>
          </p>
          <GoldButton onClick={begin} loading={busy} className="mt-7 w-full sm:w-auto" disabled={busy}>
            {busy ? "WAITING FOR DEVICE…" : <><Fingerprint className="h-4 w-4" /> SIGN IN WITH A PASSKEY</>}
          </GoldButton>
        </div>
        {attempted && <NotConnected action="The passkey ceremony cannot complete without the authentication server." />}
        <div className="grid gap-3 text-[13px] text-muted">
          {[["No password to steal", "Passkeys cannot be phished or reused on another site."], ["Enrolment", "Passkeys are enrolled from Settings → Security after you sign in with your password, once accounts are live."], ["Recovery", "Lost devices are handled by the Society office with identity verification — never by email alone."]].map(([t, d]) => (
            <p key={t} className="flex gap-3"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span><span className="font-semibold text-sand">{t}.</span> {d}</span></p>
          ))}
        </div>
        <p className="text-center text-[13px] text-muted">Prefer a password? <Link to="/login" className="font-semibold text-goldbright hover:underline underline-offset-4">Sign in with password</Link></p>
        <PendingNotice>Passkey (WebAuthn) sign-in requires the connected authentication server and enrolled credentials. This screen demonstrates the interface only and performs no real authentication.</PendingNotice>
      </div>
    </AuthShell>
  );
}
