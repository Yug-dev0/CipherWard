import clsx from "clsx";
import { Building2, CheckCircle2, Eye, EyeOff, Lock, ScanLine, ShieldCheck } from "../components/icons";
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Logo } from "../components/Layout";
import GlobalWaveBackground from "../landing/GlobalWaveBackground";
import { Alert, Button, Field, Segmented, inputCls } from "../components/ui";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { firebaseConfigured } from "../lib/firebase-config";
import { ThemeToggle } from "../lib/theme";

const HIGHLIGHTS = [
  { icon: ScanLine, title: "11-layer deterministic detection", detail: "Catches Aadhaar, ABHA, phones, and Indic names without generative LLMs." },
  { icon: ShieldCheck, title: "Fail-closed SHA-256 release gate", detail: "Independent verification re-reads saved bytes before approval." },
  { icon: Lock, title: "Assume-breach envelope encryption", detail: "AES-256-GCM blobs, hash-chained audit logs, and recipient leak tracing." },
];

export default function Login() {
  const { me, login, loading, refresh } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signupOn, setSignupOn] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [org, setOrg] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<{ signup: boolean }>("/api/auth/config").then((c) => setSignupOn(c.signup)).catch(() => undefined);
  }, []);
  if (!loading && me) return <Navigate to="/" replace />;

  const strength = password.length === 0 ? 0 : Math.min(4,
    (password.length >= 10 ? 1 : 0) +
    (/[a-z]/i.test(password) && /\d/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0) +
    (password.length >= 14 ? 1 : 0)
  );

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "signin") await login(email, password);
      else {
        if (firebaseConfigured) await (await import("../lib/firebase")).firebaseSignIn(email, password, { organisation: org, name });
        else await api.post("/api/auth/signup", { organisation: org, name, email, password });
        await refresh();
      }
      nav("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <GlobalWaveBackground />
      <div className="absolute right-5 top-5 z-10"><ThemeToggle /></div>

      <div className="relative z-10 grid w-full max-w-[1040px] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_450px]">
        <div className="hidden space-y-8 pr-4 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-500 shadow-sm dark:text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Offline Clinical Privacy Firewall
          </div>
          <div>
            <h1 className="text-[36px] font-bold leading-[1.12] tracking-[-0.04em] text-fg">
              De-identify messy medical records with mathematical proof.
            </h1>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
              Built for English, Hindi, and Hinglish healthcare exports—every detection is explainable, every release is independently verified.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface/90 p-5 shadow-card backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-subtle">Live Pipeline Preview</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified
              </span>
            </div>
            <div className="mt-3.5 space-y-2.5 font-mono text-[12px]">
              <div className="flex items-center justify-between gap-3 rounded-lg bg-raised2/60 px-3 py-2">
                <span className="text-muted">Patient</span>
                <span className="text-fg2">राम शर्मा / SHARMA, RAM → <strong className="text-brand-500 dark:text-brand-300">A.S. Chaturvedi</strong></span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg bg-raised2/60 px-3 py-2">
                <span className="text-muted">Aadhaar</span>
                <span className="text-fg2">Verhoeff validated → <strong className="text-brand-500 dark:text-brand-300">UID-7F3A21</strong></span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-lg bg-raised2/60 px-3 py-2">
                <span className="text-muted">Clinical</span>
                <span className="text-emerald-600 dark:text-emerald-300">Dx &amp; vitals preserved intact</span>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-line bg-surface/90 text-brand-500 dark:text-brand-300">
                  <item.icon className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[13.5px] font-semibold text-fg">{item.title}</div>
                  <div className="text-[12.5px] text-muted">{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[450px] rounded-3xl border border-line bg-surface/90 p-6 shadow-pop backdrop-blur-md sm:p-9">
          <div className="mb-7"><Logo /></div>
          {signupOn && (
            <div className="mb-6">
              <Segmented
                value={mode}
                onChange={(m) => { setMode(m); setError(""); }}
                options={[{ key: "signin", label: "Sign in" }, { key: "signup", label: "Create workspace" }]}
              />
            </div>
          )}
          <h2 className="text-[22px] font-bold tracking-tight text-fg">
            {mode === "signin" ? "Welcome back" : "Create your hospital workspace"}
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
            {mode === "signin" ? "Sign in with your work account." : "It starts empty and private to you. Invite your team whenever you are ready."}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <>
                <Field label="Hospital or organisation">
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
                    <input className={clsx(inputCls, "pl-10")} value={org} onChange={(e) => setOrg(e.target.value)} placeholder="e.g. Asha Clinic, Varanasi" required minLength={2} />
                  </div>
                </Field>
                <Field label="Your name">
                  <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" />
                </Field>
              </>
            )}
            <Field label="Work email">
              <input className={inputCls} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@hospital.org" required />
            </Field>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-fg2">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  className={clsx(inputCls, "pr-11")}
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  aria-describedby={mode === "signup" ? "login-password-hint" : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((shown) => !shown)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-raised2 hover:text-fg"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {mode === "signup" && password && (
                <div className="mt-2 flex gap-1.5">
                  {[0, 1, 2, 3].map((k) => (
                    <div key={k} className={clsx("h-1 flex-1 rounded-full transition", k < strength ? ["bg-rose-500", "bg-amber-500", "bg-brand-500", "bg-emerald-500"][strength - 1] : "bg-raised2")} />
                  ))}
                </div>
              )}
              {mode === "signup" && <span id="login-password-hint" className="mt-1.5 block text-xs text-subtle">At least 10 characters, with letters and numbers</span>}
            </div>
            {error && <Alert>{error}</Alert>}
            <Button variant="primary" size="lg" className="w-full" loading={busy} type="submit">
              {mode === "signin" ? "Sign in" : "Create workspace"}
            </Button>
            <p className="flex items-center justify-center gap-1.5 pt-1 text-[11.5px] text-subtle">
              <Lock className="h-3 w-3" /> {firebaseConfigured ? "Firebase sign-in · HttpOnly session" : "Session in an HttpOnly cookie · securely hashed passwords"}
            </p>
            {firebaseConfigured && mode === "signin" && (
              <button type="button" className="block w-full text-center text-xs font-medium text-brand-500 hover:underline dark:text-brand-300" onClick={async () => {
                try { await (await import("../lib/firebase")).resetFirebasePassword(email); setError("If the account exists, a reset email may be sent."); }
                catch { setError("Could not send a reset email. Check your email and connection."); }
              }}>Forgot password?</button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
