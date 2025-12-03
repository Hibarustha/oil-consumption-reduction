"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PartnerSignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/partners/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      let data: any = null;
      try {
        const text = await res.text();
        data = text ? JSON.parse(text) : null;
      } catch {
        // ignore parse errors; rely on status
      }
      if (!res.ok) throw new Error(data?.message || "Signup failed");
      router.replace("/partners/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <div className="w-full max-w-md bg-white border rounded-lg p-6 shadow-sm">
        <h1 className="text-2xl font-semibold mb-6">Restaurant Partner — Sign Up</h1>
        {error && <div className="mb-4 text-red-600 text-sm">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Restaurant Name (optional)</label>
            <input className="w-full border rounded px-3 py-2" value={form.name} onChange={(e)=>setForm({...form, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" className="w-full border rounded px-3 py-2" required value={form.email} onChange={(e)=>setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input type="password" className="w-full border rounded px-3 py-2" required value={form.password} onChange={(e)=>setForm({...form, password: e.target.value})} />
          </div>
          <button disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded py-2">
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        <div className="text-sm mt-4">
          Already have an account? <a className="text-amber-600" href="/partners/login">Log in</a>
        </div>
      </div>
    </div>
  );
}
