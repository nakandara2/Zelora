export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ApiSuccessBody<T> {
  success: true;
  data: T;
  message?: string | null;
}

export type ApiResponse<T> = ApiSuccessBody<T> | ApiErrorBody;

export interface HealthData {
  status: string;
  app_name: string;
  environment: string;
  mongodb: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  avatar_url?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthPayload {
  user: UserProfile;
  tokens: AuthTokens;
}

export interface ProductVariant {
  sku: string;
  color: string;
  color_hex: string;
  size: string;
  price: number;
  compare_at_price?: number | null;
  stock: number;
  image_urls: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  brand: string;
  tags: string[];
  image_urls: string[];
  garment_image_url?: string | null;
  variants: ProductVariant[];
  is_published: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductList {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
}

export interface CartItem {
  product_id: string;
  sku: string;
  name: string;
  color: string;
  size: string;
  unit_price: number;
  quantity: number;
  image_url?: string | null;
  line_total: number;
}

export interface Cart {
  items: CartItem[];
  item_count: number;
  subtotal: number;
}

export interface WishlistItem {
  product_id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  price_from: number;
}

export interface Wishlist {
  items: WishlistItem[];
}

export interface ShippingAddress {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface Order {
  id: string;
  status: string;
  payment_method: string;
  payment_status: string;
  items: CartItem[];
  shipping_address: ShippingAddress;
  subtotal: number;
  shipping_fee: number;
  total: number;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderList {
  items: Order[];
  total: number;
}

export interface UploadResult {
  url: string;
  path: string;
  content_type: string;
  size_bytes: number;
  purpose: string;
}

export interface TryOnResult {
  id: string;
  result_image_url: string;
  model_3d_url?: string | null;
  product_id: string;
  product_name?: string | null;
  selfie_url: string;
  garment_image_url: string;
  created_at: string;
}
