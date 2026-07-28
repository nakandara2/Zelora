"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

import { ProductCard } from "@/components/products/product-card";
import { buttonVariants } from "@/components/ui/button";
import { fetchProducts } from "@/lib/api/catalog";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";

export function HomeHero() {
  const featured = useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => fetchProducts({ featured: true, page_size: 4 }),
  });

  return (
    <>
      <section className="relative min-h-[88vh] w-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=2000&q=80"
          alt="Zelora editorial fashion"
          fill
          priority
          className="object-cover object-[center_20%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2a0a14]/75 via-[#2a0a14]/35 to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[88vh] w-full max-w-6xl flex-col justify-end px-6 pb-20 pt-28">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-[family-name:var(--font-display)] text-4xl tracking-[0.12em] text-white md:text-6xl"
          >
            {env.appName}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mt-4 max-w-xl font-[family-name:var(--font-display)] text-3xl leading-tight text-white/95 md:text-5xl"
          >
            See the silhouette on you before it arrives.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-4 max-w-md text-sm leading-relaxed text-white/80 md:text-base"
          >
            Curated women&apos;s fashion with AI virtual try-on — elegant
            pieces, precise fit preview, considered checkout.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Link
              href="/shop"
              className={cn(
                buttonVariants(),
                "bg-white text-[#8b1e3f] hover:bg-rose-50",
              )}
            >
              Shop the collection
            </Link>
            <Link
              href="/try-on"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "border-white/70 bg-transparent text-white hover:bg-white/10",
              )}
            >
              Start virtual try-on
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#5c1028] md:text-4xl">
              Featured edits
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Pieces selected for presence and try-on clarity.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm text-[#8b1e3f] underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </div>
        {featured.isLoading && (
          <p className="text-stone-600">Loading collection…</p>
        )}
        {featured.isError && (
          <p className="text-red-700">
            Unable to load products. Confirm the API is running and catalog is
            seeded.
          </p>
        )}
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-6">
          {featured.data?.items.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </section>
    </>
  );
}
