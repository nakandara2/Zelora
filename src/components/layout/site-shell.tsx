import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

interface SiteShellProps {
  children: ReactNode;
  dense?: boolean;
}

export function SiteShell({ children, dense = false }: SiteShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_#f8e8ef_0%,_#f4f0eb_45%,_#efe7df_100%)] text-stone-900">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.4),transparent_45%,rgba(139,30,63,0.06))]" />
      <SiteHeader />
      <main
        className={
          dense
            ? "relative z-10 mx-auto w-full max-w-6xl px-6 py-8"
            : "relative z-10"
        }
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
