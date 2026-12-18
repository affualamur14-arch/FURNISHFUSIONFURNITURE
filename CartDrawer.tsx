import React from 'react';
import {Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR} from '../lib/currency';
import {FurnitureArtwork} from './FurnitureArtwork';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartItemQuantity,
    removeCartItem,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(0, cart.freeDeliveryThresholdInr - cart.subtotalInr);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF8F5] h-full flex flex-col border-l border-[#E6DFD5] shadow-2xl">
        <div className="px-6 py-4 bg-white border-b border-[#E6DFD5] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#8B5E3C]" />
            <h2 className="font-display text-lg font-semibold text-[#1C1B19]">
              Shopping Cart ({cart.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping cart"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#5C5650] hover:bg-[#F2EDE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {cart.items.length > 0 && (
          <div className="px-6 py-2.5 bg-[#F3EFE9] border-b border-[#E6DFD5] text-xs text-[#5C5650]">
            {remainingForFreeShipping === 0
              ? 'Complimentary white-glove delivery unlocked on your order.'
              : `Add ${formatINR(remainingForFreeShipping)} more for complimentary white-glove delivery.`}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EFE9DF] flex items-center justify-center text-[#8B5E3C]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-lg font-medium text-[#1C1B19]">Your cart is empty</p>
                <p className="text-sm text-[#6B645C] max-w-xs">
                  Explore handcrafted sofas, dining tables, and storage pieces tailored for modern
                  living.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            cart.items.map((item) => {
              const imgUrl = item.product.colourImages[item.selectedColor] || item.product.imageUrl;
              return (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  className="flex gap-4 bg-white p-3.5 rounded-xl border border-[#E6DFD5]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate(`/product/${item.productId}`);
                    }}
                    className="w-24 h-20 rounded-lg overflow-hidden shrink-0 cursor-pointer"
                  >
                    <FurnitureArtwork
                      imageUrl={imgUrl}
                      svgVariant={item.product.svgVariant}
                      alt={item.product.name}
                      className="w-full h-full"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCartOpen(false);
                            navigate(`/product/${item.productId}`);
                          }}
                          className="text-sm font-semibold text-[#1C1B19] hover:text-[#8B5E3C] text-left truncate cursor-pointer"
                        >
                          {item.product.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCartItem(item.productId, item.selectedColor)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-[#8E867D] hover:text-[#8B3A3A] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#6B645C] mt-0.5">Colour: {item.selectedColor}</p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#DDD4C7] rounded-lg bg-[#FAF8F5]">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItemQuantity(
                              item.productId,
                              item.selectedColor,
                              item.quantity - 1,
                            )
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFE9DF] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartItemQuantity(
                              item.productId,
                              item.selectedColor,
                              item.quantity + 1,
                            )
                          }
                          disabled={item.quantity >= item.product.stock}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFE9DF] rounded-r-lg disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold font-mono tabular-nums text-[#1C1B19]">
                        {formatINR(item.lineTotalInr)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#E6DFD5] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C5650]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(cart.subtotalInr)}</span>
              </div>
              <div className="flex justify-between text-[#5C5650]">
                <span>Applicable GST (18%)</span>
                <span className="font-mono tabular-nums">{formatINR(cart.taxesInr)}</span>
              </div>
              <div className="flex justify-between text-[#5C5650]">
                <span>Standard Delivery</span>
                <span className="font-mono tabular-nums">
                  {cart.deliveryChargeInr === 0 ? 'Complimentary' : formatINR(cart.deliveryChargeInr)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1B19] pt-2 border-t border-[#F0EAE1]">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatINR(cart.totalAmountInr)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/cart');
                }}
                className="py-2.5 px-4 border border-[#1C1B19] text-[#1C1B19] text-sm font-medium rounded-lg hover:bg-[#F3EFE9] transition-colors cursor-pointer whitespace-nowrap"
              >
                View Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/checkout');
                }}
                className="py-2.5 px-4 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors cursor-pointer whitespace-nowrap"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
