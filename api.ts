import {
  CartSummary,
  DeliveryAddress,
  DeliveryEstimate,
  DeliveryMethod,
  EmailDispatchStatus,
  Order,
  PaymentMethod,
  Product,
  SnsNotificationEvent,
  UserPublic,
} from '../shared/types';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('X-Requested-With', 'FurnishFusion');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = (await res.json().catch(() => ({}))) as T & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export interface ProductQuery {
  q?: string;
  category?: string;
  showcase?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  inStock?: boolean;
  discounted?: boolean;
  sort?: string;
}

export interface ReviewSummaryResponse {
  review: {
    product: Product;
    selectedColor: string;
    colorAvailable: boolean;
    quantity: number;
    originalUnitPriceInr: number;
    unitPriceInr: number;
    originalSubtotalInr: number;
    discountInr: number;
    subtotalInr: number;
    taxesInr: number;
    deliveryChargesInr: number;
    finalAmountInr: number;
    estimate: DeliveryEstimate;
  };
}

export const api = {
  getProducts(query: ProductQuery = {}) {
    const params = new URLSearchParams();
    if (query.q) params.set('q', query.q);
    if (query.category && query.category !== 'All') params.set('category', query.category);
    if (query.showcase && query.showcase !== 'All') params.set('showcase', query.showcase);
    if (query.minPrice) params.set('minPrice', query.minPrice);
    if (query.maxPrice) params.set('maxPrice', query.maxPrice);
    if (query.minRating) params.set('minRating', query.minRating);
    if (query.inStock) params.set('inStock', 'true');
    if (query.discounted) params.set('discounted', 'true');
    if (query.sort) params.set('sort', query.sort);
    const qs = params.toString();
    return request<{products: Product[]; total: number}>(`/api/products${qs ? `?${qs}` : ''}`);
  },

  getProduct(productId: string) {
    return request<{product: Product; related: Product[]}>(
      `/api/products/${encodeURIComponent(productId)}`,
    );
  },

  estimateDelivery(pincode: string, method: DeliveryMethod, subtotalInr: number) {
    const params = new URLSearchParams({
      pincode,
      method,
      subtotal: String(subtotalInr),
    });
    return request<{estimate: DeliveryEstimate}>(`/api/delivery/estimate?${params.toString()}`);
  },

  getReviewSummary(payload: {
    productId: string;
    selectedColor: string;
    quantity: number;
    deliveryMethod: DeliveryMethod;
    pincode: string;
  }) {
    return request<ReviewSummaryResponse>('/api/review-summary', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  addReview(productId: string, rating: number, comment: string) {
    return request<{product: Product}>(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify({rating, comment}),
    });
  },

  getMe() {
    return request<{user: UserPublic | null; token?: string}>('/api/auth/me');
  },

  register(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }) {
    return request<{user: UserPublic; token: string; message: string}>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: {email: string; password: string}) {
    return request<{user: UserPublic; token: string; message: string}>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  resetPassword(payload: {email: string; phone: string; newPassword: string}) {
    return request<{message: string}>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout() {
    return request<{message: string}>('/api/auth/logout', {
      method: 'POST',
    });
  },

  updateProfile(payload: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
  }) {
    return request<{user: UserPublic; message: string}>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  getCart(method: DeliveryMethod = 'standard', pincode = '516001') {
    const params = new URLSearchParams({method, pincode});
    return request<{cart: CartSummary}>(`/api/cart?${params.toString()}`);
  },

  previewGuestCart(
    items: {productId: string; quantity: number; selectedColor: string}[],
    deliveryMethod: DeliveryMethod = 'standard',
    pincode = '516001',
  ) {
    return request<{cart: CartSummary}>('/api/cart/preview', {
      method: 'POST',
      body: JSON.stringify({items, deliveryMethod, pincode}),
    });
  },

  addToCart(productId: string, quantity: number, selectedColor: string) {
    return request<{cart: CartSummary}>('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({productId, quantity, selectedColor}),
    });
  },

  setCart(items: {productId: string; quantity: number; selectedColor: string}[]) {
    return request<{cart: CartSummary}>('/api/cart', {
      method: 'PUT',
      body: JSON.stringify({items}),
    });
  },

  mergeGuestCart(items: {productId: string; quantity: number; selectedColor: string}[]) {
    return request<{cart: CartSummary}>('/api/cart/merge', {
      method: 'POST',
      body: JSON.stringify({items}),
    });
  },

  checkout(payload: {
    deliveryAddress: DeliveryAddress;
    deliveryMethod: DeliveryMethod;
    buyNowItem?: {
      productId: string;
      quantity: number;
      selectedColor: string;
    };
    paymentMethod: PaymentMethod;
    paymentDetails?: {
      cardNumber?: string;
      expiry?: string;
      cvv?: string;
      upiId?: string;
    };
  }) {
    return request<{
      order: Order;
      emailDispatch?: EmailDispatchStatus;
      snsEvent?: SnsNotificationEvent;
      message: string;
    }>('/api/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getOrders() {
    return request<{orders: Order[]}>('/api/orders');
  },

  getOrder(orderId: string) {
    return request<{order: Order}>(`/api/orders/${encodeURIComponent(orderId)}`);
  },

  advanceDeliveryStage(
    orderId: string,
    stage?: 'Processing' | 'Shipped' | 'Out for Delivery',
  ) {
    return request<{
      order: Order;
      snsEvent?: SnsNotificationEvent;
      previewOtp?: string;
      message: string;
    }>(`/api/orders/${encodeURIComponent(orderId)}/advance-delivery`, {
      method: 'POST',
      body: JSON.stringify(stage ? {stage} : {}),
    });
  },

  resendDeliveryOtp(orderId: string) {
    return request<{
      order: Order;
      snsEvent?: SnsNotificationEvent;
      previewOtp?: string;
      message: string;
    }>(`/api/orders/${encodeURIComponent(orderId)}/resend-otp`, {
      method: 'POST',
    });
  },

  verifyDeliveryOtp(orderId: string, otp: string) {
    return request<{
      order: Order;
      snsEvent?: SnsNotificationEvent;
      message: string;
    }>(`/api/orders/${encodeURIComponent(orderId)}/verify-delivery-otp`, {
      method: 'POST',
      body: JSON.stringify({otp}),
    });
  },

  cancelOrder(orderId: string) {
    return request<{order: Order; message: string}>(
      `/api/orders/${encodeURIComponent(orderId)}/cancel`,
      {method: 'POST'},
    );
  },

  submitContact(payload: {name: string; email: string; subject: string; message: string}) {
    return request<{submissionId: string; message: string}>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  subscribeNewsletter(email: string) {
    return request<{message: string}>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({email}),
    });
  },
};
