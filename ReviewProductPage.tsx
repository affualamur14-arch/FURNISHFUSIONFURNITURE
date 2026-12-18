import React, {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Edit3,
  MapPin,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api, ReviewSummaryResponse} from '../lib/api';
import {formatINR} from '../lib/currency';
import {DeliveryMethod} from '../shared/types';
import {FurnitureArtwork} from '../components/FurnitureArtwork';

export function ReviewProductPage() {
  const {
    buyNowSelection,
    setBuyNowSelection,
    deliveryPincode,
    setDeliveryPincode,
    navigate,
    pushToast,
  } = useStore();

  const [reviewData, setReviewData] = useState<ReviewSummaryResponse['review'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pincode, setPincode] = useState(
    buyNowSelection?.pincode || deliveryPincode || '516001',
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    buyNowSelection?.deliveryMethod || 'standard',
  );

  useEffect(() => {
    if (!buyNowSelection) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    api
      .getReviewSummary({
        productId: buyNowSelection.productId,
        selectedColor: buyNowSelection.selectedColor,
        quantity: buyNowSelection.quantity,
        deliveryMethod,
        pincode,
      })
      .then((res) => {
        if (!active) return;
        setReviewData(res.review);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load product review.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [buyNowSelection, deliveryMethod, pincode]);

  if (!buyNowSelection) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <ShoppingBag className="w-10 h-10 text-[#8B5E3C] mx-auto" />
        <h1 className="font-display text-2xl font-medium text-[#1C1B19]">
          No Product Selected for Review
        </h1>
        <p className="text-sm text-[#6B645C]">
          Select a furniture piece and click Buy Now to review specifications, colour, and delivery
          dates before checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Browse Furniture
        </button>
      </div>
    );
  }

  if (loading && !reviewData) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-14 space-y-6">
        <div className="h-10 w-64 bg-[#EFE9DF] rounded animate-pulse" />
        <div className="h-96 bg-[#EFE9DF] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !reviewData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-medium text-[#1C1B19]">Unable to Review Item</h1>
        <p className="text-sm text-[#8B3A3A]">{error || 'Product details unavailable.'}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const {product, selectedColor, colorAvailable, quantity, estimate} = reviewData;
  const colorOption = product.colors.find((c) => c.name === selectedColor);
  const imageUrl = colorOption?.imageUrl || product.colourImages[selectedColor] || product.imageUrl;

  const handleEditProduct = () => {
    navigate(
      `/product/${product.productId}?color=${encodeURIComponent(selectedColor)}&qty=${quantity}`,
    );
  };

  const handleContinueShopping = () => {
    navigate('/shop');
  };

  const handleProceedToCheckout = () => {
    if (!colorAvailable) {
      pushToast(
        'error',
        `Selected colour "${selectedColor}" is unavailable. Please edit your product selection.`,
      );
      return;
    }
    if (!estimate.serviceable) {
      pushToast('error', estimate.message || 'Please enter a serviceable 6-digit Indian PIN code.');
      return;
    }
    setDeliveryPincode(estimate.pincode);
    setBuyNowSelection({
      productId: product.productId,
      selectedColor,
      quantity,
      deliveryMethod: estimate.selectedMethod,
      pincode: estimate.pincode,
    });
    navigate('/checkout?mode=buy-now');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DFD5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#8B5E3C]">
            Pre-Checkout Verification
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1B19] mt-1">
            Review Your Product
          </h1>
        </div>
        <button
          type="button"
          onClick={handleEditProduct}
          className="inline-flex items-center gap-1.5 text-sm text-[#5C5650] hover:text-[#1C1B19] cursor-pointer self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Product Details</span>
        </button>
      </div>

      {!colorAvailable && (
        <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F2CACA] text-sm text-[#8B3A3A]">
          The selected colour <strong>{selectedColor}</strong> is currently out of stock. Click{' '}
          <strong>Edit Product</strong> to choose an available finish.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Product Information & Delivery Information */}
        <div className="lg:col-span-7 space-y-6">
          {/* PRODUCT INFORMATION */}
          <section className="bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-xl font-medium text-[#1C1B19]">
              Product Information
            </h2>

            <div className="flex flex-col sm:flex-row gap-6">
              <div className="w-full sm:w-56 aspect-[4/3] rounded-xl overflow-hidden border border-[#E6DFD5] shrink-0">
                <FurnitureArtwork
                  imageUrl={imageUrl}
                  svgVariant={product.svgVariant}
                  alt={`${product.name} in ${selectedColor}`}
                  className="w-full h-full"
                  selectedColorHex={colorOption?.hex}
                  selectedColorName={selectedColor}
                />
              </div>

              <div className="flex-1 space-y-3">
                <div className="text-xs text-[#6B645C] flex flex-wrap items-center gap-2">
                  <span>{product.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{product.productId}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#2B5B35]">
                    {product.stock >= quantity ? `In Stock (${product.stock} available)` : 'Limited Stock'}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-medium text-[#1C1B19]">
                  {product.name}
                </h3>

                <dl className="grid grid-cols-2 gap-3 pt-2 text-sm">
                  <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EFE9DF]">
                    <dt className="text-xs text-[#6B645C]">Selected Colour</dt>
                    <dd className="mt-1 flex items-center gap-2 font-medium text-[#1C1B19]">
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                        style={{backgroundColor: colorOption?.hex || '#D8CEBE'}}
                      />
                      <span>{selectedColor}</span>
                    </dd>
                  </div>

                  <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EFE9DF]">
                    <dt className="text-xs text-[#6B645C]">Selected Quantity</dt>
                    <dd className="mt-1 font-mono tabular-nums font-semibold text-[#1C1B19]">
                      {quantity} {quantity === 1 ? 'Unit' : 'Units'}
                    </dd>
                  </div>

                  <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EFE9DF]">
                    <dt className="text-xs text-[#6B645C]">Price per Item</dt>
                    <dd className="mt-1 font-mono tabular-nums font-semibold text-[#1C1B19]">
                      {formatINR(reviewData.unitPriceInr)}
                    </dd>
                  </div>

                  <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EFE9DF]">
                    <dt className="text-xs text-[#6B645C]">Availability</dt>
                    <dd className="mt-1 font-medium text-[#1C1B19]">
                      {product.stock >= quantity && colorAvailable
                        ? 'Ready to Dispatch'
                        : 'Check Selection'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>

          {/* DELIVERY INFORMATION */}
          <section className="bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-medium text-[#1C1B19]">
                Delivery Information
              </h2>
              <span className="text-xs text-[#6B645C]">IST (Asia/Kolkata)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#4A4540]">
                  Delivery PIN Code
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#8B5E3C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPincode(clean);
                      if (clean.length === 6) setDeliveryPincode(clean);
                    }}
                    placeholder="e.g. 516001"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#4A4540]">Delivery Method</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!estimate.serviceable}
                    onClick={() => setDeliveryMethod('standard')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                      estimate.selectedMethod === 'standard'
                        ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                        : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#5C5650]'
                    }`}
                  >
                    Standard (5–7d)
                  </button>
                  <button
                    type="button"
                    disabled={!estimate.serviceable || !estimate.expressAvailable}
                    onClick={() => setDeliveryMethod('express')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                      estimate.selectedMethod === 'express'
                        ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                        : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#5C5650]'
                    }`}
                  >
                    Express (2–3d)
                  </button>
                </div>
              </div>
            </div>

            {estimate.serviceable ? (
              <div className="p-4 rounded-xl bg-[#F3EFE9] border border-[#E2D9CC] space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1B19]">
                  <Calendar className="w-4 h-4 text-[#8B5E3C]" />
                  <span>Expected Delivery: {estimate.formattedRange}</span>
                </div>
                <p className="text-xs text-[#5C5650] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#8B5E3C]" />
                  <span>
                    {estimate.message} (Excludes Sundays & public holidays)
                  </span>
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F2CACA] text-xs text-[#8B3A3A]">
                {estimate.message}
              </div>
            )}
          </section>
        </div>

        {/* Right: Price Details & Three Functional Buttons */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-7 space-y-6 sticky top-24">
          <h2 className="font-display text-xl font-medium text-[#1C1B19]">Price Details</h2>

          <dl className="space-y-3 text-sm">
            {reviewData.discountInr > 0 && (
              <>
                <div className="flex justify-between text-[#5C5650]">
                  <dt>Original Price ({quantity} {quantity === 1 ? 'item' : 'items'})</dt>
                  <dd className="font-mono tabular-nums">
                    {formatINR(reviewData.originalSubtotalInr)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#2B5B35]">
                  <dt>Discount ({product.discountPercent}% off)</dt>
                  <dd className="font-mono tabular-nums">− {formatINR(reviewData.discountInr)}</dd>
                </div>
              </>
            )}

            <div className="flex justify-between text-[#1C1B19] font-medium">
              <dt>Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatINR(reviewData.subtotalInr)}</dd>
            </div>

            <div className="flex justify-between text-[#5C5650]">
              <dt>
                Delivery Charges ({estimate.selectedMethod === 'express' ? 'Express' : 'Standard'})
              </dt>
              <dd className="font-mono tabular-nums">
                {reviewData.deliveryChargesInr === 0
                  ? 'Complimentary'
                  : formatINR(reviewData.deliveryChargesInr)}
              </dd>
            </div>

            <div className="flex justify-between text-[#5C5650]">
              <dt>Applicable Taxes (18% GST)</dt>
              <dd className="font-mono tabular-nums">{formatINR(reviewData.taxesInr)}</dd>
            </div>

            <div className="flex justify-between text-lg font-semibold text-[#1C1B19] pt-3 border-t border-[#F0EAE1]">
              <dt>Final Estimated Amount</dt>
              <dd className="font-mono tabular-nums">{formatINR(reviewData.finalAmountInr)}</dd>
            </div>
          </dl>

          {/* Three Functional Buttons */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={!colorAvailable || !estimate.serviceable || product.stock < quantity}
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 px-5 bg-[#1C1B19] text-white text-sm font-semibold rounded-lg hover:bg-[#33302D] transition-colors disabled:opacity-40 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleEditProduct}
                className="py-2.5 px-4 border border-[#1C1B19] text-[#1C1B19] text-xs font-medium rounded-lg hover:bg-[#F3EFE9] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Product</span>
              </button>

              <button
                type="button"
                onClick={handleContinueShopping}
                className="py-2.5 px-4 border border-[#DDD4C7] text-[#5C5650] text-xs font-medium rounded-lg hover:bg-[#FAF8F5] hover:text-[#1C1B19] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
