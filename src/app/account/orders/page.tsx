"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteShell } from "@/components/layout/site-shell";
import { fetchOrders } from "@/lib/api/shopping";
import { formatINR } from "@/lib/format";
import { useAuthStore } from "@/stores/auth-store";

function OrdersContent() {
  const accessToken = useAuthStore((state) => state.accessToken)!;
  const searchParams = useSearchParams();
  const placed = searchParams.get("placed");

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: () => fetchOrders(accessToken),
  });

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
        Orders
      </h1>
      {placed && (
        <p className="mt-3 text-sm text-emerald-700">
          Order {placed} placed successfully.
        </p>
      )}
      {ordersQuery.isLoading && (
        <p className="mt-6 text-stone-600">Loading orders…</p>
      )}
      {ordersQuery.data?.items.length === 0 && (
        <p className="mt-6 text-stone-600">
          No orders yet.{" "}
          <Link href="/shop" className="text-[#8b1e3f] underline">
            Start shopping
          </Link>
        </p>
      )}
      <ul className="mt-8 space-y-4">
        {ordersQuery.data?.items.map((order) => (
          <li
            key={order.id}
            className="border border-stone-200 bg-white/40 px-5 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-[#5c1028]">#{order.id.slice(-8)}</p>
              <p className="text-sm uppercase tracking-wide text-stone-500">
                {order.status} · {order.payment_status}
              </p>
            </div>
            <p className="mt-2 text-sm text-stone-600">
              {order.items.length} items · {formatINR(order.total)}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              {new Date(order.created_at).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <SiteShell dense>
      <RequireAuth>
        <Suspense fallback={<p className="text-stone-600">Loading…</p>}>
          <OrdersContent />
        </Suspense>
      </RequireAuth>
    </SiteShell>
  );
}
