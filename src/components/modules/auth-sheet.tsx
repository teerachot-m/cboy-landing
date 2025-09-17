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
import { updateUser } from "@/apis/users";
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

  const [auth, setAuth] = useState<{ loading: boolean; loggedIn: boolean }>({
    loading: true,
    loggedIn: false,
  });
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
    isLoggedIn()
      .then(
        (logged) => mounted && setAuth({ loading: false, loggedIn: logged })
      )
      .catch(() => mounted && setAuth({ loading: false, loggedIn: false }));
    return () => {
      mounted = false;
    };
  }, []);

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
        setAuth({ loading: false, loggedIn: true });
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
            setProfileDefaults({
              firstName: user.firstName ?? null,
              lastName: user.lastName ?? null,
              displayName: user.displayName ?? null,
              gender: user.gender ?? "OTHER",
              isConsentAccepted: Boolean(user.isConsentAccepted),
              img: user.img ?? user.imgUrl ?? null,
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
      // If backend /authen/verify responds with status 500, show password login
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
        setAuth({ loading: false, loggedIn: true });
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
        img: values.img ?? null,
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
    setAuth({ loading: false, loggedIn: false });
    notifyAuthChange(false);
    onOpenChange(false);
    window.location.href = withLc("");
  }

  async function handleOpenProfile() {
    setError(undefined);
    setLoading(true);
    try {
      const session = await getSession();
      const u = session.user || {};
      setProfileDefaults({
        firstName: u.firstName ?? null,
        lastName: u.lastName ?? null,
        displayName: u.displayName ?? null,
        gender: u.gender ?? "OTHER",
        isConsentAccepted: Boolean(u.isConsentAccepted),
        img: u.img ?? u.imgUrl ?? null,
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
        img: values.img ?? null,
      };
      await updateUser(uid, payload);
      notifyAuthChange(true);
      // stay on the form with updated defaults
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
            ? "Profile"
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
