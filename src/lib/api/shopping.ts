import { apiClient } from "@/lib/api/client";
import type {
  Cart,
  Order,
  OrderList,
  ShippingAddress,
  Wishlist,
} from "@/types/api";

export function fetchCart(token: string): Promise<Cart> {
  return apiClient.get<Cart>("/cart", { token });
}

export function addCartItem(
  token: string,
  payload: { product_id: string; sku: string; quantity: number },
): Promise<Cart> {
  return apiClient.post<Cart>("/cart/items", payload, { token });
}

export function updateCartItem(
  token: string,
  sku: string,
  quantity: number,
): Promise<Cart> {
  return apiClient.patch<Cart>(`/cart/items/${sku}`, { quantity }, { token });
}

export function removeCartItem(token: string, sku: string): Promise<Cart> {
  return apiClient.delete<Cart>(`/cart/items/${sku}`, { token });
}

export function fetchWishlist(token: string): Promise<Wishlist> {
  return apiClient.get<Wishlist>("/wishlist", { token });
}

export function addWishlistItem(
  token: string,
  productId: string,
): Promise<Wishlist> {
  return apiClient.post<Wishlist>(
    "/wishlist/items",
    { product_id: productId },
    { token },
  );
}

export function removeWishlistItem(
  token: string,
  productId: string,
): Promise<Wishlist> {
  return apiClient.delete<Wishlist>(`/wishlist/items/${productId}`, { token });
}

export function checkoutOrder(
  token: string,
  payload: {
    shipping_address: ShippingAddress;
    payment_method: "cod" | "card_placeholder";
    notes?: string;
  },
): Promise<Order> {
  return apiClient.post<Order>("/checkout", payload, { token });
}

export function fetchOrders(token: string): Promise<OrderList> {
  return apiClient.get<OrderList>("/orders", { token });
}
