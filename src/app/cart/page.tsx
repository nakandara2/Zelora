"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteShell } from "@/components/layout/site-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { ApiClientError } from "@/lib/api/errors";
import {
  fetchCart,
  removeCartItem,
  updateCartItem,
} from "@/lib/api/shopping";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

function CartContent() {
  const accessToken = useAuthStore((state) => state.accessToken)!;
  const queryClient = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: () => fetchCart(accessToken),
  });

  const updateMutation = useMutation({
    mutationFn: ({ sku, quantity }: { sku: string; quantity: number }) =>
      updateCartItem(accessToken, sku, quantity),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError ? error.message : "Update failed",
      );
    },
  });

  const removeMutation = useMutation({
    mutationFn: (sku: string) => removeCartItem(accessToken, sku),
    onSuccess: async () => {
      toast.success("Removed from cart");
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const cart = cartQuery.data;

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
        Cart
      </h1>
      {cartQuery.isLoading && <p className="mt-6 text-stone-600">Loading…</p>}
      {cart && cart.items.length === 0 && (
        <p className="mt-6 text-stone-600">
          Your cart is empty.{" "}
          <Link href="/shop" className="text-[#8b1e3f] underline">
            Continue shopping
          </Link>
        </p>
      )}
      {cart && cart.items.length > 0 && (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_280px]">
          <ul className="space-y-6">
            {cart.items.map((item) => (
              <li
                key={item.sku}
                className="flex gap-4 border-b border-stone-200 pb-6"
              >
                <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-stone-200">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-[family-name:var(--font-display)] text-xl text-[#5c1028]">
                        {item.name}
                      </p>
                      <p className="text-sm text-stone-500">
                        {item.color} · {item.size}
                      </p>
                    </div>
                    <p className="text-sm">{formatINR(item.line_total)}</p>
                  </div>
                  <div className="mt-auto flex items-center gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={item.quantity <= 1 || updateMutation.isPending}
                      onClick={() =>
                        updateMutation.mutate({
                          sku: item.sku,
                          quantity: item.quantity - 1,
                        })
                      }
                    >
                      −
                    </Button>
                    <span className="text-sm">{item.quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updateMutation.isPending}
                      onClick={() =>
                        updateMutation.mutate({
                          sku: item.sku,
                          quantity: item.quantity + 1,
                        })
                      }
                    >
                      +
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeMutation.mutate(item.sku)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="h-fit border border-stone-200 bg-white/50 p-5">
            <p className="text-sm text-stone-500">Subtotal</p>
            <p className="mt-1 text-2xl text-[#5c1028]">
              {formatINR(cart.subtotal)}
            </p>
            <Link
              href="/checkout"
              className={cn(
                buttonVariants(),
                "mt-6 w-full bg-[#8b1e3f] text-white hover:bg-[#6f1732]",
              )}
            >
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CartPage() {
  return (
    <SiteShell dense>
      <RequireAuth>
        <CartContent />
      </RequireAuth>
    </SiteShell>
  );
}
