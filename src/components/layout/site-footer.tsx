import Link from "next/link";

import { env } from "@/lib/env";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-[#8b1e3f]/10 bg-[#f3ebe4]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xl text-[#8b1e3f]">
            {env.appName}
          </p>
          <p className="mt-2 max-w-sm text-sm text-stone-600">
            AI-powered women&apos;s fashion with virtual try-on, curated
            silhouettes, and considered materials.
          </p>
        </div>
        <div className="flex gap-6 text-sm text-stone-600">
          <Link href="/shop" className="hover:text-[#8b1e3f]">
            Shop
          </Link>
          <Link href="/try-on" className="hover:text-[#8b1e3f]">
            Try On
          </Link>
          <Link href="/account" className="hover:text-[#8b1e3f]">
            Account
          </Link>
        </div>
      </div>
    </footer>
  );
}
