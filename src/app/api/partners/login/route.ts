import { NextResponse } from "next/server";
import { findPartnerByEmail, verifyPassword, signToken, PARTNER_JWT_COOKIE, PARTNER_JWT_EXPIRES_SEC, serializePartner } from "@/lib/partnersAuth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body || {};

    if (!email || !password) {
      return NextResponse.json({ message: "Missing credentials" }, { status: 400 });
    }

    const partner = findPartnerByEmail(email);
    if (!partner) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    const ok = await verifyPassword(password, partner.passwordHash);
    if (!ok) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    const token = signToken({ id: partner.id, email: partner.email });

    const res = NextResponse.json({ user: serializePartner(partner) }, { status: 200 });
    res.cookies.set(PARTNER_JWT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: PARTNER_JWT_EXPIRES_SEC,
    });
    return res;
  } catch (e) {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
