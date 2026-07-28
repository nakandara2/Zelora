"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError } from "@/lib/api/errors";
import { checkoutOrder, fetchCart } from "@/lib/api/shopping";
import { formatINR } from "@/lib/format";
import { useAuthStore } from "@/stores/auth-store";

function CheckoutContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken)!;
  const user = useAuthStore((state) => state.user);

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: () => fetchCart(accessToken),
  });

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");

  const checkoutMutation = useMutation({
    mutationFn: () =>
      checkoutOrder(accessToken, {
        shipping_address: {
          full_name: fullName,
          phone,
          line1,
          line2: line2 || null,
          city,
          state,
          postal_code: postalCode,
          country: "IN",
        },
        payment_method: "cod",
        notes: notes || undefined,
      }),
    onSuccess: async (order) => {
      toast.success("Order placed");
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      router.push(`/account/orders?placed=${order.id}`);
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError ? error.message : "Checkout failed",
      );
    },
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    checkoutMutation.mutate();
  }

  const cart = cartQuery.data;

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
        Checkout
      </h1>
      {!cartQuery.isLoading && cart?.items.length === 0 && (
        <p className="mt-6 text-stone-600">
          Cart is empty.{" "}
          <Link href="/shop" className="text-[#8b1e3f] underline">
            Shop now
          </Link>
        </p>
      )}
      {cart && cart.items.length > 0 && (
        <form
          onSubmit={onSubmit}
          className="mt-8 grid gap-10 lg:grid-cols-[1fr_280px]"
        >
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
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
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="line1">Address line 1</Label>
              <Input
                id="line1"
                required
                value={line1}
                onChange={(event) => setLine1(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="line2">Address line 2</Label>
              <Input
                id="line2"
                value={line2}
                onChange={(event) => setLine2(event.target.value)}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  required
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  required
                  value={state}
                  onChange={(event) => setState(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postal">Postal code</Label>
                <Input
                  id="postal"
                  required
                  value={postalCode}
                  onChange={(event) => setPostalCode(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Order notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
              />
            </div>
            <p className="text-sm text-stone-500">
              Payment method: Cash on delivery
            </p>
          </div>
          <aside className="h-fit border border-stone-200 bg-white/50 p-5">
            <p className="text-sm text-stone-500">
              {cart.item_count} items · Subtotal
            </p>
            <p className="mt-1 text-2xl text-[#5c1028]">
              {formatINR(cart.subtotal)}
            </p>
            <p className="mt-2 text-xs text-stone-500">
              Shipping calculated at confirmation (free over ₹2,999).
            </p>
            <Button
              type="submit"
              disabled={checkoutMutation.isPending}
              className="mt-6 w-full bg-[#8b1e3f] text-white hover:bg-[#6f1732]"
            >
              {checkoutMutation.isPending ? "Placing order…" : "Place order"}
            </Button>
          </aside>
        </form>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <SiteShell dense>
      <RequireAuth>
        <CheckoutContent />
      </RequireAuth>
    </SiteShell>
  );
}
