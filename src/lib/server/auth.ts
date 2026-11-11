import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "./prisma";
import { AppRole } from "@prisma/client";

export const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "senfi_session";
const JWT_SECRET =
  process.env.JWT_SECRET ?? "development-only-change-me-before-production";

export type AuthPayload = { userId: string; roles: AppRole[] };

export function signAuthToken(userId: string): string {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
}

export async function getAuth(): Promise<AuthPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = jwt.verify(token, JWT_SECRET) as { sub?: unknown };
    if (typeof payload.sub !== "string" || !payload.sub) return null;
    const userRoles = await prisma.userRole.findMany({
      where: { userId: payload.sub },
      select: { role: true },
    });
    return { userId: payload.sub, roles: userRoles.map((r) => r.role) };
  } catch {
    return null;
  }
}

export function requireAuth(auth: AuthPayload | null): auth is AuthPayload {
  return auth !== null;
}

export function hasRole(auth: AuthPayload, ...roles: AppRole[]): boolean {
  return roles.some((r) => auth.roles.includes(r));
}
