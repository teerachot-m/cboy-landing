import { apiGet, apiPostJson, apiPost } from "./client";

export async function isLoggedIn(): Promise<boolean> {
  try {
    const res = await apiGet("authen/is-logged-in");
    if (!res.ok) return false;
    try {
      const data = await res.json();
      return Boolean(data?.loggedIn ?? data?.isLoggedIn ?? data === true);
    } catch {
      const text = (await res.text()).trim().toLowerCase();
      return text === "true";
    }
  } catch {
    return false;
  }
}

export type RegisterByEmailResponse = {
  newUser?: boolean;
  userId?: string | number;
  message?: string;
  [k: string]: unknown;
};

export async function registerByEmail(
  identifier: string
): Promise<RegisterByEmailResponse> {
  const isEmail = /.+@.+\..+/.test(identifier);
  const isPhone = /^[+]?[0-9]{6,}$/.test(identifier.replace(/[^+\d]/g, ""));
  const phoneNumber = identifier.replace(/[^+\d]/g, "");
  const payload: Record<string, unknown> = isEmail
    ? { email: identifier }
    : isPhone
    ? { phoneNumber }
    : { email: identifier };
  const data = await apiPostJson<unknown>("authen/register", payload);
  if (data && typeof data === "object") return data as RegisterByEmailResponse;
  return { newUser: Boolean(data) };
}

export type VerifyOtpResponse = {
  success?: boolean;
  userId?: string | number;
  message?: string;
  [k: string]: unknown;
};

export async function verifyEmailOtp(
  identifier: string,
  otp: string
): Promise<VerifyOtpResponse> {
  const isEmail = /.+@.+\..+/.test(identifier);
  const isPhone = /^[+]?[0-9]{6,}$/.test(identifier.replace(/[^+\d]/g, ""));
  const phoneNumber = identifier.replace(/[^+\d]/g, "");
  const payload: Record<string, unknown> = isEmail
    ? { email: identifier, otp }
    : isPhone
    ? { phoneNumber, otp }
    : { email: identifier, otp };
  const data = await apiPostJson<unknown>("authen/verify", payload);
  if (data && typeof data === "object") return data as VerifyOtpResponse;
  return { success: true };
}

export type LoginResponse = {
  success?: boolean;
  userId?: string | number;
  message?: string;
  [k: string]: unknown;
};

export async function loginWithPassword(
  email: string,
  password: string
): Promise<LoginResponse> {
  const data = await apiPostJson<unknown>("authen/login", { email, password });
  if (data && typeof data === "object") return data as LoginResponse;
  return { success: true };
}

export async function logout(): Promise<void> {
  await apiPost("authen/logout");
}

export type User = {
  userId?: string | number;
  firstName?: string | null;
  lastName?: string | null;
  role?: string;
  email?: string;
  phoneNumber?: string;
  isProfileCompleted?: boolean;
  displayName?: string | null;
  imgUrl?: string | null;
  // Added optional fields that may be present from backend and are used in UI
  img?: string | null;
  isConsentAccepted?: boolean;
  gender?: string;
  dob?: string | null;
  isAdmin?: boolean;
};

export type Session = {
  isLoggedIn: boolean;
  user?: User;
};

export async function getSession(): Promise<Session> {
  const data = await apiGet("authen/is-logged-in");
  if (!data.ok) return { isLoggedIn: false };
  const body = await data.json().catch(() => ({}));
  if (typeof body === "boolean") return { isLoggedIn: body };
  const isLoggedIn = Boolean(body?.isLoggedIn ?? body?.loggedIn ?? false);
  const user =
    body?.user && typeof body.user === "object"
      ? (body.user as User)
      : undefined;
  return { isLoggedIn, user };
}
