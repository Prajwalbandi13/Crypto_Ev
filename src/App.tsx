import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { Generate } from "./pages/Generate";
import { Verify } from "./pages/Verify";
import type { AppView } from "./types";

function App() {
  const [view, setView] = useState<AppView>("home");

  return (
    <div className="min-h-screen bg-[#050c1a]">
      <Navbar currentView={view} onNavigate={setView} />
      {view === "home" && <Home onNavigate={setView} />}
      {view === "generate" && <Generate />}
      {view === "verify" && <Verify />}
    </div>
  );
}

export default App;
