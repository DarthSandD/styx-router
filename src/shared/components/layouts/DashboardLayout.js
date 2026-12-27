"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useNotificationStore } from "@/store/notificationStore";
import { installApiCache, warmApiCache } from "@/shared/utils/apiCache";
import Sidebar from "../Sidebar";
import Header from "../Header";

// Every dashboard section, prefetched during idle time so a tap never
// waits on a route-chunk download (the mobile drawer links sit off-canvas,
// so Next's viewport prefetch never fires for them on phones).
const PREFETCH_ROUTES = [
  "/dashboard/endpoint",
  "/dashboard/providers",
  "/dashboard/combos",
  "/dashboard/usage",
  "/dashboard/quota",
  "/dashboard/token-saver",
  "/dashboard/cli-tools",
  "/dashboard/console-log",
  "/dashboard/translator",
  "/dashboard/proxy-pools",
  "/dashboard/skills",
  "/dashboard/profile",
  "/dashboard/mitm",
  "/dashboard/basic-chat",
  "/dashboard/settings/pricing",
];

const WARM_APIS = [
  "/api/providers",
  "/api/provider-nodes",
  "/api/combos",
  "/api/models",
  "/api/settings",
  "/api/keys",
  "/api/proxy-pools",
  "/api/cli-tools/all-statuses",
  "/api/usage/stats",
];

function getToastStyle(type) {
  if (type === "success") {
    return {
      wrapper: "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400",
      icon: "check_circle",
    };
  }
  if (type === "error") {
    return {
      wrapper: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
      icon: "error",
    };
  }
  if (type === "warning") {
    return {
      wrapper: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-400",
      icon: "warning",
    };
  }
  return {
    wrapper: "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    icon: "info",
  };
}

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  useEffect(() => {
    installApiCache();
    const prefetchAll = () => {
      for (const route of PREFETCH_ROUTES) router.prefetch(route);
      warmApiCache(WARM_APIS);
    };
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(prefetchAll, { timeout: 3000 });
      return () => window.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(prefetchAll, 800);
    return () => clearTimeout(timer);
  }, [router]);
  const notifications = useNotificationStore((state) => state.notifications);
  const removeNotification = useNotificationStore((state) => state.removeNotification);

  useEffect(() => {
    if (!sidebarOpen) return;
    document.documentElement.classList.add("lg-sidebar-open");
    const handleEscape = (event) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.documentElement.classList.remove("lg-sidebar-open");
      document.removeEventListener("keydown", handleEscape);
    };
  }, [sidebarOpen]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg lg-stage lg-app-shell">
      <div className="lg-toast-region fixed z-[80] flex w-[min(92vw,380px)] flex-col gap-2">
        {notifications.map((n) => {
          const style = getToastStyle(n.type);
          return (
            <div
              key={n.id}
              className={`lg-toast lg-materialize rounded-[18px] border px-3.5 py-2.5 ${style.wrapper}`}
            >
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] leading-5">{style.icon}</span>
                <div className="min-w-0 flex-1">
                  {n.title ? <p className="text-xs font-semibold mb-0.5">{n.title}</p> : null}
                  <p className="text-xs whitespace-pre-wrap break-words">{n.message}</p>
                </div>
                {n.dismissible ? (
                  <button
                    type="button"
                    onClick={() => removeNotification(n.id)}
                    className="text-current/70 hover:text-current"
                    aria-label="Dismiss notification"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 lg-scrim lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop */}
      <div className="hidden lg:flex p-3 pr-0">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile */}
      <div
        inert={!sidebarOpen ? true : undefined}
        aria-hidden={!sidebarOpen}
        className={`lg-mobile-sidebar fixed inset-y-0 left-0 z-50 p-3 transform lg:hidden transition-transform duration-200 [transition-timing-function:var(--lg-ease-spring)] ${
          sidebarOpen ? "translate-x-0" : "-translate-x-[110%]"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <main className="flex flex-col flex-1 h-full min-w-0 relative transition-colors duration-300 isolate p-2 sm:p-3">
        {/* Faint grid background */}
        <div className="landing-grid absolute inset-0 pointer-events-none -z-10" aria-hidden="true" />
        {/* No key={pathname}: remounting Header on every navigation refetched
            /api/auth/status and repainted the whole bar per tap. */}
        <Header onMenuClick={() => setSidebarOpen(true)} />
        {!online && (
          <div role="status" className="mx-2 mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300">
            You are offline. Showing your local Styx Router data; provider calls will fail until connection returns. Nothing is deleted.
          </div>
        )}
        <div className={`lg-scroll-region flex-1 overflow-x-hidden overflow-y-auto custom-scrollbar ${pathname === "/dashboard/basic-chat" ? "" : "px-2 pb-8 pt-4 lg:px-4 lg:pt-5"} ${pathname === "/dashboard/basic-chat" ? "flex flex-col overflow-hidden" : ""}`}>
          <div className={`${pathname === "/dashboard/basic-chat" ? "flex-1 w-full h-full flex flex-col" : "mx-auto w-full min-w-0 max-w-7xl"}`}>{children}</div>
        </div>
      </main>
    </div>
  );
}
