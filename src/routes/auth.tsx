import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/state/auth-store";
import { N35Mark } from "@/components/layout/N35Mark";
import { Button } from "@/components/ui/button";
import { detectBrowserTimezone } from "@/lib/timezone";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · N3:5" },
      {
        name: "description",
        content: "Sign in or create your private personal wellbeing account in N3:5.",
      },
      { property: "og:title", content: "Sign in · N3:5" },
      {
        property: "og:description",
        content: "Sign in or create your private personal wellbeing account in N3:5.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type AuthTab = "signin" | "signup" | "forgot";

function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AuthTab>("signin");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      void navigate({ to: "/", replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      toast.error("Please enter your email address.");
      return;
    }
    setNotice(null);
    setSubmitting(true);

    try {
      if (tab === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        setNotice(
          "If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder.",
        );
        return;
      }

      if (password.length < 8) {
        toast.error("Password must be at least 8 characters.");
        return;
      }

      if (tab === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              display_name: displayName.trim(),
              timezone: detectBrowserTimezone(),
            },
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (data.session) {
          toast.success("Welcome to your private N3:5 space.");
          void navigate({ to: "/", replace: true });
        } else {
          setNotice(
            "Account created. Please check your email to confirm your address before signing in.",
          );
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Signed in to your private account.");
      void navigate({ to: "/", replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setGoogleBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message || "Google sign-in could not be completed.");
        return;
      }
      if (result.redirected) return;
      toast.success("Signed in with Google.");
      void navigate({ to: "/", replace: true });
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link to="/" aria-label="Return to N3:5 Home">
            <N35Mark layout="stacked" />
          </Link>
          <h1 className="mt-4 font-editorial text-2xl font-medium text-foreground">
            {tab === "signin"
              ? "Welcome back"
              : tab === "signup"
                ? "Create your private space"
                : "Reset your password"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {tab === "forgot"
              ? "We will send a secure recovery link to your email."
              : "Your reflections stay strictly private and personal."}
          </p>
        </div>

        <div className="surface-card p-6 sm:p-7">
          {tab !== "forgot" && (
            <div className="mb-5 grid grid-cols-2 rounded-xl border border-border bg-surface-tinted p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setNotice(null);
                }}
                className={`cursor-pointer rounded-lg py-2 transition-colors ${
                  tab === "signin"
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("signup");
                  setNotice(null);
                }}
                className={`cursor-pointer rounded-lg py-2 transition-colors ${
                  tab === "signup"
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Create account
              </button>
            </div>
          )}

          {notice && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-primary/25 bg-primary-soft/50 p-3.5 text-xs leading-relaxed text-foreground">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{notice}</span>
            </div>
          )}

          {tab !== "forgot" && (
            <div className="mb-5 space-y-3">
              <button
                type="button"
                disabled={googleBusy || submitting}
                onClick={() => void handleGoogleSignIn()}
                className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-[#747775] bg-[#FFFFFF] px-3 text-[14px] leading-[20px] font-medium text-[#1F1F1F] transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  aria-hidden="true"
                  className="mr-[10px] shrink-0"
                >
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>{googleBusy ? "Connecting…" : "Continue with Google"}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                <span>or with email</span>
                <span className="h-px flex-1 bg-border" />
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            {tab === "signup" && (
              <div>
                <label
                  htmlFor="auth-display-name"
                  className="block text-xs font-medium text-foreground/85"
                >
                  First name (optional)
                </label>
                <input
                  id="auth-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Used for your greeting"
                  autoComplete="given-name"
                  className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-foreground/85">
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-input bg-background py-2.5 pr-3.5 pl-10 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                />
              </div>
            </div>

            {tab !== "forgot" && (
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-foreground/85"
                  >
                    Password
                  </label>
                  {tab === "signin" && (
                    <button
                      type="button"
                      onClick={() => {
                        setTab("forgot");
                        setNotice(null);
                      }}
                      className="cursor-pointer text-xs text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tab === "signup" ? "At least 8 characters" : "Enter your password"}
                    autoComplete={tab === "signup" ? "new-password" : "current-password"}
                    className="w-full rounded-xl border border-input bg-background py-2.5 pr-3.5 pl-10 text-sm text-foreground focus:border-primary/50 focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting || googleBusy}>
              {submitting
                ? "Please wait…"
                : tab === "signin"
                  ? "Sign in"
                  : tab === "signup"
                    ? "Create account"
                    : "Send reset link"}
            </Button>

            {tab === "forgot" && (
              <button
                type="button"
                onClick={() => {
                  setTab("signin");
                  setNotice(null);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 pt-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to sign in
              </button>
            )}
          </form>
        </div>

        <div className="flex flex-col items-center gap-3 text-center">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Private B2C account · No employer access · Non-clinical wellbeing tool
          </p>
          <Link
            to="/"
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            Continue exploring in demo mode without signing in
          </Link>
        </div>
      </div>
    </div>
  );
}
