export const API_BASE_URL =
  //process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  //https://magicalhairstudio.in/api/
  process.env.NEXT_PUBLIC_API_URL || "https://api.magicalhairstudio.in/api";
export interface AuthUser {
  id: number;
  email: string;
  fullName: string | null;
  phone: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  hairType: string | null;
  notes: string | null;
  isVerified: boolean;
  createdAt?: string;
}

export interface UserAddress {
  id: number;
  userId?: number;
  label: string;
  recipientName: string | null;
  phone: string | null;
  addressLine: string;
  landmark: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
  createdAt?: string;
}

export interface OrderRecord {
  id: number;
  orderRef: string;
  customerName: string;
  phone: string;
  email: string | null;
  serviceMode: "store" | "home";
  shippingAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  paymentMethod: string;
  promoCode: string | null;
  subtotal: number;
  homeServiceFee: number;
  discount: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: {
    id: number;
    productId: string;
    productName: string;
    image: string | null;
    quantity: number;
    unitPrice: number;
    homeServiceFee: number;
    serviceMode: "store" | "home";
    bookingDate: string | null;
    bookingTime: string | null;
    stylist: string | null;
  }[];
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Cannot reach backend API (http://localhost:5000). Start the Node.js server inside /backend."
    );
  }

  const data = (await res.json().catch(() => ({}))) as T & {
    success?: boolean;
    message?: string;
  };

  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status}).`);
  }

  return data;
}

export const authApi = {
  sendOtp: (email: string) =>
    apiRequest<{
      success: boolean;
      message: string;
      isNewUser: boolean;
      expiresInSeconds: number;
    }>("/auth/send-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  verifyOtp: (email: string, otp: string) =>
    apiRequest<{
      success: boolean;
      message: string;
      isNewUser: boolean;
      token: string;
      user: AuthUser;
    }>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({ email, otp }),
    }),

  me: (token: string) =>
    apiRequest<{ success: boolean; user: AuthUser }>("/auth/me", {}, token),
};

export const profileApi = {
  get: (token: string) =>
    apiRequest<{ success: boolean; user: AuthUser; addresses: UserAddress[] }>(
      "/profile",
      {},
      token
    ),

  update: (
    token: string,
    payload: {
      fullName?: string;
      phone?: string;
      gender?: string;
      dateOfBirth?: string;
      hairType?: string;
      notes?: string;
    }
  ) =>
    apiRequest<{ success: boolean; message: string; user: AuthUser }>(
      "/profile",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
      token
    ),

  getAddresses: (token: string) =>
    apiRequest<{ success: boolean; addresses: UserAddress[] }>(
      "/profile/addresses",
      {},
      token
    ),

  addAddress: (token: string, payload: Omit<UserAddress, "id" | "userId" | "createdAt">) =>
    apiRequest<{ success: boolean; message: string; address: UserAddress }>(
      "/profile/addresses",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),

  updateAddress: (
    token: string,
    id: number,
    payload: Omit<UserAddress, "id" | "userId" | "createdAt">
  ) =>
    apiRequest<{ success: boolean; message: string; address: UserAddress }>(
      `/profile/addresses/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
      token
    ),

  setDefaultAddress: (token: string, id: number) =>
    apiRequest<{ success: boolean; message: string }>(
      `/profile/addresses/${id}/default`,
      { method: "PATCH" },
      token
    ),

  deleteAddress: (token: string, id: number) =>
    apiRequest<{ success: boolean; message: string }>(
      `/profile/addresses/${id}`,
      { method: "DELETE" },
      token
    ),
};

export const ordersApi = {
  list: (token: string) =>
    apiRequest<{ success: boolean; orders: OrderRecord[] }>("/orders", {}, token),

  create: (
    token: string,
    payload: {
      customerName: string;
      phone: string;
      email?: string;
      shippingAddress?: string;
      latitude?: number | null;
      longitude?: number | null;
      notes?: string;
      paymentMethod: string;
      promoCode?: string | null;
      items: {
        id: string;
        name: string;
        image?: string;
        quantity: number;
        price: number;
        serviceMode: "store" | "home";
        bookingDate?: string;
        bookingTime?: string;
        stylist?: string;
      }[];
    }
  ) =>
    apiRequest<{
      success: boolean;
      message: string;
      order: {
        id: number;
        orderRef: string;
        subtotal: number;
        homeServiceFee: number;
        discount: number;
        totalAmount: number;
        status: string;
      };
    }>(
      "/orders",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token
    ),
};

export const catalogApi = {
  getMegaMenu: () =>
    apiRequest<{
      success: boolean;
      categories: import("@/data/studioData").MegaCategory[];
    }>("/catalog/mega-menu"),

  getProducts: (category = "all") =>
    apiRequest<{
      success: boolean;
      products: import("@/data/studioData").CatalogItem[];
    }>(`/catalog/products${category && category !== "all" ? `?category=${encodeURIComponent(category)}` : ""}`),

  getProductById: (id: string) =>
    apiRequest<{
      success: boolean;
      product: import("@/data/studioData").CatalogItem;
    }>(`/catalog/products/${encodeURIComponent(id)}`),
};

export const notificationsApi = {
  list: (token: string) =>
    apiRequest<{
      success: boolean;
      notifications: import("@/data/studioData").StudioNotification[];
    }>("/notifications", {}, token),

  markAllRead: (token: string) =>
    apiRequest<{ success: boolean }>("/notifications/read-all", { method: "PATCH" }, token),
};

export const cartApi = {
  list: (token: string) =>
    apiRequest<{
      success: boolean;
      items: {
        id: number;
        product_id: string;
        name: string;
        price: number;
        image: string;
        category_label: string;
        quantity: number;
        service_mode: "store" | "home";
        booking_date: string | null;
        booking_time: string | null;
        stylist: string | null;
      }[];
    }>("/cart", {}, token),

  syncItem: (
    token: string,
    payload: {
      productId: string;
      quantity: number;
      serviceMode: "store" | "home";
      bookingDate?: string;
      bookingTime?: string;
      stylist?: string;
    }
  ) =>
    apiRequest<{ success: boolean }>("/cart", {
      method: "POST",
      body: JSON.stringify(payload),
    }, token),

  remove: (token: string, productId: string) =>
    apiRequest<{ success: boolean }>(
      `/cart/${encodeURIComponent(productId)}`,
      { method: "DELETE" },
      token
    ),

  clear: (token: string) =>
    apiRequest<{ success: boolean }>("/cart", { method: "DELETE" }, token),
};

export const wishlistApi = {
  list: (token: string) =>
    apiRequest<{
      success: boolean;
      wishlist: { id: number; productId: string; name: string; price: number; image: string }[];
    }>("/wishlist", {}, token),

  toggle: (token: string, productId: string) =>
    apiRequest<{ success: boolean; wishlisted: boolean }>(
      "/wishlist/toggle",
      { method: "POST", body: JSON.stringify({ productId }) },
      token
    ),
};

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface AdminDashboardData {
  kpis: {
    totalRevenue: number;
    homeServiceRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCategories: number;
    totalSubcategories: number;
    totalCustomers: number;
    pendingCartItems: number;
    pendingWishlistItems: number;
    activeReturns: number;
  };
  charts: {
    fulfillmentDistribution: { label: string; value: number }[];
    revenueByCategory: { label: string; value: number; units: number }[];
    dailyTrend: { label: string; orders: number; revenue: number }[];
  };
  recentOrders: {
    id: number;
    orderRef: string;
    customerName: string;
    totalAmount: number;
    fulfillmentStatus: string;
    returnStatus: string;
    serviceMode: string;
    createdAt: string;
  }[];
}

export interface AdminCategoryRow {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  image: string;
  icon_key: string;
  sort_order: number;
  is_active: number;
  subcategory_count?: number;
}

export interface AdminSubcategoryRow {
  id: number;
  category_id: number;
  category_name?: string;
  group_heading: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  badge: string | null;
  price_label: string;
  featured_product_id: string | null;
  sort_order: number;
  is_active: number;
}

export interface MasterEntry {
  id: number;
  name: string;
  code?: string;
  description?: string;
  symbol?: string;
  color?: string;
  rate_percent?: number;
  is_active: number;
}

export interface AdminMastersBundle {
  brands: MasterEntry[];
  hairTypes: MasterEntry[];
  units: MasterEntry[];
  tags: MasterEntry[];
  taxes: MasterEntry[];
}

export interface AdminOrderRow {
  id: number;
  order_ref: string;
  customer_name: string;
  phone: string;
  email: string | null;
  service_mode: string;
  shipping_address: string | null;
  latitude: number | null;
  longitude: number | null;
  payment_method: string;
  subtotal: number;
  home_service_fee: number;
  discount: number;
  total_amount: number;
  fulfillment_status: string;
  return_status: string;
  tracking_number: string | null;
  return_reason: string | null;
  created_at: string;
  items: {
    id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    service_mode: string;
    booking_date: string | null;
    booking_time: string | null;
  }[];
}

export const adminApi = {
  login: (email: string, password: string) =>
    apiRequest<{ success: boolean; token: string; admin: AdminUser }>(
      "/admin/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    ),

  me: (token: string) =>
    apiRequest<{ success: boolean; admin: AdminUser }>("/admin/auth/me", {}, token),

  dashboard: (token: string) =>
    apiRequest<{ success: boolean } & AdminDashboardData>("/admin/dashboard", {}, token),

  getCategories: (token: string) =>
    apiRequest<{
      success: boolean;
      categories: AdminCategoryRow[];
      subcategories: AdminSubcategoryRow[];
    }>("/admin/categories", {}, token),

  createCategory: (token: string, payload: Record<string, unknown>) =>
    apiRequest<{ success: boolean; id: number; message: string }>(
      "/admin/categories",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  deleteCategory: (token: string, id: number) =>
    apiRequest<{ success: boolean }>(`/admin/categories/${id}`, { method: "DELETE" }, token),

  createSubcategory: (token: string, payload: Record<string, unknown>) =>
    apiRequest<{ success: boolean; id: number; message: string }>(
      "/admin/categories/subcategories",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  deleteSubcategory: (token: string, id: number) =>
    apiRequest<{ success: boolean }>(
      `/admin/categories/subcategories/${id}`,
      { method: "DELETE" },
      token
    ),

  getMasters: (token: string) =>
    apiRequest<{ success: boolean } & AdminMastersBundle>("/admin/masters", {}, token),

  createMaster: (
    token: string,
    type: "brands" | "hair-types" | "units" | "tags" | "taxes",
    payload: { name: string; extraValue: string | number }
  ) =>
    apiRequest<{ success: boolean; id: number; message: string }>(
      `/admin/masters/${type}`,
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  deleteMaster: (
    token: string,
    type: "brands" | "hair-types" | "units" | "tags" | "taxes",
    id: number
  ) =>
    apiRequest<{ success: boolean }>(`/admin/masters/${type}/${id}`, { method: "DELETE" }, token),

  getProducts: (token: string) =>
    apiRequest<{ success: boolean; products: Record<string, unknown>[] }>(
      "/admin/products",
      {},
      token
    ),

  createProduct: (token: string, payload: Record<string, unknown>) =>
    apiRequest<{ success: boolean; id: string; message: string }>(
      "/admin/products",
      { method: "POST", body: JSON.stringify(payload) },
      token
    ),

  deleteProduct: (token: string, id: string) =>
    apiRequest<{ success: boolean }>(`/admin/products/${id}`, { method: "DELETE" }, token),

  getOrders: (token: string, status = "all") =>
    apiRequest<{ success: boolean; orders: AdminOrderRow[] }>(
      `/admin/orders${status !== "all" ? `?status=${encodeURIComponent(status)}` : ""}`,
      {},
      token
    ),

  updateOrder: (
    token: string,
    id: number,
    payload: {
      fulfillmentStatus?: string;
      returnStatus?: string;
      trackingNumber?: string;
      returnReason?: string;
    }
  ) =>
    apiRequest<{ success: boolean; message: string }>(
      `/admin/orders/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token
    ),

  getPendingCarts: (token: string) =>
    apiRequest<{ success: boolean; carts: Record<string, unknown>[] }>(
      "/admin/orders/pending/carts",
      {},
      token
    ),

  getPendingWishlists: (token: string) =>
    apiRequest<{ success: boolean; wishlists: Record<string, unknown>[] }>(
      "/admin/orders/pending/wishlists",
      {},
      token
    ),
};
