import React, {useEffect, useState} from 'react';
import {ArrowLeft, Calendar, Check, MapPin, Minus, Plus, Shield, Star, Truck} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';
import {formatINR} from '../lib/currency';
import {DeliveryEstimate, DeliveryMethod, Product} from '../shared/types';
import {FurnitureArtwork} from '../components/FurnitureArtwork';
import {ProductCard} from '../components/ProductCard';

export function ProductDetailPage({productId}: {productId: string}) {
  const {
    route,
    navigate,
    addItemToCart,
    setCartOpen,
    setBuyNowSelection,
    deliveryPincode,
    setDeliveryPincode,
    user,
    pushToast,
  } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeView, setActiveView] = useState<'studio' | 'dimensions' | 'material'>('studio');

  // Dynamic PIN code delivery check
  const [pinInput, setPinInput] = useState(deliveryPincode || '516001');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [estimate, setEstimate] = useState<DeliveryEstimate | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setActiveView('studio');

    const queryStr = route.includes('?') ? route.split('?')[1] : '';
    const params = new URLSearchParams(queryStr);
    const paramColor = params.get('color');
    const paramQty = Number(params.get('qty'));

    api
      .getProduct(productId)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRelated(res.related);

        const matchedParamColor = paramColor
          ? res.product.colors.find((c) => c.name.toLowerCase() === paramColor.toLowerCase())
          : undefined;
        const firstAvailable = res.product.colors.find((c) => c.available);
        setSelectedColor(
          matchedParamColor?.name || firstAvailable?.name || res.product.colors[0]?.name || 'Standard',
        );
        setQuantity(
          Number.isFinite(paramQty) && paramQty >= 1
            ? Math.min(Math.floor(paramQty), Math.max(1, res.product.stock))
            : 1,
        );
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load product.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId, route]);

  useEffect(() => {
    if (!product) return;
    let active = true;
    const effectivePrice =
      product.discountPercent > 0
        ? Math.round(product.priceInr * (1 - product.discountPercent / 100))
        : product.priceInr;
    const subtotal = effectivePrice * quantity;
    setCheckingPin(true);
    api
      .estimateDelivery(pinInput, deliveryMethod, subtotal)
      .then((res) => {
        if (active) setEstimate(res.estimate);
      })
      .catch(() => {
        // Keep previous estimate if transient
      })
      .finally(() => {
        if (active) setCheckingPin(false);
      });
    return () => {
      active = false;
    };
  }, [deliveryMethod, pinInput, product, quantity]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#EFE9DF] rounded-2xl animate-pulse" />
          <div className="lg:col-span-5 h-96 bg-[#EFE9DF] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl text-[#1C1B19]">Product Not Found</h1>
        <p className="text-sm text-[#6B645C]">{error || 'This furniture item is unavailable.'}</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const discountedPriceInr =
    product.discountPercent > 0
      ? Math.round(product.priceInr * (1 - product.discountPercent / 100))
      : product.priceInr;

  const selectedColorOption = product.colors.find((c) => c.name === selectedColor);
  const isSelectedColorAvailable = selectedColorOption ? selectedColorOption.available : true;
  const activeImageUrl =
    selectedColorOption?.imageUrl || product.colourImages[selectedColor] || product.imageUrl;

  const handleAddToCart = async () => {
    if (!isSelectedColorAvailable) {
      pushToast('error', `${selectedColor} finish is currently unavailable.`);
      return;
    }
    const ok = await addItemToCart(product, quantity, selectedColor);
    if (ok) setCartOpen(true);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) {
      pushToast('error', 'This item is currently out of stock.');
      return;
    }
    if (!isSelectedColorAvailable) {
      pushToast(
        'error',
        `Selected colour "${selectedColor}" is currently unavailable. Please select an available colour.`,
      );
      return;
    }
    setDeliveryPincode(pinInput);
    setBuyNowSelection({
      productId: product.productId,
      selectedColor,
      quantity,
      deliveryMethod: estimate?.selectedMethod || deliveryMethod,
      pincode: pinInput,
    });
    navigate('/review');
  };

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    setDeliveryPincode(cleaned);
    setPinInput(cleaned);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.addReview(product.productId, reviewRating, reviewComment);
      setProduct(res.product);
      setReviewComment('');
      pushToast('success', 'Thank you. Your review has been published.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="inline-flex items-center gap-2 text-sm text-[#5C5650] hover:text-[#1C1B19] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Furniture Catalog</span>
      </button>

      {/* Main Contiguous PDP Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6DFD5] bg-[#F2EDE4]">
            {activeView === 'material' ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-[#F7F3EC] to-[#E9E0D3] space-y-4">
                <div
                  className="w-28 h-28 rounded-full border-4 border-white shadow-md"
                  style={{
                    backgroundColor: selectedColorOption?.hex || '#D8CEBE',
                  }}
                />
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider text-[#6B645C]">
                    Selected Finish & Construction
                  </p>
                  <p className="font-display text-2xl text-[#1C1B19]">{selectedColor}</p>
                  <p className="text-sm text-[#5C5650] max-w-md">{product.material}</p>
                </div>
              </div>
            ) : (
              <FurnitureArtwork
                imageUrl={activeImageUrl}
                svgVariant={product.svgVariant}
                alt={`${product.name} in ${selectedColor}`}
                className="w-full h-full"
                showDimensionsOverlay={activeView === 'dimensions'}
                dimensionsLabel={product.dimensions}
                selectedColorHex={selectedColorOption?.hex}
                selectedColorName={selectedColor}
              />
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setActiveView('studio')}
              className={`py-2.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                activeView === 'studio'
                  ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                  : 'border-[#E6DFD5] bg-white text-[#5C5650] hover:text-[#1C1B19]'
              }`}
            >
              Product Photo
            </button>
            <button
              type="button"
              onClick={() => setActiveView('dimensions')}
              className={`py-2.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                activeView === 'dimensions'
                  ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                  : 'border-[#E6DFD5] bg-white text-[#5C5650] hover:text-[#1C1B19]'
              }`}
            >
              Dimensions View
            </button>
            <button
              type="button"
              onClick={() => setActiveView('material')}
              className={`py-2.5 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                activeView === 'material'
                  ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                  : 'border-[#E6DFD5] bg-white text-[#5C5650] hover:text-[#1C1B19]'
              }`}
            >
              Finish Swatch
            </button>
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#6B645C]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.productId}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1B19] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 text-sm text-[#5C5650]">
              <Star className="w-4 h-4 fill-[#8B5E3C] text-[#8B5E3C]" />
              <span className="font-mono tabular-nums font-semibold text-[#1C1B19]">
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount} reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 pb-4 border-b border-[#F0EAE1]">
            <span className="text-2xl font-semibold font-mono tabular-nums text-[#1C1B19]">
              {formatINR(discountedPriceInr)}
            </span>
            {product.discountPercent > 0 && (
              <>
                <span className="text-base font-mono tabular-nums text-[#8E867D] line-through">
                  {formatINR(product.priceInr)}
                </span>
                <span className="text-xs font-medium text-[#8B5E3C]">
                  Save {product.discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-[#4A4540] leading-relaxed">{product.description}</p>

          {/* Circular Colour Swatches */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#6B645C]">
                Choose Colour
              </span>
              <span className="text-[#1C1B19] font-medium">
                {selectedColor}
                {!isSelectedColorAvailable ? ' (Unavailable)' : ''}
              </span>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-4 gap-3">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'border-[#1C1B19] bg-[#FAF8F5] shadow-sm'
                        : 'border-[#EFE9DF] bg-white hover:border-[#8B5E3C]'
                    } ${!c.available ? 'opacity-55' : ''}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full border border-black/15 flex items-center justify-center transition-transform ${
                        active ? 'ring-2 ring-[#8B5E3C] ring-offset-2 scale-105' : ''
                      }`}
                      style={{backgroundColor: c.hex}}
                    >
                      {active && c.available && (
                        <Check className="w-4 h-4 text-white drop-shadow" />
                      )}
                    </span>
                    <span className="text-[11px] leading-tight text-center text-[#1C1B19] font-medium">
                      {c.name}
                    </span>
                    {!c.available && (
                      <span className="text-[10px] text-[#8B3A3A]">Out of stock</span>
                    )}
                  </button>
                );
              })}
            </div>

            {!isSelectedColorAvailable && (
              <div className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F2CACA] text-xs text-[#8B3A3A]">
                The <strong>{selectedColor}</strong> colour option is currently unavailable. Please
                select another available colour swatch above to continue.
              </div>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B645C]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#DDD4C7] rounded-lg bg-[#FAF8F5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFE9DF] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-mono tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="w-9 h-9 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFE9DF] rounded-r-lg disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={product.stock <= 0 || !isSelectedColorAvailable}
                onClick={handleAddToCart}
                className="py-3 px-5 border border-[#1C1B19] text-[#1C1B19] text-sm font-medium rounded-lg hover:bg-[#F3EFE9] disabled:opacity-40 transition-colors cursor-pointer"
              >
                {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                type="button"
                disabled={product.stock <= 0 || !isSelectedColorAvailable}
                onClick={handleBuyNow}
                className="py-3 px-5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] disabled:opacity-40 transition-colors cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          </div>

          {/* Dynamic PIN Code Delivery Estimator */}
          <div className="bg-[#FAF8F5] border border-[#E6DFD5] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6B645C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8B5E3C]" />
                Check Delivery Date
              </span>
              <span className="text-[11px] text-[#8E867D]">IST Business Days</span>
            </div>

            <form onSubmit={handlePinCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit PIN (e.g. 516001)"
                className="flex-1 px-3 py-2 bg-white border border-[#DDD4C7] rounded-lg text-xs font-mono text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-[#1C1B19] text-white text-xs font-medium rounded-lg hover:bg-[#33302D] cursor-pointer"
              >
                Check
              </button>
            </form>

            {checkingPin ? (
              <p className="text-xs text-[#6B645C]">Calculating delivery window...</p>
            ) : estimate ? (
              estimate.serviceable ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#1C1B19] font-medium">
                    <Calendar className="w-4 h-4 text-[#8B5E3C] shrink-0" />
                    <span>Expected Delivery: {estimate.formattedRange}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('standard')}
                      className={`px-2.5 py-1 rounded border text-[11px] cursor-pointer ${
                        deliveryMethod === 'standard'
                          ? 'border-[#1C1B19] bg-white text-[#1C1B19] font-medium'
                          : 'border-[#E6DFD5] text-[#6B645C]'
                      }`}
                    >
                      Standard (5–7 days)
                    </button>
                    {estimate.expressAvailable && (
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('express')}
                        className={`px-2.5 py-1 rounded border text-[11px] cursor-pointer ${
                          deliveryMethod === 'express'
                            ? 'border-[#1C1B19] bg-white text-[#1C1B19] font-medium'
                            : 'border-[#E6DFD5] text-[#6B645C]'
                        }`}
                      >
                        Express (2–3 days)
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B645C]">{estimate.message}</p>
                </div>
              ) : (
                <p className="text-xs text-[#8B3A3A]">{estimate.message}</p>
              )
            ) : null}
          </div>

          {/* Specifications */}
          <dl className="pt-4 border-t border-[#F0EAE1] space-y-2.5 text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B645C]">Dimensions</dt>
              <dd className="text-[#1C1B19] font-mono tabular-nums text-right">
                {product.dimensions}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B645C]">Materials</dt>
              <dd className="text-[#1C1B19] text-right">{product.material}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B645C]">Weight</dt>
              <dd className="text-[#1C1B19] font-mono tabular-nums text-right">{product.weight}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#6B645C]">Warranty</dt>
              <dd className="text-[#1C1B19] text-right">{product.warranty}</dd>
            </div>
          </dl>

          <div className="pt-3 border-t border-[#F0EAE1] grid grid-cols-2 gap-3 text-xs text-[#5C5650]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#8B5E3C] shrink-0" />
              <span>Free delivery over ₹25,000</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#8B5E3C] shrink-0" />
              <span>{product.deliveryInformation.careNote.split('.')[0]}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-[#E6DFD5]">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#1C1B19]">Customer Reviews</h2>
          <p className="text-sm text-[#6B645C]">
            Average rating{' '}
            <span className="font-mono font-semibold text-[#1C1B19]">
              {product.rating.toFixed(1)}
            </span>{' '}
            out of 5 across {product.reviewCount} verified owner assessments.
          </p>

          {user ? (
            <form
              onSubmit={handleReviewSubmit}
              className="bg-white border border-[#E6DFD5] rounded-xl p-5 space-y-4"
            >
              <h3 className="text-sm font-semibold text-[#1C1B19]">Write a Review</h3>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating
                          ? 'fill-[#8B5E3C] text-[#8B5E3C]'
                          : 'text-[#D6CEC2]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how this piece fits your space..."
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm text-[#1C1B19] focus:outline-none focus:border-[#8B5E3C]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="px-4 py-2 bg-[#1C1B19] text-white text-xs font-medium rounded-lg hover:bg-[#33302D] cursor-pointer disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>
          ) : (
            <div className="bg-[#F3EFE9] border border-[#E6DFD5] rounded-xl p-5 space-y-2">
              <p className="text-sm text-[#5C5650]">Sign in to leave a verified customer review.</p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-xs font-semibold text-[#8B5E3C] hover:text-[#1C1B19] cursor-pointer"
              >
                Sign In to Account →
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {product.reviews.length === 0 ? (
            <div className="bg-white border border-[#E6DFD5] rounded-xl p-6 text-sm text-[#6B645C]">
              No written reviews yet for this model. Be the first owner to share feedback.
            </div>
          ) : (
            product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#E6DFD5] rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#1C1B19] capitalize">
                      {rev.author}
                    </span>
                    <span className="text-xs text-[#6B645C]">· Verified Owner</span>
                  </div>
                  <span className="text-xs font-mono text-[#8E867D]">{rev.date}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({length: rev.rating}).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-[#8B5E3C] text-[#8B5E3C]" />
                  ))}
                </div>
                <p className="text-sm text-[#4A4540] leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#E6DFD5]">
          <h2 className="font-display text-2xl font-medium text-[#1C1B19]">Complementary Pieces</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.productId} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
