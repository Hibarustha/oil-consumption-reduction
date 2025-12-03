import { NextResponse } from "next/server";
import { createPartner, findPartnerByEmail, hashPassword, signToken, PARTNER_JWT_COOKIE, PARTNER_JWT_EXPIRES_SEC, serializePartner } from "@/lib/partnersAuth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name } = body || {};

    if (!email || !password) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    const existing = findPartnerByEmail(email);
    if (existing) {
      return NextResponse.json({ message: "Account already exists" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const partner = createPartner(email, passwordHash, name);
    const token = signToken({ id: partner.id, email: partner.email });

    const res = NextResponse.json({ user: serializePartner(partner) }, { status: 201 });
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
