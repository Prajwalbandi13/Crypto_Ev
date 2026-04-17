import { Shield, Key, FileCheck, Lock, ChevronRight, Cpu } from "lucide-react";
import type { AppView } from "../types";

interface HomeProps {
  onNavigate: (view: AppView) => void;
}

export function Home({ onNavigate }: HomeProps) {
  return (
    <div className="min-h-screen bg-[#050c1a] text-white">
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/5 blur-3xl" />
          <div className="absolute top-40 left-1/3 w-[300px] h-[300px] rounded-full bg-blue-500/8 blur-2xl" />
          <div className="grid-overlay absolute inset-0 opacity-[0.03]" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-sm font-medium mb-8">
            <Cpu size={14} />
            RSA-2048 + SHA-256 Digital Signatures
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6 tracking-tight">
            Tamper-Proof
            <br />
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Certificate Authority
            </span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Issue cryptographically signed certificates using RSA private keys.
            Verify authenticity instantly — detect forgery and tampering with
            mathematical certainty.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate("generate")}
              className="group flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40"
            >
              Issue Certificate
              <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate("verify")}
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl border border-slate-700 text-slate-300 font-semibold hover:border-cyan-600 hover:text-cyan-300 transition-all"
            >
              <FileCheck size={18} />
              Verify Certificate
            </button>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-2xl font-bold text-white mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Key,
                title: "Key Generation",
                desc: "RSA-2048 key pair is generated. The private key signs certificates; the public key enables verification.",
                color: "from-cyan-500/20 to-cyan-500/5",
                border: "border-cyan-500/20",
                iconColor: "text-cyan-400",
              },
              {
                icon: Shield,
                title: "Digital Signing",
                desc: "Certificate data is serialized to JSON, hashed with SHA-256, then signed using the RSA private key.",
                color: "from-blue-500/20 to-blue-500/5",
                border: "border-blue-500/20",
                iconColor: "text-blue-400",
              },
              {
                icon: FileCheck,
                title: "Cryptographic Verification",
                desc: "The RSA public key decrypts the signature. If hashes match, the certificate is authentic and unmodified.",
                color: "from-emerald-500/20 to-emerald-500/5",
                border: "border-emerald-500/20",
                iconColor: "text-emerald-400",
              },
            ].map(({ icon: Icon, title, desc, color, border, iconColor }) => (
              <div
                key={title}
                className={`relative rounded-2xl bg-gradient-to-b ${color} border ${border} p-6`}
              >
                <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 ${iconColor}`}>
                  <Icon size={20} />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto rounded-2xl border border-white/10 bg-white/3 p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center flex-shrink-0 shadow-xl shadow-cyan-500/30">
              <Lock size={28} className="text-white" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-white text-2xl font-bold mb-2">
                Cryptographically Secure
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Every certificate carries an RSA-SHA256 digital signature stored on-chain in the registry.
                Any modification to name, course, or year — even a single character — invalidates the signature,
                making forgery mathematically impossible without the private key.
              </p>
            </div>
            <button
              onClick={() => onNavigate("generate")}
              className="flex-shrink-0 px-6 py-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-medium hover:bg-cyan-500/30 transition-all whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
