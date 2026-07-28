"use client";

import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { SiteShell } from "@/components/layout/site-shell";
import { Button, buttonVariants } from "@/components/ui/button";
import { fetchProduct } from "@/lib/api/catalog";
import { ApiClientError } from "@/lib/api/errors";
import { addCartItem, addWishlistItem } from "@/lib/api/shopping";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((state) => state.accessToken);

  const productQuery = useQuery({
    queryKey: ["product", params.slug],
    queryFn: () => fetchProduct(params.slug),
  });

  const product = productQuery.data;
  const colors = useMemo(
    () =>
      Array.from(
        new Map(
          (product?.variants ?? []).map((variant) => [
            variant.color,
            variant.color_hex,
          ]),
        ).entries(),
      ),
    [product],
  );
  const [color, setColor] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);

  const selectedColor = color ?? colors[0]?.[0] ?? null;
  const sizes = useMemo(
    () =>
      (product?.variants ?? [])
        .filter((variant) => variant.color === selectedColor)
        .map((variant) => variant.size),
    [product, selectedColor],
  );
  const selectedSize = size && sizes.includes(size) ? size : sizes[0] ?? null;
  const selectedVariant = product?.variants.find(
    (variant) =>
      variant.color === selectedColor && variant.size === selectedSize,
  );

  const addCart = useMutation({
    mutationFn: async () => {
      if (!accessToken) {
        router.push("/login");
        throw new Error("Authentication required");
      }
      if (!product || !selectedVariant) {
        throw new Error("Select a variant");
      }
      return addCartItem(accessToken, {
        product_id: product.id,
        sku: selectedVariant.sku,
        quantity: 1,
      });
    },
    onSuccess: async () => {
      toast.success("Added to cart");
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError ? error.message : "Could not add to cart",
      );
    },
  });

  const addWish = useMutation({
    mutationFn: async () => {
      if (!accessToken) {
        router.push("/login");
        throw new Error("Authentication required");
      }
      if (!product) throw new Error("Product missing");
      return addWishlistItem(accessToken, product.id);
    },
    onSuccess: async () => {
      toast.success("Saved to wishlist");
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Could not update wishlist",
      );
    },
  });

  return (
    <SiteShell dense>
      {productQuery.isLoading && <p>Loading product…</p>}
      {productQuery.isError && (
        <p className="text-red-700">Product not found.</p>
      )}
      {product && (
        <div className="grid gap-10 md:grid-cols-2">
          <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
            <Image
              src={product.image_urls[0] ?? ""}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width:768px) 100vw, 50vw"
              priority
            />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
              {product.brand}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[#5c1028] md:text-5xl">
              {product.name}
            </h1>
            <p className="mt-4 text-lg text-stone-700">
              {selectedVariant
                ? formatINR(selectedVariant.price)
                : formatINR(product.variants[0]?.price ?? 0)}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-stone-600">
              {product.description}
            </p>

            <div className="mt-8">
              <p className="mb-3 text-sm font-medium">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map(([name, hex]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setColor(name);
                      setSize(null);
                    }}
                    className={`flex items-center gap-2 border px-3 py-2 text-sm ${
                      selectedColor === name
                        ? "border-[#8b1e3f] text-[#8b1e3f]"
                        : "border-stone-300"
                    }`}
                  >
                    <span
                      className="inline-block size-3 rounded-full border"
                      style={{ backgroundColor: hex }}
                    />
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-medium">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSize(value)}
                    className={`min-w-12 border px-3 py-2 text-sm ${
                      selectedSize === value
                        ? "border-[#8b1e3f] text-[#8b1e3f]"
                        : "border-stone-300"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={`/try-on?product=${product.id}&sku=${selectedVariant?.sku ?? ""}`}
                className={cn(
                  buttonVariants(),
                  "flex items-center justify-center gap-2 bg-[#8b1e3f] text-white hover:bg-[#6f1732]",
                )}
              >
                <Sparkles className="size-4" />
                Try on me
              </Link>
              <Button
                variant="outline"
                disabled={!selectedVariant || addCart.isPending}
                onClick={() => addCart.mutate()}
              >
                Add to cart
              </Button>
              <Button
                variant="outline"
                disabled={addWish.isPending}
                onClick={() => addWish.mutate()}
              >
                Wishlist
              </Button>
            </div>
          </div>
        </div>
      )}
    </SiteShell>
  );
}
