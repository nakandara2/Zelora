export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function productPriceFrom(variants: { price: number }[]): number {
  return Math.min(...variants.map((variant) => variant.price));
}
