"use client";
import { useRouter } from "next/navigation";
import Navigation from "./components/Navigation";
import HeroSection from "./components/HeroSection";
import FlowAnimation from "./components/FlowAnimation";
import HowItWorks from "./components/HowItWorks";
import Features from "./components/Features";
import GetStarted from "./components/GetStarted";
import Footer from "./components/Footer";

export default function LandingPage() {
  const router = useRouter();
  return (
    <div className="relative text-white font-sans overflow-x-hidden antialiased selection:bg-[#5EE7FF] selection:text-[#0B1226]">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#1E1E1E]">
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.06]" style={{
          backgroundImage: `linear-gradient(to right, #5EE7FF 1px, transparent 1px), linear-gradient(to bottom, #5EE7FF 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>
        
        {/* Static gradient orbs */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(700px circle at 25% 0%, rgba(94,231,255,0.12), transparent 70%), radial-gradient(600px circle at 75% 33%, rgba(167,139,250,0.10), transparent 70%), radial-gradient(650px circle at 50% 100%, rgba(14,165,198,0.08), transparent 70%)'
        }}></div>
        {/* Vignette effect */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(circle at center, transparent 0%, rgba(30, 30, 30, 0.4) 100%)'
        }}></div>
      </div>

      <div className="relative z-10">
        <Navigation />
        
        <main>
          {/* Hero with Flow Animation */}
          <div className="relative">
          <HeroSection />
          <div className="flex justify-center pb-20">
            <FlowAnimation />
          </div>
        </div>
        
        <GetStarted />
        <HowItWorks />
        <Features />
        
        {/* CTA Section */}
        <section className="py-32 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-t from-[#5EE7FF]/5 to-transparent pointer-events-none"></div>
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-5xl font-semibold mb-6">Ready to Simplify Your AI Infrastructure?</h2>
            <p className="text-xl text-white/60 mb-10 max-w-2xl mx-auto">
              Join developers who are streamlining their AI integrations with Styx Router. Open source and free to start.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => router.push("/dashboard")}
                className="w-full sm:w-auto h-14 px-10 rounded-lg bg-[#5EE7FF] hover:bg-[#0EA5C6] text-[#0B1226] text-lg font-bold transition-all shadow-[var(--shadow-soft)]"
              >
                Start Free
              </button>
              <button 
                onClick={() => window.open("https://github.com/DarthSandD/styx-router#readme", "_blank")}
                className="w-full sm:w-auto h-14 px-10 rounded-lg border border-[#3a3a3a] hover:bg-[#262626] text-white text-lg font-bold transition-all"
              >
                Read Documentation
              </button>
            </div>
          </div>
        </section>
        </main>
        
        <Footer />
      </div>
      
      {/* Global styles for keyframes */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes dash {
          to { stroke-dashoffset: -20; }
        }
      `}</style>
    </div>
  );
}

