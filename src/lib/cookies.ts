// src/lib/cookies.ts
import { serialize } from "cookie";

const COOKIE_NAME = "token";

export function serializeTokenCookie(token: string, maxAge = 60 * 60 * 24 * 7) {
  return serialize(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export function serializeClearTokenCookie() {
  return serialize(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
