import React, {useEffect, useState} from 'react';
import {BellRing, Calendar, CheckCircle2, Lock, PackageCheck, Truck} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api, ReviewSummaryResponse} from '../lib/api';
import {formatINR} from '../lib/currency';
import {
  DeliveryEstimate,
  DeliveryMethod,
  Order,
  PaymentMethod,
  SnsNotificationEvent,
} from '../shared/types';
import {FurnitureArtwork} from '../components/FurnitureArtwork';

export function CheckoutPage() {
  const {
    route,
    user,
    authLoading,
    cart,
    buyNowSelection,
    deliveryPincode,
    setDeliveryPincode,
    navigate,
    clearCartAfterOrder,
    lastConfirmedOrder,
    setLastConfirmedOrder,
    pushToast,
  } = useStore();

  const isBuyNowMode =
    route.includes('mode=buy-now') && Boolean(buyNowSelection);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [postalCode, setPostalCode] = useState(
    (isBuyNowMode && buyNowSelection?.pincode) || deliveryPincode || '516001',
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    (isBuyNowMode && buyNowSelection?.deliveryMethod) || 'standard',
  );

  const [buyNowReview, setBuyNowReview] = useState<ReviewSummaryResponse['review'] | null>(null);
  const [estimate, setEstimate] = useState<DeliveryEstimate | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [confirmedSnsEvent, setConfirmedSnsEvent] = useState<SnsNotificationEvent | null>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.fullName);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
      setAddress((prev) => prev || user.address);
      setCity((prev) => prev || user.city);
      setStateVal((prev) => prev || user.state);
      if (user.postalCode && !isBuyNowMode) {
        setPostalCode((prev) => prev || user.postalCode);
      }
    }
  }, [isBuyNowMode, user]);

  // Fetch authoritative server-side summary & dynamic delivery date whenever PIN or deliveryMethod changes
  useEffect(() => {
    let active = true;
    if (isBuyNowMode && buyNowSelection) {
      api
        .getReviewSummary({
          productId: buyNowSelection.productId,
          selectedColor: buyNowSelection.selectedColor,
          quantity: buyNowSelection.quantity,
          deliveryMethod,
          pincode: postalCode,
        })
        .then((res) => {
          if (!active) return;
          setBuyNowReview(res.review);
          setEstimate(res.review.estimate);
        })
        .catch(() => {
          // Handled on submit
        });
    } else if (cart.items.length > 0) {
      api
        .estimateDelivery(postalCode, deliveryMethod, cart.subtotalInr)
        .then((res) => {
          if (active) setEstimate(res.estimate);
        })
        .catch(() => {
          // Handled on submit
        });
    }
    return () => {
      active = false;
    };
  }, [buyNowSelection, cart.items.length, cart.subtotalInr, deliveryMethod, isBuyNowMode, postalCode]);

  useEffect(() => {
    return () => {
      if (lastConfirmedOrder) {
        setLastConfirmedOrder(null);
      }
    };
  }, [lastConfirmedOrder, setLastConfirmedOrder]);

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#6B645C]">
        Preparing checkout...
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="bg-white rounded-2xl border border-[#E6DFD5] p-7 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 pb-6 border-b border-[#F0EAE1]">
            <div className="w-11 h-11 rounded-full bg-[#EEF5F0] text-[#2B5B35] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-[#2B5B35]">
                Order Confirmed
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1B19]">
                Thank you, {confirmedOrder.deliveryAddress.fullName.split(' ')[0]}.
              </h1>
              <p className="text-sm text-[#5C5650]">
                Order{' '}
                <span className="font-mono font-semibold text-[#1C1B19]">
                  {confirmedOrder.orderId}
                </span>{' '}
                has been saved.{' '}
                {confirmedOrder.emailDispatch?.customerSent || confirmedOrder.emailDispatch?.ownerSent ? (
                  <>
                    Confirmation emails were sent to{' '}
                    <span className="font-medium text-[#1C1B19]">
                      {confirmedOrder.deliveryAddress.email}
                    </span>{' '}
                    and the studio owner (
                    <span className="font-medium text-[#1C1B19]">
                      {confirmedOrder.emailDispatch?.ownerEmail || 'tippuabdulrehman84@gmail.com'}
                    </span>
                    ).
                  </>
                ) : (
                  <>
                    Live email delivery to{' '}
                    <span className="font-medium text-[#1C1B19]">
                      {confirmedOrder.deliveryAddress.email}
                    </span>{' '}
                    and{' '}
                    <span className="font-medium text-[#1C1B19]">
                      {confirmedOrder.emailDispatch?.ownerEmail || 'tippuabdulrehman84@gmail.com'}
                    </span>{' '}
                    is waiting for SMTP credentials (<code>SMTP_USER</code> and{' '}
                    <code>SMTP_PASS</code>) in Secrets.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Expected Delivery Banner */}
          <div className="p-4 rounded-xl bg-[#F3EFE9] border border-[#E2D9CC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1B19]">
              <Calendar className="w-4 h-4 text-[#8B5E3C]" />
              <span>Expected Delivery: {confirmedOrder.estimatedDeliveryRange}</span>
            </div>
            <span className="text-xs text-[#5C5650] capitalize">
              {confirmedOrder.deliveryMethod} Delivery · PIN {confirmedOrder.deliveryPincode}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs bg-[#FAF8F5] p-4 rounded-xl border border-[#EFE9DF]">
            <div>
              <span className="text-[#6B645C] block">Tracking ID</span>
              <span className="font-mono font-semibold text-[#1C1B19] mt-0.5 block">
                {confirmedOrder.trackingNumber || `FF-TRK-${confirmedOrder.orderId.slice(-6)}`}
              </span>
            </div>
            <div>
              <span className="text-[#6B645C] block">Payment Status</span>
              <span className="font-semibold text-[#1C1B19] mt-0.5 block">
                {confirmedOrder.paymentStatus}
              </span>
            </div>
            <div>
              <span className="text-[#6B645C] block">Reference</span>
              <span className="font-mono text-[#1C1B19] mt-0.5 block">
                {confirmedOrder.paymentReference}
              </span>
            </div>
            <div>
              <span className="text-[#6B645C] block">Order Status</span>
              <span className="font-semibold text-[#8B5E3C] mt-0.5 block">
                {confirmedOrder.orderStatus}
              </span>
            </div>
          </div>

          {(confirmedSnsEvent || (confirmedOrder.snsNotifications && confirmedOrder.snsNotifications[0])) && (() => {
            const sns = confirmedSnsEvent || confirmedOrder.snsNotifications![0];
            return (
              <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E2D9CC] space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold text-[#1C1B19]">
                    <BellRing className="w-4 h-4 text-[#8B5E3C]" />
                    <span>
                      {sns.channel} · {sns.eventType.replace(/_/g, ' ')}
                    </span>
                  </span>
                  <span className="font-mono text-[#5C5650]">
                    {sns.topicPublished || sns.smsPublished
                      ? `Published (${sns.messageId || 'AWS SNS'})`
                      : `Preview Alert · ${sns.recipientPhone}`}
                  </span>
                </div>
                <p className="text-[#5C5650] leading-relaxed">{sns.previewMessage}</p>
              </div>
            );
          })()}

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#1C1B19]">Purchased Items</h2>
            <div className="divide-y divide-[#F0EAE1] border border-[#E6DFD5] rounded-xl overflow-hidden">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  className="p-4 flex items-center justify-between gap-4 bg-white"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1C1B19]">{item.name}</p>
                    <p className="text-xs text-[#6B645C]">
                      Colour: {item.selectedColor} · Qty {item.quantity} ·{' '}
                      {formatINR(item.unitPriceInr)} each
                    </p>
                  </div>
                  <span className="text-sm font-mono tabular-nums font-semibold text-[#1C1B19]">
                    {formatINR(item.lineTotalInr)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* INR Receipt Breakdown */}
          <dl className="bg-[#FAF8F5] rounded-xl border border-[#EFE9DF] p-4 space-y-2 text-xs">
            <div className="flex justify-between text-[#5C5650]">
              <dt>Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatINR(confirmedOrder.subtotalInr)}</dd>
            </div>
            {confirmedOrder.discountInr > 0 && (
              <div className="flex justify-between text-[#2B5B35]">
                <dt>Discount Applied</dt>
                <dd className="font-mono tabular-nums">
                  − {formatINR(confirmedOrder.discountInr)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-[#5C5650]">
              <dt>Applicable Taxes (18% GST)</dt>
              <dd className="font-mono tabular-nums">{formatINR(confirmedOrder.taxesInr)}</dd>
            </div>
            <div className="flex justify-between text-[#5C5650]">
              <dt>Delivery Charges</dt>
              <dd className="font-mono tabular-nums">
                {confirmedOrder.deliveryChargesInr === 0
                  ? 'Complimentary'
                  : formatINR(confirmedOrder.deliveryChargesInr)}
              </dd>
            </div>
            <div className="flex justify-between text-sm font-semibold text-[#1C1B19] pt-2 border-t border-[#E6DFD5]">
              <dt>Final Amount</dt>
              <dd className="font-mono tabular-nums">
                {formatINR(confirmedOrder.finalAmountInr)}
              </dd>
            </div>
          </dl>

          <div className="text-xs text-[#5C5650]">
            Deliver to:{' '}
            <span className="text-[#1C1B19]">
              {confirmedOrder.deliveryAddress.address}, {confirmedOrder.deliveryAddress.city},{' '}
              {confirmedOrder.deliveryAddress.state} – {confirmedOrder.deliveryPincode}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="px-5 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] cursor-pointer"
            >
              Track Delivery & Order History
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-5 py-2.5 border border-[#1C1B19] text-[#1C1B19] text-sm font-medium rounded-lg hover:bg-[#F3EFE9] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    const redirectTarget = isBuyNowMode ? '/checkout?mode=buy-now' : '/checkout';
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-[#E6DFD5] p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[#F3EFE9] mx-auto flex items-center justify-center text-[#8B5E3C]">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-medium text-[#1C1B19]">
              Sign In to Complete Checkout
            </h1>
            <p className="text-sm text-[#6B645C]">
              Please sign in or create an account so we can save your order receipt, selected
              colour, and delivery schedule. Your selection will be preserved.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate(`/login?redirect=${encodeURIComponent(redirectTarget)}`)}
              className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg hover:bg-[#33302D] cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate(`/register?redirect=${encodeURIComponent(redirectTarget)}`)}
              className="px-6 py-2.5 border border-[#1C1B19] text-[#1C1B19] text-sm font-medium rounded-lg hover:bg-[#F3EFE9] cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const checkoutItems =
    isBuyNowMode && buyNowReview
      ? [
          {
            productId: buyNowReview.product.productId,
            name: buyNowReview.product.name,
            selectedColor: buyNowReview.selectedColor,
            quantity: buyNowReview.quantity,
            unitPriceInr: buyNowReview.unitPriceInr,
            lineTotalInr: buyNowReview.subtotalInr,
            imageUrl:
              buyNowReview.product.colourImages[buyNowReview.selectedColor] ||
              buyNowReview.product.imageUrl,
            svgVariant: buyNowReview.product.svgVariant,
          },
        ]
      : cart.items.map((item) => ({
          productId: item.productId,
          name: item.product.name,
          selectedColor: item.selectedColor,
          quantity: item.quantity,
          unitPriceInr: item.discountedUnitPriceInr,
          lineTotalInr: item.lineTotalInr,
          imageUrl:
            item.product.colourImages[item.selectedColor] || item.product.imageUrl,
          svgVariant: item.product.svgVariant,
        }));

  if (!isBuyNowMode && cart.items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <PackageCheck className="w-10 h-10 text-[#8B5E3C] mx-auto" />
        <h1 className="font-display text-2xl font-medium text-[#1C1B19]">No items in cart</h1>
        <p className="text-sm text-[#6B645C]">
          Add furniture pieces to your cart before proceeding to checkout.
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

  const subtotalInr = isBuyNowMode && buyNowReview ? buyNowReview.subtotalInr : cart.subtotalInr;
  const discountInr = isBuyNowMode && buyNowReview ? buyNowReview.discountInr : cart.discountInr;
  const taxesInr = isBuyNowMode && buyNowReview ? buyNowReview.taxesInr : cart.taxesInr;
  const deliveryChargesInr = estimate?.serviceable ? estimate.deliveryChargeInr : 0;
  const finalAmountInr = subtotalInr + taxesInr + deliveryChargesInr;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (estimate && !estimate.serviceable) {
      setError(estimate.message);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.checkout({
        deliveryAddress: {
          fullName,
          email,
          phone,
          address,
          city,
          state: stateVal,
          postalCode,
        },
        deliveryMethod: estimate?.selectedMethod || deliveryMethod,
        buyNowItem:
          isBuyNowMode && buyNowSelection
            ? {
                productId: buyNowSelection.productId,
                quantity: buyNowSelection.quantity,
                selectedColor: buyNowSelection.selectedColor,
              }
            : undefined,
        paymentMethod,
        paymentDetails:
          paymentMethod === 'card'
            ? {cardNumber, expiry, cvv}
            : paymentMethod === 'upi'
              ? {upiId}
              : undefined,
      });
      setConfirmedOrder(res.order);
      setConfirmedSnsEvent(res.snsEvent || res.order.snsNotifications?.[0] || null);
      setLastConfirmedOrder(res.order);
      clearCartAfterOrder(isBuyNowMode);
      pushToast('success', res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout could not be completed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DFD5] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#1C1B19]">Checkout</h1>
          <p className="text-sm text-[#6B645C] mt-1">
            Confirm your delivery address, PIN code delivery window, and payment details.
          </p>
        </div>
        {isBuyNowMode && (
          <button
            type="button"
            onClick={() => navigate('/review')}
            className="text-xs font-medium text-[#8B5E3C] hover:text-[#1C1B19] cursor-pointer self-start sm:self-auto"
          >
            ← Back to Review Your Product
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#F2CACA] text-sm text-[#8B3A3A]">
          {error}
        </div>
      )}

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-xl font-medium text-[#1C1B19]">
              1. Customer & Delivery Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4540]">Customer Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#4A4540]">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#4A4540]">Contact Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A4540]">Delivery Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / House No., Building, Street, Locality"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#4A4540]">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A4540]">State</label>
                  <input
                    type="text"
                    required
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A4540]">PIN Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={postalCode}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPostalCode(clean);
                      if (clean.length === 6) setDeliveryPincode(clean);
                    }}
                    placeholder="516001"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Option & Live Estimated Delivery Date */}
            <div className="pt-3 border-t border-[#F0EAE1] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B645C]">
                  Delivery Speed
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!estimate?.serviceable}
                    onClick={() => setDeliveryMethod('standard')}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer disabled:opacity-40 ${
                      (estimate?.selectedMethod || deliveryMethod) === 'standard'
                        ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                        : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#5C5650]'
                    }`}
                  >
                    Standard (5–7 Business Days)
                  </button>
                  <button
                    type="button"
                    disabled={!estimate?.serviceable || !estimate?.expressAvailable}
                    onClick={() => setDeliveryMethod('express')}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer disabled:opacity-40 ${
                      (estimate?.selectedMethod || deliveryMethod) === 'express'
                        ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                        : 'border-[#DDD4C7] bg-[#FAF8F5] text-[#5C5650]'
                    }`}
                  >
                    Express (2–3 Business Days)
                  </button>
                </div>
              </div>

              {estimate && (
                estimate.serviceable ? (
                  <div className="p-3.5 rounded-xl bg-[#F3EFE9] border border-[#E2D9CC] flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#1C1B19]">
                      <Calendar className="w-4 h-4 text-[#8B5E3C]" />
                      <span>Expected Delivery: {estimate.formattedRange}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#5C5650]">
                      <Truck className="w-3.5 h-3.5 text-[#8B5E3C]" />
                      <span>{estimate.message}</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F2CACA] text-xs text-[#8B3A3A]">
                    {estimate.message}
                  </div>
                )
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-7 space-y-5">
            <h2 className="font-display text-xl font-medium text-[#1C1B19]">2. Payment Method</h2>

            <div className="grid grid-cols-3 gap-3">
              {[
                {id: 'card', label: 'Credit / Debit Card'},
                {id: 'upi', label: 'UPI Instant Pay'},
                {id: 'cod', label: 'Cash on Delivery'},
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPaymentMethod(option.id as PaymentMethod)}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    paymentMethod === option.id
                      ? 'border-[#1C1B19] bg-[#1C1B19] text-white'
                      : 'border-[#E6DFD5] bg-[#FAF8F5] text-[#5C5650] hover:text-[#1C1B19]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-[#4A4540]">Card Number</label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 1900 8421 3004"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A4540]">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#4A4540]">CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="123"
                    className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono"
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="space-y-1.5 pt-2">
                <label className="block text-xs font-medium text-[#4A4540]">UPI ID</label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono"
                />
              </div>
            )}

            {paymentMethod === 'cod' && (
              <p className="text-xs text-[#5C5650] bg-[#FAF8F5] p-3.5 rounded-lg border border-[#EFE9DF]">
                Pay via UPI, card terminal, or cash when our white-glove delivery team completes
                in-room assembly. Payment status stays Pending on Delivery until collected.
              </p>
            )}
          </section>
        </div>

        {/* Right Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#E6DFD5] p-6 sm:p-7 space-y-5 sticky top-24">
          <h2 className="font-display text-xl font-medium text-[#1C1B19]">Order Summary</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {checkoutItems.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor}`}
                className="flex items-center gap-3.5"
              >
                <div className="w-16 h-12 rounded-md overflow-hidden shrink-0">
                  <FurnitureArtwork
                    imageUrl={item.imageUrl}
                    svgVariant={item.svgVariant}
                    alt={item.name}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1C1B19] truncate">{item.name}</p>
                  <p className="text-xs text-[#6B645C]">
                    Colour: {item.selectedColor} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-mono tabular-nums font-medium text-[#1C1B19]">
                  {formatINR(item.lineTotalInr)}
                </span>
              </div>
            ))}
          </div>

          <dl className="pt-4 border-t border-[#F0EAE1] space-y-2 text-sm">
            {discountInr > 0 && (
              <div className="flex justify-between text-[#2B5B35]">
                <dt>Product Discount</dt>
                <dd className="font-mono tabular-nums">− {formatINR(discountInr)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#5C5650]">
              <dt>Subtotal</dt>
              <dd className="font-mono tabular-nums">{formatINR(subtotalInr)}</dd>
            </div>
            <div className="flex justify-between text-[#5C5650]">
              <dt>Applicable Taxes (18% GST)</dt>
              <dd className="font-mono tabular-nums">{formatINR(taxesInr)}</dd>
            </div>
            <div className="flex justify-between text-[#5C5650]">
              <dt>
                Delivery ({estimate?.selectedMethod === 'express' ? 'Express' : 'Standard'})
              </dt>
              <dd className="font-mono tabular-nums">
                {deliveryChargesInr === 0 ? 'Complimentary' : formatINR(deliveryChargesInr)}
              </dd>
            </div>
            {estimate?.serviceable && (
              <div className="flex justify-between text-xs text-[#6B645C] pt-1">
                <dt>Expected Delivery</dt>
                <dd className="font-medium text-[#1C1B19] text-right">
                  {estimate.formattedRange}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold text-[#1C1B19] pt-2.5 border-t border-[#F0EAE1]">
              <dt>Final Payable Amount</dt>
              <dd className="font-mono tabular-nums">{formatINR(finalAmountInr)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting || Boolean(estimate && !estimate.serviceable)}
            className="w-full py-3.5 bg-[#1C1B19] text-white text-sm font-semibold rounded-lg hover:bg-[#33302D] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Verifying & Placing Order...'
              : `Place Order · ${formatINR(finalAmountInr)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
