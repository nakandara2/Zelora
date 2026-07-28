"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { SiteShell } from "@/components/layout/site-shell";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchCategories, fetchProducts } from "@/lib/api/catalog";
import { cn } from "@/lib/utils";

export default function ShopPage() {
  const [category, setCategory] = useState<string | undefined>();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const products = useQuery({
    queryKey: ["products", category, query],
    queryFn: () =>
      fetchProducts({
        category_slug: category,
        search: query || undefined,
        page_size: 24,
      }),
  });

  const activeLabel = useMemo(() => {
    if (!category) return "All";
    return categories.data?.find((item) => item.slug === category)?.name ?? category;
  }, [categories.data, category]);

  return (
    <SiteShell dense>
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[#5c1028] md:text-5xl">
          Shop
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Browse {activeLabel.toLowerCase()} pieces ready for try-on and delivery.
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            className={cn(!category && "border-[#8b1e3f] text-[#8b1e3f]")}
            onClick={() => setCategory(undefined)}
          >
            All
          </Button>
          {categories.data?.map((item) => (
            <Button
              key={item.id}
              variant="outline"
              size="sm"
              className={cn(
                category === item.slug && "border-[#8b1e3f] text-[#8b1e3f]",
              )}
              onClick={() => setCategory(item.slug)}
            >
              {item.name}
            </Button>
          ))}
        </div>
        <form
          className="flex w-full max-w-sm gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(search.trim());
          }}
        >
          <Input
            placeholder="Search dresses, tops…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Button type="submit" className="bg-[#8b1e3f] text-white hover:bg-[#6f1732]">
            Search
          </Button>
        </form>
      </div>

      {products.isLoading && <p className="text-stone-600">Loading products…</p>}
      {products.isError && (
        <p className="text-red-700">
          Could not load catalog. Seed products and ensure the API is up.
        </p>
      )}
      {products.data && products.data.items.length === 0 && (
        <p className="text-stone-600">
          No products found.{" "}
          <Link href="/" className="text-[#8b1e3f] underline">
            Return home
          </Link>
        </p>
      )}

      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
        {products.data?.items.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </SiteShell>
  );
}
