import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { PARTNER_JWT_COOKIE, verifyToken, findPartnerByEmail } from "@/lib/partnersAuth";
import PartnerDashboard from "@/components/partners/PartnerDashboard";

export default async function PartnerDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(PARTNER_JWT_COOKIE)?.value;
  if (!token) redirect("/partners/login");
  const payload = verifyToken(token);
  if (!payload) redirect("/partners/login");
  const partner = findPartnerByEmail(payload.email);
  if (!partner) redirect("/partners/login");

  return (
    <div className="min-h-screen p-6 space-y-6">
      <PartnerDashboard name={partner.name || partner.email} />
      <form action="/api/partners/logout" method="post" className="pt-2">
        <button className="bg-gray-100 hover:bg-gray-200 border rounded px-4 py-2">Log out</button>
      </form>
    </div>
  );
}
