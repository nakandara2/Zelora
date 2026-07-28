"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerAccount } from "@/lib/api/auth";
import { ApiClientError } from "@/lib/api/errors";
import { useAuthStore } from "@/stores/auth-store";

export default function RegisterPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await registerAccount({
        email,
        password,
        full_name: fullName,
        phone: phone || undefined,
      });
      setSession({
        accessToken: data.tokens.access_token,
        refreshToken: data.tokens.refresh_token,
        user: data.user,
      });
      toast.success("Account created");
      router.push("/shop");
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to register";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteShell dense>
      <div className="mx-auto max-w-md py-10">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
          Create account
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Join Zelora for try-on, wishlist, and seamless checkout.
        </p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input
              id="fullName"
              required
              minLength={2}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </div>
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
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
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
            <p className="text-xs text-stone-500">
              At least 8 characters with letters and numbers.
            </p>
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#8b1e3f] text-white hover:bg-[#6f1732]"
          >
            {loading ? "Creating…" : "Create account"}
          </Button>
        </form>
        <p className="mt-6 text-sm text-stone-600">
          Already have an account?{" "}
          <Link href="/login" className="text-[#8b1e3f] underline">
            Sign in
          </Link>
        </p>
      </div>
    </SiteShell>
  );
}
