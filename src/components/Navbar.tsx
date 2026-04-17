import { Shield } from "lucide-react";
import type { AppView } from "../types";

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export function Navbar({ currentView, onNavigate }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-cyan-900/40 bg-[#050c1a]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50 transition-shadow">
            <Shield size={16} className="text-white" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">
            Safe<span className="text-cyan-400">X</span>
          </span>
        </button>

        <div className="flex items-center gap-1">
          {(["home", "generate", "verify"] as AppView[]).map((view) => {
            const labels: Record<AppView, string> = {
              home: "Home",
              generate: "Issue Certificate",
              verify: "Verify",
            };
            return (
              <button
                key={view}
                onClick={() => onNavigate(view)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentView === view
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {labels[view]}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
