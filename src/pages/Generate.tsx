import { useState } from "react";
import { SquarePen as PenSquare, Loader2, RefreshCw } from "lucide-react";
import { FUNCTIONS_URL, ANON_KEY } from "../lib/supabase";
import { CertificateCard } from "../components/CertificateCard";
import type { GeneratedCertificate } from "../types";

export function Generate() {
  const [form, setForm] = useState({ name: "", course: "", year: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedCertificate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => String(currentYear - 2 + i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${FUNCTIONS_URL}/generate-certificate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${ANON_KEY}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Failed to generate certificate");
      setResult(data as GeneratedCertificate);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setForm({ name: "", course: "", year: "" });
  };

  return (
    <div className="min-h-screen bg-[#050c1a] pt-24 pb-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <PenSquare size={16} className="text-cyan-400" />
            </div>
            <span className="text-cyan-400 text-sm font-medium uppercase tracking-wider">Admin Panel</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Issue Certificate</h1>
          <p className="text-slate-400">
            Fill in the recipient details. The certificate will be cryptographically signed
            using RSA-2048 and stored in the registry.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="rounded-2xl border border-white/10 bg-white/3 p-8">
            {!result ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Recipient Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Hema"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/60 focus:bg-white/7 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Course / Program <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.course}
                    onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
                    placeholder="e.g. Computer Science & Engineering"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/60 focus:bg-white/7 transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">
                    Completion Year <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={form.year}
                    onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                    required
                    className="w-full bg-[#0a1628] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/60 transition-all text-sm appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select year</option>
                    {years.map((y) => (
                      <option key={y} value={y} className="bg-[#0a1628]">{y}</option>
                    ))}
                  </select>
                </div>

                {error && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-red-300 text-sm">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Signing Certificate...
                    </>
                  ) : (
                    "Generate & Sign Certificate"
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-white font-semibold text-lg mb-1">Certificate Issued!</h3>
                <p className="text-slate-400 text-sm mb-6">
                  Signed and stored in the registry.
                </p>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm hover:border-cyan-600 hover:text-cyan-300 transition-all"
                >
                  <RefreshCw size={15} />
                  Issue Another
                </button>
              </div>
            )}
          </div>

          <div>
            {result ? (
              <CertificateCard cert={result} />
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
                <div className="w-16 h-16 rounded-2xl bg-white/3 border border-white/10 flex items-center justify-center mx-auto mb-4">
                  <PenSquare size={24} className="text-slate-600" />
                </div>
                <p className="text-slate-500 text-sm">
                  Fill in the form to generate a digitally signed certificate
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
