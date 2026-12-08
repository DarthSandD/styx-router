"use client";

const FEATURES = [
  { 
    icon: "link", 
    title: "Unified Endpoint", 
    desc: "Access all providers via a single standard API URL.", 
    colors: {
      border: "hover:border-[#5EE7FF]/50",
      bg: "hover:bg-[#5EE7FF]/5",
      iconBg: "bg-[#5EE7FF]/10",
      iconText: "text-[#5EE7FF]",
      titleHover: "group-hover:text-[#5EE7FF]"
    }
  },
  { 
    icon: "bolt", 
    title: "Easy Setup", 
    desc: "Get up and running in minutes with npx command.", 
    colors: {
      border: "hover:border-[#A78BFA]/50",
      bg: "hover:bg-[#A78BFA]/5",
      iconBg: "bg-[#A78BFA]/10",
      iconText: "text-[#A78BFA]",
      titleHover: "group-hover:text-[#A78BFA]"
    }
  },
  { 
    icon: "shield_with_heart", 
    title: "Model Fallback", 
    desc: "Automatically switch providers on failure or high latency.", 
    colors: {
      border: "hover:border-[#5EE7FF]/50",
      bg: "hover:bg-[#5EE7FF]/5",
      iconBg: "bg-[#5EE7FF]/10",
      iconText: "text-[#5EE7FF]",
      titleHover: "group-hover:text-[#5EE7FF]"
    }
  },
  { 
    icon: "monitoring", 
    title: "Usage Tracking", 
    desc: "Detailed analytics and cost monitoring across all models.", 
    colors: {
      border: "hover:border-[#A78BFA]/50",
      bg: "hover:bg-[#A78BFA]/5",
      iconBg: "bg-[#A78BFA]/10",
      iconText: "text-[#A78BFA]",
      titleHover: "group-hover:text-[#A78BFA]"
    }
  },
  { 
    icon: "key", 
    title: "OAuth & API Keys", 
    desc: "Securely manage credentials in one vault.", 
    colors: {
      border: "hover:border-[#5EE7FF]/50",
      bg: "hover:bg-[#5EE7FF]/5",
      iconBg: "bg-[#5EE7FF]/10",
      iconText: "text-[#5EE7FF]",
      titleHover: "group-hover:text-[#5EE7FF]"
    }
  },
  { 
    icon: "cloud_sync", 
    title: "Cloud Sync", 
    desc: "Sync your configurations across devices instantly.", 
    colors: {
      border: "hover:border-[#A78BFA]/50",
      bg: "hover:bg-[#A78BFA]/5",
      iconBg: "bg-[#A78BFA]/10",
      iconText: "text-[#A78BFA]",
      titleHover: "group-hover:text-[#A78BFA]"
    }
  },
  { 
    icon: "terminal", 
    title: "CLI Support", 
    desc: "Works with Claude Code, Codex, Cline, Cursor, and more.", 
    colors: {
      border: "hover:border-[#5EE7FF]/50",
      bg: "hover:bg-[#5EE7FF]/5",
      iconBg: "bg-[#5EE7FF]/10",
      iconText: "text-[#5EE7FF]",
      titleHover: "group-hover:text-[#5EE7FF]"
    }
  },
  { 
    icon: "dashboard", 
    title: "Dashboard", 
    desc: "Visual dashboard for real-time traffic analysis.", 
    colors: {
      border: "hover:border-[#A78BFA]/50",
      bg: "hover:bg-[#A78BFA]/5",
      iconBg: "bg-[#A78BFA]/10",
      iconText: "text-[#A78BFA]",
      titleHover: "group-hover:text-[#A78BFA]"
    }
  },
];

export default function Features() {
  return (
    <section className="py-24 px-6" id="features">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-gray-400 max-w-xl text-lg">
            Everything you need to manage your AI infrastructure in one place, built for scale.
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((feature) => (
            <div 
              key={feature.title}
              className={`p-6 rounded-xl bg-[#262626] border border-[#404040] ${feature.colors.border} ${feature.colors.bg} transition-all duration-300 group`}
            >
              <div className={`w-10 h-10 rounded-lg ${feature.colors.iconBg} flex items-center justify-center mb-4 ${feature.colors.iconText} group-hover:scale-110 transition-transform duration-300`}>
                <span className="material-symbols-outlined">{feature.icon}</span>
              </div>
              <h3 className={`text-lg font-bold mb-2 ${feature.colors.titleHover} transition-colors`}>
                {feature.title}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

