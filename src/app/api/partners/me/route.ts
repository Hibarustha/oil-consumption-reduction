import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PARTNER_JWT_COOKIE, verifyToken, findPartnerByEmail, serializePartner } from "@/lib/partnersAuth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PARTNER_JWT_COOKIE)?.value;
  if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const partner = findPartnerByEmail(payload.email);
  if (!partner) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ user: serializePartner(partner) }, { status: 200 });
}
