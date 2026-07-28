"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { RequireAuth } from "@/components/auth/require-auth";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { fetchWishlist, removeWishlistItem } from "@/lib/api/shopping";
import { formatINR } from "@/lib/format";
import { useAuthStore } from "@/stores/auth-store";

function WishlistContent() {
  const accessToken = useAuthStore((state) => state.accessToken)!;
  const queryClient = useQueryClient();

  const wishlistQuery = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => fetchWishlist(accessToken),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) =>
      removeWishlistItem(accessToken, productId),
    onSuccess: async () => {
      toast.success("Removed from wishlist");
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028]">
        Wishlist
      </h1>
      {wishlistQuery.isLoading && (
        <p className="mt-6 text-stone-600">Loading…</p>
      )}
      {wishlistQuery.data?.items.length === 0 && (
        <p className="mt-6 text-stone-600">
          No saved pieces yet.{" "}
          <Link href="/shop" className="text-[#8b1e3f] underline">
            Explore the shop
          </Link>
        </p>
      )}
      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
        {wishlistQuery.data?.items.map((item) => (
          <article key={item.product_id}>
            <Link href={`/shop/${item.slug}`} className="block">
              <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
                {item.image_url ? (
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="25vw"
                  />
                ) : null}
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl text-[#5c1028]">
                {item.name}
              </h2>
              <p className="text-sm text-stone-600">
                from {formatINR(item.price_from)}
              </p>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 px-0"
              onClick={() => removeMutation.mutate(item.product_id)}
            >
              Remove
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  return (
    <SiteShell dense>
      <RequireAuth>
        <WishlistContent />
      </RequireAuth>
    </SiteShell>
  );
}
