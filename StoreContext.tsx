import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {api, setAuthToken} from '../lib/api';
import {BuyNowSelection, CartSummary, Order, Product, UserPublic} from '../shared/types';

export interface GuestCartItem {
  productId: string;
  quantity: number;
  selectedColor: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface StoreContextValue {
  route: string;
  navigate: (to: string) => void;
  user: UserPublic | null;
  authLoading: boolean;
  cart: CartSummary;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  buyNowSelection: BuyNowSelection | null;
  setBuyNowSelection: (sel: BuyNowSelection | null) => void;
  deliveryPincode: string;
  setDeliveryPincode: (pin: string) => void;
  lastConfirmedOrder: Order | null;
  setLastConfirmedOrder: (order: Order | null) => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  addItemToCart: (product: Product, quantity?: number, color?: string) => Promise<boolean>;
  updateCartItemQuantity: (productId: string, selectedColor: string, quantity: number) => Promise<void>;
  removeCartItem: (productId: string, selectedColor: string) => Promise<void>;
  clearCartAfterOrder: (wasBuyNow?: boolean) => void;
  loginSuccess: (user: UserPublic, token: string) => Promise<void>;
  updateUserState: (user: UserPublic) => void;
  logout: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const EMPTY_CART: CartSummary = {
  items: [],
  itemCount: 0,
  originalSubtotalInr: 0,
  discountInr: 0,
  subtotalInr: 0,
  taxesInr: 0,
  deliveryChargeInr: 0,
  freeDeliveryThresholdInr: 25000,
  totalAmountInr: 0,
};

const GUEST_CART_KEY = 'furnishfusion_guest_cart_v1';
const BUY_NOW_KEY = 'furnishfusion_buy_now_v1';
const PINCODE_KEY = 'furnishfusion_pincode_v1';

function readGuestCart(): GuestCartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: GuestCartItem[]): void {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function readBuyNow(): BuyNowSelection | null {
  try {
    const raw = sessionStorage.getItem(BUY_NOW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BuyNowSelection;
    return parsed && parsed.productId ? parsed : null;
  } catch {
    return null;
  }
}

function writeBuyNow(sel: BuyNowSelection | null): void {
  try {
    if (!sel) {
      sessionStorage.removeItem(BUY_NOW_KEY);
    } else {
      sessionStorage.setItem(BUY_NOW_KEY, JSON.stringify(sel));
    }
  } catch {
    // Ignore storage errors
  }
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [route, setRoute] = useState<string>(
    () => window.location.pathname + window.location.search,
  );
  const [user, setUser] = useState<UserPublic | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [buyNowSelection, setBuyNowState] = useState<BuyNowSelection | null>(() => readBuyNow());
  const [deliveryPincode, setDeliveryPincodeState] = useState<string>(() => {
    try {
      return localStorage.getItem(PINCODE_KEY) || '516001';
    } catch {
      return '516001';
    }
  });
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setBuyNowSelection = useCallback((sel: BuyNowSelection | null) => {
    setBuyNowState(sel);
    writeBuyNow(sel);
  }, []);

  const setDeliveryPincode = useCallback((pin: string) => {
    setDeliveryPincodeState(pin);
    try {
      localStorage.setItem(PINCODE_KEY, pin);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), {id, type, text}]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    window.history.pushState({}, '', normalized);
    setRoute(normalized);
    setSearchOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      if (user) {
        const res = await api.getCart('standard', deliveryPincode);
        setCart(res.cart);
      } else {
        const guestItems = readGuestCart();
        if (guestItems.length === 0) {
          setCart(EMPTY_CART);
        } else {
          const res = await api.previewGuestCart(guestItems, 'standard', deliveryPincode);
          setCart(res.cart);
        }
      }
    } catch {
      // Keep current cart state on transient failure
    }
  }, [deliveryPincode, user]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getMe();
        if (!active) return;
        if (res.user) {
          setUser(res.user);
          if (res.token) setAuthToken(res.token);
          if (res.user.postalCode && /^[1-8]\d{5}$/.test(res.user.postalCode)) {
            setDeliveryPincode(res.user.postalCode);
          }
          const guest = readGuestCart();
          if (guest.length > 0) {
            const merged = await api.mergeGuestCart(guest);
            writeGuestCart([]);
            if (active) setCart(merged.cart);
          } else {
            const cartRes = await api.getCart('standard', res.user.postalCode || '516001');
            if (active) setCart(cartRes.cart);
          }
        } else {
          const guest = readGuestCart();
          if (guest.length > 0) {
            const preview = await api.previewGuestCart(guest, 'standard', deliveryPincode);
            if (active) setCart(preview.cart);
          }
        }
      } catch {
        // Unauthenticated fallback
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loginSuccess = useCallback(
    async (loggedInUser: UserPublic, token: string) => {
      setAuthToken(token);
      setUser(loggedInUser);
      if (loggedInUser.postalCode && /^[1-8]\d{5}$/.test(loggedInUser.postalCode)) {
        setDeliveryPincode(loggedInUser.postalCode);
      }
      const guest = readGuestCart();
      if (guest.length > 0) {
        const merged = await api.mergeGuestCart(guest);
        writeGuestCart([]);
        setCart(merged.cart);
      } else {
        const cartRes = await api.getCart('standard', loggedInUser.postalCode || deliveryPincode);
        setCart(cartRes.cart);
      }
    },
    [deliveryPincode, setDeliveryPincode],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Clear local state regardless
    }
    setAuthToken(null);
    setUser(null);
    setCart(EMPTY_CART);
    pushToast('info', 'You have been signed out.');
    navigate('/');
  }, [navigate, pushToast]);

  const addItemToCart = useCallback(
    async (product: Product, quantity = 1, color?: string): Promise<boolean> => {
      if (product.stock <= 0) {
        pushToast('error', `${product.name} is currently out of stock.`);
        return false;
      }
      const defaultAvail =
        product.colors.find((c) => c.available)?.name || product.colors[0]?.name || 'Standard';
      const chosenColor = color || defaultAvail;
      const colorOption = product.colors.find(
        (c) => c.name.toLowerCase() === chosenColor.toLowerCase(),
      );
      if (colorOption && !colorOption.available) {
        pushToast('error', `${chosenColor} finish is currently unavailable for ${product.name}.`);
        return false;
      }

      try {
        if (user) {
          const res = await api.addToCart(product.productId, quantity, chosenColor);
          setCart(res.cart);
        } else {
          const guest = readGuestCart();
          const existing = guest.find(
            (g) => g.productId === product.productId && g.selectedColor === chosenColor,
          );
          const nextQty = (existing ? existing.quantity : 0) + quantity;
          if (nextQty > product.stock) {
            pushToast('error', `Only ${product.stock} available for ${product.name}.`);
            return false;
          }
          if (existing) {
            existing.quantity = nextQty;
          } else {
            guest.push({productId: product.productId, quantity, selectedColor: chosenColor});
          }
          writeGuestCart(guest);
          const preview = await api.previewGuestCart(guest, 'standard', deliveryPincode);
          setCart(preview.cart);
        }
        pushToast('success', `Added ${product.name} (${chosenColor}) to your cart.`);
        return true;
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'Unable to add item to cart.');
        return false;
      }
    },
    [deliveryPincode, pushToast, user],
  );

  const updateCartItemQuantity = useCallback(
    async (productId: string, selectedColor: string, quantity: number) => {
      const nextList = cart.items
        .map((item) => {
          if (item.productId === productId && item.selectedColor === selectedColor) {
            return {productId, selectedColor, quantity};
          }
          return {
            productId: item.productId,
            selectedColor: item.selectedColor,
            quantity: item.quantity,
          };
        })
        .filter((item) => item.quantity > 0);

      try {
        if (user) {
          const res = await api.setCart(nextList);
          setCart(res.cart);
        } else {
          writeGuestCart(nextList);
          const res = await api.previewGuestCart(nextList, 'standard', deliveryPincode);
          setCart(res.cart);
        }
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'Unable to update cart.');
      }
    },
    [cart.items, deliveryPincode, pushToast, user],
  );

  const removeCartItem = useCallback(
    async (productId: string, selectedColor: string) => {
      const nextList = cart.items
        .filter((item) => !(item.productId === productId && item.selectedColor === selectedColor))
        .map((item) => ({
          productId: item.productId,
          selectedColor: item.selectedColor,
          quantity: item.quantity,
        }));

      try {
        if (user) {
          const res = await api.setCart(nextList);
          setCart(res.cart);
        } else {
          writeGuestCart(nextList);
          const res = await api.previewGuestCart(nextList, 'standard', deliveryPincode);
          setCart(res.cart);
        }
        pushToast('info', 'Item removed from cart.');
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'Unable to remove item.');
      }
    },
    [cart.items, deliveryPincode, pushToast, user],
  );

  const clearCartAfterOrder = useCallback(
    (wasBuyNow = false) => {
      if (wasBuyNow) {
        setBuyNowSelection(null);
      } else {
        writeGuestCart([]);
        setCart(EMPTY_CART);
      }
    },
    [setBuyNowSelection],
  );

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        user,
        authLoading,
        cart,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        buyNowSelection,
        setBuyNowSelection,
        deliveryPincode,
        setDeliveryPincode,
        lastConfirmedOrder,
        setLastConfirmedOrder,
        toasts,
        pushToast,
        dismissToast,
        addItemToCart,
        updateCartItemQuantity,
        removeCartItem,
        clearCartAfterOrder,
        loginSuccess,
        updateUserState: setUser,
        logout,
        refreshCart,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
