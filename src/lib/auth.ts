import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { UserDTO, UserRole } from "@/types";
import { serializeUser } from "@/lib/serializers";

export const AUTH_COOKIE_NAME = "horizonescape_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET || "horizonescape-editorial-secret-key-2026";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || !payload.email || !payload.role) {
      return null;
    }
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      role: payload.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      name: String(payload.name ?? ""),
    };
  } catch {
    return null;
  }
}

export async function getSessionCookie(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<UserDTO | null> {
  const session = await getSessionCookie();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
  });
  if (!user) return null;

  return serializeUser(user);
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  const headerList = await headers();
  const forwardedProto = headerList.get("x-forwarded-proto") ?? "";
  const isHttps =
    forwardedProto.split(",")[0]?.trim() === "https" ||
    (process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false);

  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}
