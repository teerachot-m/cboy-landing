"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { Locale } from "@/libs/i18n";
import { LoginForm } from "@/components/modules/auth/login-form";
import { EmailOtpRequestForm } from "@/components/modules/auth/otp-request-form";
import { VerifyOtpForm } from "@/components/modules/auth/verify-otp-form";
import {
  isLoggedIn,
  registerByEmail,
  verifyEmailOtp,
  logout,
  loginWithPassword,
  getSession,
} from "@/apis/auth";
import { updateUser, getUser } from "@/apis/users";
import {
  ProfileForm,
  type ProfileFormValues,
} from "@/components/modules/auth/profile-form";

export type AuthSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
};

type View = "email" | "verify" | "login" | "register" | "profile";

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  try {
    return String(e);
  } catch {
    return "";
  }
}

export function AuthSheet({ open, onOpenChange, locale }: AuthSheetProps) {
  const withLc = (path: string) => `/${locale}${path}`;

  const [auth, setAuth] = useState<{ loading: boolean; loggedIn: boolean; user?: { displayName?: string | null } | undefined }>(
    {
      loading: true,
      loggedIn: false,
      user: undefined,
    }
  );
  const [view, setView] = useState<View>("email");
  const [emailForOtp, setEmailForOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [isNewUser, setIsNewUser] = useState<boolean>(false);
  const [verifiedUserId, setVerifiedUserId] = useState<
    string | number | undefined
  >();
  const [profileDefaults, setProfileDefaults] = useState<
    ProfileFormValues | undefined
  >();

  const notifyAuthChange = (loggedIn: boolean) => {
    try {
      window.dispatchEvent(
        new CustomEvent("auth:changed", { detail: { loggedIn } })
      );
    } catch {}
  };

  const forceAuthFlow =
    view === "verify" || view === "register" || view === "profile";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const session = await getSession();
        if (!mounted) return;
        setAuth({ loading: false, loggedIn: session.isLoggedIn, user: session.user as any });
      } catch {
        if (!mounted) return;
        setAuth({ loading: false, loggedIn: false, user: undefined });
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  function normalizeUserPayload(u: any): any {
    if (!u || typeof u !== "object") return {};
    if (u?.data?.user && typeof u.data.user === "object") return u.data.user;
    if (u?.user && typeof u.user === "object") return u.user;
    if (u?.data && typeof u.data === "object") return u.data;
    return u;
  }

  function pick<T = unknown>(obj: any, keys: string[], fallback?: T): any {
    for (const k of keys) {
      const v = obj?.[k];
      if (v !== undefined && v !== null && String(v).length > 0) return v;
    }
    return fallback;
  }

  async function handleRequestEmail(email: string) {
    setLoading(true);
    setError(undefined);
    try {
      const res = await registerByEmail(email);
      setEmailForOtp(email);
      const newUser = Boolean(res?.newUser);
      setIsNewUser(newUser);
      setView("verify");
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      setError(msg || "Failed to continue");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(otp: string) {
    setLoading(true);
    setError(undefined);
    try {
      const res = await verifyEmailOtp(emailForOtp, otp);
      if ((res?.success ?? true) !== false) {
  setAuth((prev) => ({ loading: false, loggedIn: true, user: prev.user }));
        notifyAuthChange(true);
        let uid: string | number | undefined = res?.userId;
        try {
          const session = await getSession();
          if (!uid) uid = session.user?.userId || undefined;
          const needsProfile = session.user?.isProfileCompleted === false;
          if (needsProfile) {
            setVerifiedUserId(uid);
            try {
              if (uid != null)
                window.localStorage.setItem("userId", String(uid));
            } catch {}
            const user = session.user || {};
            const statusVal = (user as any)?.status || (user?.isConsentAccepted ? "ACTIVE" : null);
            setProfileDefaults({
              firstName: user.firstName ?? null,
              lastName: user.lastName ?? null,
              displayName: user.displayName ?? user.name ?? null,
              gender: user.gender ?? "OTHER",
              isConsentAccepted: Boolean(user.isConsentAccepted),
              imgUrl: user.img ?? user.imgUrl ?? null,
              status: statusVal,
            });
            setView("register");
            return;
          }
        } catch {
          throw new Error("Failed to get user info");
        }
        if (isNewUser) {
          setVerifiedUserId(uid);
          try {
            if (uid != null) window.localStorage.setItem("userId", String(uid));
          } catch {}
          setProfileDefaults({});
          setView("register");
          return;
        }
        try {
          if (uid != null) window.localStorage.setItem("userId", String(uid));
        } catch {}
        const target =
          uid != null
            ? withLc(`/profile?userId=${encodeURIComponent(String(uid))}`)
            : withLc("/profile");
        window.location.href = target;
      } else {
        setError(res?.message || "Verification failed");
      }
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      if (msg.includes(": 500") || /\b500\b/.test(msg)) {
        setView("login");
        setError(undefined);
      } else {
        setError(msg || "Verification failed");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (!emailForOtp) return;
    setLoading(true);
    setError(undefined);
    try {
      await registerByEmail(emailForOtp);
      setView("verify");
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      setError(msg || "Failed to resend code");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(values: {
    email: string;
    password: string;
  }) {
    setLoading(true);
    setError(undefined);
    try {
      const res = await loginWithPassword(values.email, values.password);
      if ((res?.success ?? true) !== false) {
  setAuth((prev) => ({ loading: false, loggedIn: true, user: prev.user }));
        notifyAuthChange(true);
        const uid = res.userId;
        try {
          if (uid != null) window.localStorage.setItem("userId", String(uid));
        } catch {}
        const target =
          uid != null
            ? withLc(`/profile?userId=${encodeURIComponent(String(uid))}`)
            : withLc("/profile");
        window.location.href = target;
      } else {
        setError(res?.message || "Sign in failed");
      }
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      setError(msg || "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteProfile(values: ProfileFormValues) {
    setLoading(true);
    setError(undefined);
    try {
      let uid: string | number | undefined = verifiedUserId;
      if (!uid) {
        const session = await getSession();
        uid = session.user?.userId || undefined;
      }
      if (!uid) throw new Error("Missing user id");
      const payload: Record<string, unknown> = {
        firstName: values.firstName ?? null,
        lastName: values.lastName ?? null,
        gender: values.gender ?? null,
        displayName: values.displayName ?? null,
        isConsentAccepted: Boolean(values.isConsentAccepted),
        isProfileCompleted: true,
        imgUrl: values.imgUrl ?? null,
      };
      await updateUser(uid, payload);
      notifyAuthChange(true);
      const target =
        uid != null
          ? withLc(`/profile?userId=${encodeURIComponent(String(uid))}`)
          : withLc("/profile");
      window.location.href = target;
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      setError(msg || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {}
    try {
      window.localStorage.removeItem("userId");
    } catch {}
  setAuth({ loading: false, loggedIn: false, user: undefined });
    notifyAuthChange(false);
    onOpenChange(false);
    window.location.href = withLc("");
  }

  async function handleOpenProfile() {
    setError(undefined);
    setLoading(true);
    try {
      const session = await getSession();
      let uid: string | number | undefined = session.user?.userId || undefined;
      try {
        const stored = window.localStorage.getItem("userId");
        if (stored) uid = stored;
      } catch {}
      let u: any = session.user || {};
      if (uid != null) {
        try {
          u = await getUser(uid);
        } catch {
          // fall back to session user if fetching fails
          u = session.user || {};
        }
      }
      let n = normalizeUserPayload(u);
      const hasAny =
        n && (
          n.firstName ||
          n.lastName ||
          n.displayName ||
          n.name ||
          n.gender ||
          n.imgUrl ||
          n.img
        );
      if (!hasAny && session.user) {
        n = normalizeUserPayload(session.user);
      }
      const consentVal = Boolean(
        pick(n, ["isConsentAccepted", "consent", "hasConsent"], false)
      );
      const statusVal =
        pick(n, ["status", "accountStatus", "state"]) ?? (consentVal ? "ACTIVE" : null);
      setProfileDefaults({
        firstName: pick(n, ["firstName", "firstname", "first_name"]) ?? null,
        lastName: pick(n, ["lastName", "lastname", "last_name"]) ?? null,
        displayName: pick(n, ["displayName", "display_name", "name"]) ?? null,
        gender: pick(n, ["gender"], "OTHER") || "OTHER",
        isConsentAccepted: consentVal,
        imgUrl:
          pick(n, ["imgUrl", "img", "image", "avatar", "photoUrl"]) ?? null,
        status: statusVal,
      });
      setView("profile");
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      setError(msg || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(values: ProfileFormValues) {
    setLoading(true);
    setError(undefined);
    try {
      let uid: string | number | undefined = verifiedUserId;
      if (!uid) {
        const session = await getSession();
        uid = session.user?.userId || undefined;
      }
      if (!uid) throw new Error("Missing user id");
      const payload: Record<string, unknown> = {
        firstName: values.firstName ?? null,
        lastName: values.lastName ?? null,
        gender: values.gender ?? null,
        displayName: values.displayName ?? null,
        isConsentAccepted: Boolean(values.isConsentAccepted),
        imgUrl: values.imgUrl ?? null,
      };
      await updateUser(uid, payload);
      notifyAuthChange(true);
      setProfileDefaults(values);
    } catch (e: unknown) {
      const msg = getErrorMessage(e);
      setError(msg || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-80 sm:w-96">
        <SheetTitle className="m-5">
          {forceAuthFlow
            ? view === "verify"
              ? "Verify code"
              : view === "register"
              ? "Complete your profile"
              : "Account settings"
            : auth.loggedIn
            ? `${auth.user?.displayName || "User"}'s Profile`
            : view === "login"
            ? "Sign in"
            : "Continue with email"}
        </SheetTitle>
        {auth.loggedIn && !forceAuthFlow ? (
          <div className="m-5 grid gap-4 text-sm">
            <Link href={withLc("/profile")} className="hover:opacity-80">
              Member area
            </Link>
            <button
              className="justify-self-start hover:opacity-80"
              onClick={handleOpenProfile}
            >
              Account settings
            </button>
            <button
              className="h-9 rounded bg-secondary px-3 text-sm"
              onClick={handleLogout}
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="m-5 grid gap-3">
            {view === "email" ? (
              <EmailOtpRequestForm
                onSubmit={handleRequestEmail}
                loading={loading}
                error={error}
              />
            ) : view === "verify" ? (
              <VerifyOtpForm
                email={emailForOtp}
                onSubmit={handleVerifyOtp}
                loading={loading}
                error={error}
                onBack={() => setView("email")}
                onResend={handleResendOtp}
              />
            ) : view === "login" ? (
              <>
                <LoginForm
                  onSubmit={handlePasswordLogin}
                  loading={loading}
                  error={error}
                  defaultEmail={emailForOtp}
                />
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:opacity-80 justify-self-start"
                  onClick={() => setView("email")}
                >
                  Use email code instead
                </button>
              </>
            ) : view === "register" ? (
              <ProfileForm
                defaultValues={profileDefaults}
                onSubmit={handleCompleteProfile}
                loading={loading}
                error={error}
              />
            ) : (
              <ProfileForm
                defaultValues={profileDefaults}
                onSubmit={handleSaveProfile}
                onCancel={() => setView("email")}
                loading={loading}
                error={error}
              />
            )}
            <div className="h-px bg-border my-2" />
            {!auth.loggedIn || view === "login" || view === "email" ? (
              <button
                type="button"
                className="text-xs text-muted-foreground hover:opacity-80 justify-self-start"
                onClick={() =>
                  setView(
                    view === "register"
                      ? "email"
                      : verifiedUserId
                      ? "register"
                      : "email"
                  )
                }
              >
                {view === "register"
                  ? "Have an account? Sign in"
                  : "New here? Create account"}
              </button>
            ) : null}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
