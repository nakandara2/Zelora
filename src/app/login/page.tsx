"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAccount } from "@/lib/api/auth";
import { ApiClientError } from "@/lib/api/errors";
import { useAuthStore } from "@/stores/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await loginAccount({ email, password });
      setSession({
        accessToken: data.tokens.access_token,
        refreshToken: data.tokens.refresh_token,
        user: data.user,
      });
      toast.success("Welcome back");
      router.push("/shop");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to sign in";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteShell dense>
      <div className="mx-auto max-w-md py-10">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Access your wardrobe, orders, and virtual try-ons.
        </p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#8b1e3f] text-white hover:bg-[#6f1732]"
          >
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-6 text-sm text-stone-600">
          New here?{" "}
          <Link href="/register" className="text-[#8b1e3f] underline">
            Create an account
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
