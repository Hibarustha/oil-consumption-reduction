import { NextResponse } from "next/server";
import { PARTNER_JWT_COOKIE } from "@/lib/partnersAuth";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set(PARTNER_JWT_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
