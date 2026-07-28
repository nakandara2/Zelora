"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteShell } from "@/components/layout/site-shell";
import { TryOnWizard } from "@/features/try-on/try-on-wizard";
import { useAuthStore } from "@/stores/auth-store";

function TryOnPageContent() {
  const accessToken = useAuthStore((state) => state.accessToken)!;
  const searchParams = useSearchParams();

  return (
    <TryOnWizard
      accessToken={accessToken}
      initialProductId={searchParams.get("product") ?? ""}
      initialSku={searchParams.get("sku") ?? ""}
    />
  );
}

export default function TryOnPage() {
  return (
    <SiteShell dense>
      <RequireAuth>
        <div className="mb-6">
          <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028] md:text-5xl">
            Virtual try-on
          </h1>
          <p className="mt-2 max-w-lg text-sm text-stone-600">
            Pick a dress, upload your photo, and see exactly how it looks on
            you — powered by AI.
          </p>
        </div>
        <Suspense fallback={<p className="text-stone-500">Loading…</p>}>
          <TryOnPageContent />
        </Suspense>
      </RequireAuth>
    </SiteShell>
  );
}
