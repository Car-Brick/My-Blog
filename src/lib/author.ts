import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { loginDelay } from "./login-limit";

export const secureSession = process.env.NODE_ENV === "production";
export const authorCookie = secureSession ? "__Host-blog-author" : "blog-author";
export const sessionSeconds = 8 * 60 * 60;

function authorKey() {
  const key = process.env.BLOG_WRITE_KEY;
  return key && key.trim().length >= 20 ? key : null;
}

export function authorConfigured() {
  return Boolean(authorKey());
}

function matches(actual: string, expected: string) {
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function sign(payload: string, key: string) {
  return createHmac("sha256", key).update("blog-author:" + payload).digest("base64url");
}

export async function createAuthorSession(password: string, headers: Headers) {
  const key = authorKey();
  if (!key) return { token: null, delay: 0 };
  const valid = matches(password, key);
  const delay = await loginDelay(headers, valid ? "success" : "failure");
  if (!valid || delay > 0) return { token: null, delay };

  const expires = Date.now() + sessionSeconds * 1000;
  const payload = expires + "." + randomBytes(18).toString("base64url");
  return { token: payload + "." + sign(payload, key), delay: 0 };
}

export function hasAuthorSession(token: string | undefined) {
  const key = authorKey();
  if (!key || !token) return false;
  const [expires, nonce, signature, extra] = token.split(".");
  if (extra !== undefined || !nonce || !signature || !/^\d{13}$/.test(expires)) return false;
  return Number(expires) > Date.now() && matches(signature, sign(expires + "." + nonce, key));
}

export function sameOrigin(origin: string | null | undefined, host: string | null | undefined) {
  return Boolean(host && (origin === "https://" + host || origin === "http://" + host));
}
