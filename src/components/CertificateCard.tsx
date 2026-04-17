import { Shield, Award, Calendar, BookOpen, Hash, Copy, Download, Check } from "lucide-react";
import { useState } from "react";
import type { GeneratedCertificate } from "../types";

interface CertificateCardProps {
  cert: GeneratedCertificate;
}

export function CertificateCard({ cert }: CertificateCardProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadBundle = () => {
    const bundle = {
      certData: cert.certData,
      signature: cert.signature,
      publicKey: cert.publicKey,
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${cert.certData.certId}-verification-bundle.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden border border-cyan-500/20 bg-gradient-to-br from-[#0a1628] to-[#071020]">
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-cyan-400 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-blue-500 blur-2xl" />
        </div>

        <div className="relative p-8">
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <Shield size={22} className="text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-lg tracking-tight">
                  Safe<span className="text-cyan-400">X</span>
                </div>
                <div className="text-slate-500 text-xs">Certificate Authority</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500 mb-1">Certificate ID</div>
              <div className="font-mono text-cyan-300 text-sm font-semibold tracking-wide">
                {cert.certData.certId}
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="text-slate-400 text-xs uppercase tracking-widest mb-1">
              This certifies that
            </div>
            <div className="text-white text-3xl font-bold mb-4">
              {cert.certData.name}
            </div>
            <div className="text-slate-300 text-sm">
              has successfully completed the program of
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                <BookOpen size={16} className="text-cyan-400" />
              </div>
              <div>
                <div className="text-slate-500 text-xs">Course</div>
                <div className="text-white font-semibold">{cert.certData.course}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                <Calendar size={16} className="text-cyan-400" />
              </div>
              <div>
                <div className="text-slate-500 text-xs">Year</div>
                <div className="text-white font-semibold">{cert.certData.year}</div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Award size={14} className="text-emerald-400" />
              <span className="text-emerald-400 text-xs font-medium uppercase tracking-wider">
                Digitally Signed — RSA-2048 / SHA-256
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="font-mono text-slate-500 text-xs truncate flex-1">
                {cert.signature.slice(0, 48)}...
              </div>
              <button
                onClick={() => copyToClipboard(cert.signature, "sig")}
                className="text-slate-500 hover:text-cyan-400 transition-colors flex-shrink-0"
                title="Copy signature"
              >
                {copied === "sig" ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          <div className="mt-4 text-xs text-slate-600 flex items-center gap-2">
            <Calendar size={12} />
            Issued: {new Date(cert.issuedAt).toLocaleDateString("en-US", {
              year: "numeric", month: "long", day: "numeric"
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/3 p-5 space-y-4">
        <div className="text-slate-400 text-sm font-medium flex items-center gap-2">
          <Hash size={14} />
          Verification Bundle
        </div>
        <p className="text-slate-500 text-xs leading-relaxed">
          Download the full verification bundle as a JSON file. It contains the certificate data, digital signature, and public key.
        </p>

        <button
          onClick={downloadBundle}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/8 hover:border-cyan-600 hover:text-cyan-300 transition-all"
        >
          <Download size={16} />
          Download Verification Bundle
        </button>
      </div>
    </div>
  );
}
