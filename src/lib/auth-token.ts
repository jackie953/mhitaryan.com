import { createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_MAX_AGE_SECONDS = 60 * 60;

// The cookie holds "<expiry>.<signature>". Only the server knows the password,
// so only the server can produce a valid signature.
const sign = (expiresAt: string, secret: string) =>
  createHmac("sha256", secret).update(`auth:${expiresAt}`).digest("hex");

const safeEqual = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

export const createAuthToken = (secret: string, now = Date.now()) => {
  const expiresAt = String(now + AUTH_MAX_AGE_SECONDS * 1000);
  return `${expiresAt}.${sign(expiresAt, secret)}`;
};

export const isValidAuthToken = (token: string | undefined, secret: string, now = Date.now()) => {
  const [expiresAt, signature, extra] = (token ?? "").split(".");
  if (!expiresAt || !signature || extra !== undefined) return false;
  return safeEqual(signature, sign(expiresAt, secret)) && Number(expiresAt) > now;
};
