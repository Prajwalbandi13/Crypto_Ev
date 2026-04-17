import { useState } from "react";
import { FileCheck, Loader2, ShieldCheck, ShieldX, RotateCcw, AlertTriangle } from "lucide-react";
import { FUNCTIONS_URL, ANON_KEY } from "../lib/supabase";
import type { VerificationResult } from "../types";

export function Verify() {
  const [bundleInput, setBundleInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  const handleVerify = async () => {
    setParseError(null);
    setResult(null);

    let parsed: { certData: unknown; signature: unknown; publicKey: unknown };
    try {
      parsed = JSON.parse(bundleInput.trim());
      if (!parsed.certData || !parsed.signature || !parsed.publicKey) {
        throw new Error("Bundle must contain certData, signature, and publicKey");
      }
    } catch {
      setParseError("Invalid JSON bundle. Please paste the full exported bundle.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${FUNCTIONS_URL}/verify-certificate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${ANON_KEY}`,
        },
        body: JSON.stringify(parsed),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data as VerificationResult);
    } catch (err) {
      setResult({
        valid: false,
        reason: err instanceof Error ? err.message : "Verification failed",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setParseError(null);
    setBundleInput("");
  };

  return (
    <div className="min-h-screen bg-[#050c1a] pt-24 pb-16 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
              <FileCheck size={16} className="text-blue-400" />
            </div>
            <span className="text-blue-400 text-sm font-medium uppercase tracking-wider">Verification Portal</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Verify Certificate</h1>
          <p className="text-slate-400">
            Paste the certificate verification bundle to check its authenticity using RSA cryptographic verification.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/3 p-8 mb-6">
          <label className="block text-slate-300 text-sm font-medium mb-3">
            Verification Bundle (JSON)
          </label>
          <textarea
            value={bundleInput}
            onChange={(e) => setBundleInput(e.target.value)}
            placeholder={`Paste the full certificate bundle here:\n{\n  "certData": { "name": "...", "course": "...", "year": "...", "certId": "..." },\n  "signature": "...",\n  "publicKey": "..."\n}`}
            rows={10}
            className="w-full bg-[#020810] border border-white/10 rounded-xl px-4 py-3 text-slate-300 placeholder-slate-700 focus:outline-none focus:border-blue-500/60 transition-all text-xs font-mono resize-none"
          />

          {parseError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-500/10 border border-amber-500/20 px-4 py-3 text-amber-300 text-sm">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              {parseError}
            </div>
          )}

          {loading && (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-blue-500/10 border border-blue-500/20 px-4 py-3 text-blue-300 text-sm">
              <Loader2 size={16} className="animate-spin" />
              Verifying certificate...
            </div>
          )}

          <button
            onClick={handleVerify}
            disabled={loading || !bundleInput.trim()}
            className="w-full mt-4 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold hover:from-blue-400 hover:to-cyan-400 transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <FileCheck size={18} />
                Verify Certificate
              </>
            )}
          </button>
        </div>

        {result && (
          <div
            className={`rounded-2xl border p-8 ${
              result.valid
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-red-500/30 bg-red-500/5"
            }`}
          >
            <div className="flex items-start gap-5 mb-6">
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  result.valid
                    ? "bg-emerald-500/20 border border-emerald-500/30"
                    : "bg-red-500/20 border border-red-500/30"
                }`}
              >
                {result.valid ? (
                  <ShieldCheck size={26} className="text-emerald-400" />
                ) : (
                  <ShieldX size={26} className="text-red-400" />
                )}
              </div>
              <div>
                <div
                  className={`text-2xl font-bold mb-1 ${
                    result.valid ? "text-emerald-300" : "text-red-300"
                  }`}
                >
                  {result.valid ? "Certificate Valid" : "Verification Failed"}
                </div>
                <div className={`text-sm ${result.valid ? "text-emerald-400/70" : "text-red-400/70"}`}>
                  {result.reason}
                </div>
              </div>
            </div>

            {result.valid && result.certData && (
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {[
                  { label: "Holder Name", value: result.certData.name },
                  { label: "Certificate ID", value: result.certData.cert_id },
                  { label: "Course / Program", value: result.certData.course },
                  { label: "Completion Year", value: result.certData.year },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl bg-white/5 border border-white/8 px-4 py-3"
                  >
                    <div className="text-slate-500 text-xs mb-1">{label}</div>
                    <div className="text-white font-semibold text-sm">{value}</div>
                  </div>
                ))}
              </div>
            )}

            {result.valid && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
                <ShieldCheck size={15} />
                RSA-2048 digital signature verified — data integrity confirmed
              </div>
            )}

            <button
              onClick={handleReset}
              className="mt-5 flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm hover:border-white/20 hover:text-white transition-all"
            >
              <RotateCcw size={14} />
              Verify Another
            </button>
          </div>
        )}

        <div className="mt-8 rounded-xl border border-white/8 bg-white/2 p-5">
          <h3 className="text-slate-300 text-sm font-medium mb-3">What gets verified?</h3>
          <div className="space-y-2 text-slate-500 text-xs leading-relaxed">
            {[
              "RSA digital signature is valid using the provided public key",
              "Certificate ID exists in the SafeX registry",
              "Name, course, and year match the original issued certificate",
              "Certificate has not been revoked",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <span className="text-cyan-500 mt-0.5">•</span>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
