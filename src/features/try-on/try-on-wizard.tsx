"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Check, Sparkles, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ModelViewer3D } from "@/components/ai/model-viewer-3d";
import { Button, buttonVariants } from "@/components/ui/button";
import { createTryOn, fetchTryOns, uploadImage } from "@/lib/api/ai";
import { fetchProducts } from "@/lib/api/catalog";
import { ApiClientError } from "@/lib/api/errors";
import { formatINR, productPriceFrom } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product, TryOnResult } from "@/types/api";

type Step = 1 | 2 | 3;

interface TryOnWizardProps {
  accessToken: string;
  initialProductId?: string;
  initialSku?: string;
}

const STEPS = [
  { num: 1 as const, label: "Choose dress" },
  { num: 2 as const, label: "Upload photo" },
  { num: 3 as const, label: "See your look" },
];

export function TryOnWizard({
  accessToken,
  initialProductId = "",
  initialSku = "",
}: TryOnWizardProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>(initialProductId ? 2 : 1);
  const [productId, setProductId] = useState(initialProductId);
  const [sku, setSku] = useState(initialSku);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [generate3d, setGenerate3d] = useState(false);
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [show3d, setShow3d] = useState(false);

  const productsQuery = useQuery({
    queryKey: ["products", "try-on"],
    queryFn: () => fetchProducts({ page_size: 48 }),
  });

  const historyQuery = useQuery({
    queryKey: ["try-ons"],
    queryFn: () => fetchTryOns(accessToken),
  });

  const selectedProduct = useMemo(
    () => productsQuery.data?.items.find((p) => p.id === productId),
    [productId, productsQuery.data],
  );

  const selectProduct = useCallback((product: Product) => {
    setProductId(product.id);
    setSku("");
    setStep(2);
  }, []);

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadImage(accessToken, file, "selfie"),
    onSuccess: (data) => {
      setSelfieUrl(data.url);
      toast.success("Photo uploaded");
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError ? error.message : "Upload failed",
      );
    },
  });

  const tryOnMutation = useMutation({
    mutationFn: () => {
      if (!selfieUrl || !productId) {
        throw new Error("Photo and dress are required");
      }
      return createTryOn(accessToken, {
        selfie_url: selfieUrl,
        product_id: productId,
        sku: sku || undefined,
        generate_3d: generate3d,
      });
    },
    onSuccess: async (data) => {
      setResult(data);
      setStep(3);
      setShow3d(Boolean(data.model_3d_url));
      toast.success("Your look is ready!");
      await queryClient.invalidateQueries({ queryKey: ["try-ons"] });
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Try-on failed. Check your fal.ai key.",
      );
    },
  });

  function handleFileSelect(file: File) {
    const preview = URL.createObjectURL(file);
    setSelfiePreview(preview);
    uploadMutation.mutate(file);
  }

  useEffect(() => {
    return () => {
      if (selfiePreview) URL.revokeObjectURL(selfiePreview);
    };
  }, [selfiePreview]);

  const displaySelfie = selfiePreview ?? selfieUrl;

  return (
    <div>
      {/* Step indicator */}
      <div className="mb-10 flex items-center gap-2 md:gap-4">
        {STEPS.map((s, i) => (
          <div key={s.num} className="flex items-center gap-2 md:gap-4">
            <button
              type="button"
              onClick={() => {
                if (s.num === 1) setStep(1);
                if (s.num === 2 && productId) setStep(2);
                if (s.num === 3 && result) setStep(3);
              }}
              className={cn(
                "flex items-center gap-2 text-sm transition",
                step === s.num
                  ? "text-[#8b1e3f]"
                  : step > s.num
                    ? "text-stone-500"
                    : "text-stone-400",
              )}
            >
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border text-xs font-medium",
                  step === s.num
                    ? "border-[#8b1e3f] bg-[#8b1e3f] text-white"
                    : step > s.num
                      ? "border-[#8b1e3f] bg-[#8b1e3f]/10 text-[#8b1e3f]"
                      : "border-stone-300",
                )}
              >
                {step > s.num ? <Check className="size-3.5" /> : s.num}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <div className="h-px w-6 bg-stone-300 md:w-12" />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1 — Pick a dress */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#5c1028]">
              Select a dress to try on
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Tap any piece — we&apos;ll dress it on you in the next step.
            </p>
            {productsQuery.isLoading && (
              <p className="mt-8 text-stone-500">Loading collection…</p>
            )}
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {productsQuery.data?.items.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => selectProduct(product)}
                  className={cn(
                    "group text-left transition",
                    productId === product.id && "ring-2 ring-[#8b1e3f] ring-offset-2",
                  )}
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
                    {product.image_urls[0] && (
                      <Image
                        src={product.image_urls[0]}
                        alt={product.name}
                        fill
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                        sizes="25vw"
                      />
                    )}
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/40 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                      <span className="flex items-center gap-1 text-xs text-white">
                        <Sparkles className="size-3" /> Try this on
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 font-[family-name:var(--font-display)] text-base text-[#5c1028]">
                    {product.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    {formatINR(productPriceFrom(product.variants))}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2 — Upload photo + generate */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="grid gap-10 lg:grid-cols-2">
              {/* Left: selected dress */}
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#5c1028]">
                  Your selected dress
                </h2>
                {selectedProduct ? (
                  <div className="mt-4">
                    <div className="relative aspect-[3/4] max-w-xs overflow-hidden bg-stone-200">
                      <Image
                        src={
                          selectedProduct.garment_image_url ??
                          selectedProduct.image_urls[0] ??
                          ""
                        }
                        alt={selectedProduct.name}
                        fill
                        className="object-cover"
                        sizes="320px"
                      />
                    </div>
                    <p className="mt-3 font-[family-name:var(--font-display)] text-xl text-[#5c1028]">
                      {selectedProduct.name}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-1 px-0 text-[#8b1e3f]"
                      onClick={() => setStep(1)}
                    >
                      Change dress
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setStep(1)}
                  >
                    Select a dress first
                  </Button>
                )}
              </div>

              {/* Right: upload selfie */}
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#5c1028]">
                  Upload your photo
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  Full-body or upper-body, facing the camera. Good lighting
                  gives the best fit preview.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                />

                {!displaySelfie ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadMutation.isPending}
                    className="mt-6 flex w-full max-w-sm flex-col items-center justify-center gap-3 border-2 border-dashed border-[#8b1e3f]/30 bg-white/50 px-6 py-14 transition hover:border-[#8b1e3f]/60 hover:bg-white/80"
                  >
                    {uploadMutation.isPending ? (
                      <Upload className="size-8 animate-pulse text-[#8b1e3f]" />
                    ) : (
                      <Camera className="size-8 text-[#8b1e3f]" />
                    )}
                    <span className="text-sm font-medium text-[#5c1028]">
                      {uploadMutation.isPending
                        ? "Uploading…"
                        : "Tap to upload your photo"}
                    </span>
                    <span className="text-xs text-stone-500">
                      JPG, PNG or WebP · max 10 MB
                    </span>
                  </button>
                ) : (
                  <div className="mt-6 max-w-sm">
                    <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
                      <Image
                        src={displaySelfie}
                        alt="Your photo"
                        fill
                        className="object-cover"
                        sizes="320px"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 px-0 text-[#8b1e3f]"
                      onClick={() => {
                        setSelfieUrl(null);
                        setSelfiePreview(null);
                        fileInputRef.current?.click();
                      }}
                    >
                      Change photo
                    </Button>
                  </div>
                )}

                <label className="mt-6 flex cursor-pointer items-center gap-2 text-sm text-stone-600">
                  <input
                    type="checkbox"
                    checked={generate3d}
                    onChange={(e) => setGenerate3d(e.target.checked)}
                    className="accent-[#8b1e3f]"
                  />
                  Also generate 3D view (experimental)
                </label>

                <Button
                  className="mt-6 w-full max-w-sm bg-[#8b1e3f] text-white hover:bg-[#6f1732]"
                  disabled={
                    !selfieUrl ||
                    !productId ||
                    tryOnMutation.isPending ||
                    uploadMutation.isPending
                  }
                  onClick={() => tryOnMutation.mutate()}
                >
                  {tryOnMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <Sparkles className="size-4 animate-pulse" />
                      Dressing you now…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sparkles className="size-4" />
                      See how it looks on me
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* STEP 3 — Result */}
        {step === 3 && result && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#5c1028]">
              {result.product_name ?? selectedProduct?.name ?? "Your look"}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Here&apos;s how the dress fits on you.
            </p>

            {/* Before / After */}
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <div>
                <p className="mb-2 text-xs uppercase tracking-widest text-stone-500">
                  Your photo
                </p>
                <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
                  <Image
                    src={result.selfie_url}
                    alt="Before"
                    fill
                    className="object-cover"
                    sizes="33vw"
                  />
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs uppercase tracking-widest text-stone-500">
                  The dress
                </p>
                <div className="relative aspect-[3/4] overflow-hidden bg-stone-200">
                  <Image
                    src={result.garment_image_url}
                    alt="Garment"
                    fill
                    className="object-cover"
                    sizes="33vw"
                  />
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs uppercase tracking-widest text-[#8b1e3f]">
                  Your look ✦
                </p>
                <div className="relative aspect-[3/4] overflow-hidden bg-stone-200 ring-2 ring-[#8b1e3f]/30">
                  <Image
                    src={result.result_image_url}
                    alt="Try-on result"
                    fill
                    className="object-cover"
                    sizes="33vw"
                    priority
                  />
                </div>
              </div>
            </div>

            {/* 3D viewer */}
            {result.model_3d_url && (
              <div className="mt-10">
                <div className="mb-4 flex items-center gap-4">
                  <h3 className="font-[family-name:var(--font-display)] text-xl text-[#5c1028]">
                    3D view
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShow3d((v) => !v)}
                  >
                    {show3d ? "Hide 3D" : "Show 3D"}
                  </Button>
                </div>
                {show3d && (
                  <div className="max-w-lg">
                    <ModelViewer3D src={result.model_3d_url} />
                    <p className="mt-2 text-xs text-stone-500">
                      Drag to rotate · scroll to zoom
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                className="bg-[#8b1e3f] text-white hover:bg-[#6f1732]"
                onClick={() => {
                  setResult(null);
                  setSelfieUrl(null);
                  setSelfiePreview(null);
                  setStep(1);
                }}
              >
                Try another dress
              </Button>
              {selectedProduct && (
                <Link
                  href={`/shop/${selectedProduct.slug}`}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  View product details
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Past results */}
      {historyQuery.data && historyQuery.data.items.length > 0 && step !== 3 && (
        <div className="mt-16 border-t border-stone-200 pt-10">
          <h3 className="font-[family-name:var(--font-display)] text-xl text-[#5c1028]">
            Previous looks
          </h3>
          <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-5">
            {historyQuery.data.items.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setResult(item);
                  setStep(3);
                }}
                className="relative aspect-[3/4] overflow-hidden bg-stone-200 transition hover:ring-2 hover:ring-[#8b1e3f]/40"
              >
                <Image
                  src={item.result_image_url}
                  alt="Past try-on"
                  fill
                  className="object-cover"
                  sizes="20vw"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
