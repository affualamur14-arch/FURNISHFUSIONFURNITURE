import React from 'react';
import {ArrowRight, Minus, Plus, ShoppingBag, Trash2} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatINR} from '../lib/currency';
import {FurnitureArtwork} from '../components/FurnitureArtwork';

export function CartPage() {
  const {cart, updateCartItemQuantity, removeCartItem, navigate} = useStore();
  const remainingForFreeShipping = Math.max(0, cart.freeDeliveryThresholdInr - cart.subtotalInr);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DFD5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#1C1B19]">Shopping Cart</h1>
          <p className="text-sm text-[#6B645C] mt-1">
            Review selected furniture, finishes, quantities, or proceed to delivery checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="text-sm font-medium text-[#8B5E3C] hover:text-[#1C1B19] cursor-pointer self-start sm:self-auto"
        >
          Continue Shopping →
        </button>
      </div>

      {cart.items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6DFD5] p-14 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#F3EFE9] mx-auto flex items-center justify-center text-[#8B5E3C]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-medium text-[#1C1B19]">
              Your shopping cart is empty
            </h2>
            <p className="text-sm text-[#6B645C] max-w-md mx-auto">
              Browse our curated catalog of sofas, solid wood dining tables, beds, and storage
              pieces.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-6 py-3 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cart.items.map((item) => {
              const colorObj = item.product.colors.find((c) => c.name === item.selectedColor);
              const imgUrl =
                colorObj?.imageUrl ||
                item.product.colourImages[item.selectedColor] ||
                item.product.imageUrl;

              return (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  className="bg-white rounded-xl border border-[#E6DFD5] p-4 sm:p-5 flex flex-col sm:flex-row gap-5"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${item.productId}`)}
                    className="w-full sm:w-36 aspect-[4/3] rounded-lg overflow-hidden shrink-0 cursor-pointer"
                  >
                    <FurnitureArtwork
                      imageUrl={imgUrl}
                      svgVariant={item.product.svgVariant}
                      alt={item.product.name}
                      className="w-full h-full"
                      selectedColorHex={colorObj?.hex}
                    />
                  </button>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-[#6B645C]">
                          {item.product.category} · {item.product.productId}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate(`/product/${item.productId}`)}
                          className="font-display text-lg font-medium text-[#1C1B19] hover:text-[#8B5E3C] text-left cursor-pointer"
                        >
                          {item.product.name}
                        </button>
                        <div className="flex items-center gap-2 text-xs text-[#5C5650]">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15 inline-block"
                            style={{backgroundColor: colorObj?.hex || '#D8CEBE'}}
                          />
                          <span>Colour: {item.selectedColor}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCartItem(item.productId, item.selectedColor)}
                        aria-label={`Remove ${item.product.name}`}
                        className="p-2 text-[#8E867D] hover:text-[#8B3A3A] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#F0EAE1]">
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
                          className="w-8 h-8 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFE9DF] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-mono tabular-nums">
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
                          className="w-8 h-8 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFE9DF] rounded-r-lg disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-semibold font-mono tabular-nums text-[#1C1B19]">
                          {formatINR(item.lineTotalInr)}
                        </div>
                        <div className="text-xs font-mono tabular-nums text-[#8E867D]">
                          {formatINR(item.discountedUnitPriceInr)} each
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-[#E6DFD5] p-6 space-y-5 sticky top-24">
            <h2 className="font-display text-xl font-medium text-[#1C1B19]">Order Summary</h2>

            <div className="p-3 bg-[#F3EFE9] rounded-lg text-xs text-[#5C5650]">
              {remainingForFreeShipping === 0
                ? 'Complimentary standard white-glove delivery applied to your order.'
                : `Add ${formatINR(remainingForFreeShipping)} more to unlock complimentary standard delivery.`}
            </div>

            <dl className="space-y-2.5 text-sm">
              {cart.discountInr > 0 && (
                <>
                  <div className="flex justify-between text-[#5C5650]">
                    <dt>Original Price ({cart.itemCount} items)</dt>
                    <dd className="font-mono tabular-nums">
                      {formatINR(cart.originalSubtotalInr)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#2B5B35]">
                    <dt>Total Discount</dt>
                    <dd className="font-mono tabular-nums">− {formatINR(cart.discountInr)}</dd>
                  </div>
                </>
              )}
              <div className="flex justify-between text-[#1C1B19] font-medium">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatINR(cart.subtotalInr)}</dd>
              </div>
              <div className="flex justify-between text-[#5C5650]">
                <dt>Applicable Taxes (18% GST)</dt>
                <dd className="font-mono tabular-nums">{formatINR(cart.taxesInr)}</dd>
              </div>
              <div className="flex justify-between text-[#5C5650]">
                <dt>Standard Delivery</dt>
                <dd className="font-mono tabular-nums">
                  {cart.deliveryChargeInr === 0
                    ? 'Complimentary'
                    : formatINR(cart.deliveryChargeInr)}
                </dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1C1B19] pt-3 border-t border-[#F0EAE1]">
                <dt>Estimated Total</dt>
                <dd className="font-mono tabular-nums">{formatINR(cart.totalAmountInr)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 px-5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
