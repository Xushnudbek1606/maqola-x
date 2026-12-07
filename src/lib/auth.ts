import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifySessionToken,
} from "./auth-edge";

export { ADMIN_COOKIE_NAME, createSessionToken, verifySessionToken };

export function validateAdminCredentials(
  username: string,
  password: string
): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "IlmFan2026!";
  return username === expectedUser && password === expectedPass;
}

export async function getAdminSession(): Promise<{ username: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminApi(): Promise<NextResponse | null> {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Ruxsat etilmagan. Iltimos, tizimga kiring." },
      { status: 401 }
    );
  }
  return null;
}
