"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import { motion } from "framer-motion";

import { Button, buttonVariants } from "@/components/ui/button";
import { env } from "@/lib/env";
import { logoutAccount } from "@/lib/api/auth";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/try-on", label: "Try On" },
  { href: "/wishlist", label: "Wishlist" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { accessToken, refreshToken, user, clearSession } = useAuthStore();

  async function handleLogout() {
    try {
      if (refreshToken) {
        await logoutAccount(refreshToken);
      }
    } catch {
      // Always clear local session
    } finally {
      clearSession();
      router.push("/");
    }
  }

  return (
    <header className="relative z-20 border-b border-[#8b1e3f]/10 bg-[#f7f1ec]/80 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="shrink-0">
          <motion.span
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-[family-name:var(--font-display)] text-2xl tracking-[0.08em] text-[#8b1e3f]"
          >
            {env.appName}
          </motion.span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm tracking-wide text-stone-600 transition hover:text-[#8b1e3f]",
                pathname.startsWith(link.href) && "text-[#8b1e3f]",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/try-on"
            aria-label="Try on"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
          >
            <Sparkles className="size-4" />
          </Link>
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
          >
            <Heart className="size-4" />
          </Link>
          <Link
            href="/cart"
            aria-label="Cart"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
          >
            <ShoppingBag className="size-4" />
          </Link>
          {accessToken && user ? (
            <>
              <Link
                href="/account"
                aria-label="Account"
                className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
              >
                <UserRound className="size-4" />
              </Link>
              <Button
                variant="outline"
                size="sm"
                className="hidden border-[#8b1e3f]/30 sm:inline-flex"
                onClick={() => void handleLogout()}
              >
                Sign out
              </Button>
            </>
          ) : (
            <Link
              href="/login"
              className={cn(
                buttonVariants({ size: "sm" }),
                "bg-[#8b1e3f] text-white hover:bg-[#6f1732]",
              )}
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
