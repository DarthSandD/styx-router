"use client";

export default function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 px-6 min-h-[90vh] flex flex-col items-center justify-center overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] pointer-events-none" style={{ background: "radial-gradient(closest-side, rgba(94,231,255,0.10), transparent)" }}></div>
      
      <div className="relative z-10 max-w-4xl w-full text-center flex flex-col items-center gap-8">
        {/* Version badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#3a3a3a] bg-[#262626]/50 px-3 py-1 text-xs font-medium text-[#5EE7FF]">
          <span className="flex h-2 w-2 rounded-full bg-[#5EE7FF] animate-pulse"></span>
          v0.2.0 is now live
        </div>

        {/* Main heading */}
        <h1 className="text-5xl md:text-7xl font-semibold leading-[1.1] tracking-tight">
          One Endpoint for <br/>
          <span className="text-[#5EE7FF]">All AI Providers</span>
        </h1>

        {/* Description */}
        <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto font-light">
          AI endpoint proxy with web dashboard - A JavaScript port of CLIProxyAPI. Works seamlessly with Claude Code, OpenAI Codex, Cline, RooCode, and other CLI tools.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 w-full">
          <button className="h-12 px-8 rounded-lg bg-[#5EE7FF] hover:bg-[#0EA5C6] text-[#0B1226] text-base font-bold transition-all shadow-[var(--shadow-soft)] flex items-center gap-2">
            <span className="material-symbols-outlined">rocket_launch</span>
            Get Started
          </button>
          <a 
            href="https://github.com/DarthSandD/styx-router" 
            target="_blank" 
            rel="noopener noreferrer"
            className="h-12 px-8 rounded-lg border border-[#3a3a3a] bg-[#262626] hover:bg-[#3a3a3a] text-white text-base font-bold transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined">code</span>
            View on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

