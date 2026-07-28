"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateMe } from "@/lib/api/auth";
import { ApiClientError } from "@/lib/api/errors";
import { useAuthStore } from "@/stores/auth-store";

function AccountContent() {
  const accessToken = useAuthStore((state) => state.accessToken)!;
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");

  const mutation = useMutation({
    mutationFn: () =>
      updateMe(accessToken, {
        full_name: fullName,
        phone: phone || undefined,
      }),
    onSuccess: (profile) => {
      setUser(profile);
      toast.success("Profile updated");
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError ? error.message : "Update failed",
      );
    },
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
        Account
      </h1>
      <p className="mt-2 text-sm text-stone-600">{user?.email}</p>
      <div className="mt-4 flex gap-4 text-sm">
        <Link href="/account/orders" className="text-[#8b1e3f] underline">
          Orders
        </Link>
        <Link href="/try-on" className="text-[#8b1e3f] underline">
          Try-ons
        </Link>
      </div>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            value={phone ?? ""}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="bg-[#8b1e3f] text-white hover:bg-[#6f1732]"
        >
          {mutation.isPending ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </div>
  );
}

export default function AccountPage() {
  return (
    <SiteShell dense>
      <RequireAuth>
        <AccountContent />
      </RequireAuth>
    </SiteShell>
  );
}
