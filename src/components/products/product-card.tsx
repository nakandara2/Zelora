"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

import { formatINR, productPriceFrom } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import type { Product } from "@/types/api";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const router = useRouter();
  const accessToken = useAuthStore((state) => state.accessToken);
  const image = product.image_urls[0];
  const price = productPriceFrom(product.variants);

  function handleTryOn(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!accessToken) {
      router.push(`/login?next=/try-on?product=${product.id}`);
      return;
    }
    router.push(`/try-on?product=${product.id}`);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="group"
    >
      <Link href={`/shop/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              className="object-cover transition duration-700 group-hover:scale-[1.03]"
              sizes="(max-width:768px) 50vw, 25vw"
            />
          ) : null}
          <button
            type="button"
            onClick={handleTryOn}
            className={cn(
              "absolute bottom-3 left-3 right-3 flex items-center justify-center gap-1.5",
              "bg-white/90 py-2 text-xs font-medium text-[#8b1e3f]",
              "opacity-0 backdrop-blur-sm transition group-hover:opacity-100",
              "hover:bg-white",
            )}
          >
            <Sparkles className="size-3.5" />
            Try on me
          </button>
        </div>
        <div className="mt-4 space-y-1">
          <h3 className="font-[family-name:var(--font-display)] text-xl text-[#5c1028]">
            {product.name}
          </h3>
          <p className="text-sm text-stone-600">{formatINR(price)}</p>
        </div>
      </Link>
    </motion.article>
  );
}
