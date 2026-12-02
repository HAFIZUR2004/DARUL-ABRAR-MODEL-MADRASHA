import NextAuth from "next-auth";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-key-change-this";

export interface JWTPayload {
  userId: string;
  email: string;
  name: string;
  role?: string;
}

/* =========================================================
   PASSWORD
========================================================= */

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hashed: string
) {
  return bcrypt.compare(password, hashed);
}

/* =========================================================
   JWT
========================================================= */

export function generateToken(payload: JWTPayload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyToken(
  token: string
): JWTPayload | null {
  try {
    return jwt.verify(
      token,
      JWT_SECRET
    ) as JWTPayload;
  } catch {
    return null;
  }
}

/* =========================================================
   CURRENT USER
========================================================= */

export async function getCurrentUser(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies();

    const token =
      cookieStore.get("auth_token")?.value;

    if (!token) {
      return null;
    }

    return verifyToken(token);
  } catch {
    return null;
  }
}

/* =========================================================
   AUTH COOKIE OPTIONS
========================================================= */

export function getAuthCookieOptions() {
  return {
    httpOnly: true,

    secure:
      process.env.NODE_ENV === "production",

    sameSite: "lax" as const,

    maxAge: 60 * 60 * 24 * 7,

    path: "/",
  };
}