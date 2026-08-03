import { apiFetch } from "./api";

/* ─── LOGIN ──────────────────────────────────────────────── */

export function login({ email, password }) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/* ─── REGISTRATION (2-step: submit form, then verify email OTP) ── */

export function registerAccount({
  full_name,
  phone,
  email,
  password,
  confirm_password,
  package_key,
}) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      full_name,
      phone,
      email,
      password,
      confirm_password,
      package_key,
    }),
  });
}

export function resendRegistrationOtp(email) {
  return apiFetch("/auth/register/send-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function verifyRegistrationOtp({ email, otp }) {
  return apiFetch("/auth/register/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

/* ─── FORGOT PASSWORD (3-step: send otp, verify otp, reset) ─── */

export function forgotPasswordSendOtp(email) {
  return apiFetch("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function forgotPasswordVerifyOtp({ email, otp }) {
  return apiFetch("/auth/forgot-password/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export function forgotPasswordReset({ reset_token, new_password, confirm_password }) {
  return apiFetch("/auth/forgot-password/reset", {
    method: "POST",
    body: JSON.stringify({ reset_token, new_password, confirm_password }),
  });
}

/* ─── PROFILE ────────────────────────────────────────────── */

export function fetchMe() {
  return apiFetch("/auth/me");
}

export function updateProfile({ full_name, phone, email }) {
  return apiFetch("/auth/me", {
    method: "PUT",
    body: JSON.stringify({ full_name, phone, email }),
  });
}

export function changePassword({ old_password, new_password, confirm_password }) {
  return apiFetch("/auth/change-password", {
    method: "PUT",
    body: JSON.stringify({ old_password, new_password, confirm_password }),
  });
}
