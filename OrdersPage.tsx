import React, {useEffect, useState} from 'react';
import {
  BellRing,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  KeyRound,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {api} from '../lib/api';
import {formatINR} from '../lib/currency';
import {Order, OrderStatus} from '../shared/types';
import {FurnitureArtwork} from '../components/FurnitureArtwork';

const STAGE_NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  Pending: 'Advance to Processing',
  Confirmed: 'Advance to Processing',
  Processing: 'Mark Shipped',
  Shipped: 'Dispatch Out for Delivery & Send OTP',
};

function formatIstTimestamp(iso?: string): string {
  if (!iso) return 'Pending';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OrdersPage() {
  const {user, authLoading, navigate, pushToast} = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [advancingId, setAdvancingId] = useState<string | null>(null);
  const [resendingOtpId, setResendingOtpId] = useState<string | null>(null);
  const [verifyingOtpId, setVerifyingOtpId] = useState<string | null>(null);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [previewOtpMap, setPreviewOtpMap] = useState<Record<string, string>>({});
  const [expandedSnsLog, setExpandedSnsLog] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    api
      .getOrders()
      .then((res) => {
        if (active) setOrders(res.orders);
      })
      .catch((err) => {
        pushToast('error', err instanceof Error ? err.message : 'Unable to fetch orders.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, pushToast, user]);

  if (authLoading || loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 space-y-4">
        <div className="h-10 w-56 bg-[#EFE9DF] rounded animate-pulse" />
        <div className="h-44 bg-[#EFE9DF] rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-medium text-[#1C1B19]">Sign In Required</h1>
        <p className="text-sm text-[#6B645C]">
          Please sign in to view your FurnishFusion order history, live tracking, and Delivery OTP
          alerts.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login?redirect=/orders')}
          className="px-6 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const updateOrderInState = (updated: Order) => {
    setOrders((prev) => prev.map((o) => (o.orderId === updated.orderId ? updated : o)));
  };

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      const res = await api.cancelOrder(orderId);
      updateOrderInState(res.order);
      pushToast('info', res.message);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleAdvanceDelivery = async (orderId: string) => {
    setAdvancingId(orderId);
    try {
      const res = await api.advanceDeliveryStage(orderId);
      updateOrderInState(res.order);
      if (res.previewOtp) {
        const previewCode = res.previewOtp;
        setPreviewOtpMap((prev) => ({...prev, [orderId]: previewCode}));
      }
      setExpandedSnsLog((prev) => ({...prev, [orderId]: true}));
      pushToast('success', res.message);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to update tracking stage.');
    } finally {
      setAdvancingId(null);
    }
  };

  const handleResendOtp = async (orderId: string) => {
    setResendingOtpId(orderId);
    try {
      const res = await api.resendDeliveryOtp(orderId);
      updateOrderInState(res.order);
      if (res.previewOtp) {
        const previewCode = res.previewOtp;
        setPreviewOtpMap((prev) => ({...prev, [orderId]: previewCode}));
      }
      setExpandedSnsLog((prev) => ({...prev, [orderId]: true}));
      pushToast('success', res.message);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to resend Delivery OTP.');
    } finally {
      setResendingOtpId(null);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent, orderId: string) => {
    e.preventDefault();
    const otp = (otpInputs[orderId] || '').replace(/\D/g, '');
    if (otp.length !== 6) {
      pushToast('error', 'Please enter the 6-digit Delivery OTP.');
      return;
    }
    setVerifyingOtpId(orderId);
    try {
      const res = await api.verifyDeliveryOtp(orderId, otp);
      updateOrderInState(res.order);
      setOtpInputs((prev) => ({...prev, [orderId]: ''}));
      setPreviewOtpMap((prev) => {
        const next = {...prev};
        delete next[orderId];
        return next;
      });
      setExpandedSnsLog((prev) => ({...prev, [orderId]: true}));
      pushToast('success', res.message);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Delivery OTP verification failed.');
    } finally {
      setVerifyingOtpId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DFD5] pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#1C1B19]">
            Orders & Live Delivery Tracking
          </h1>
          <p className="text-sm text-[#6B645C] mt-1">
            Follow Amazon SNS dispatch updates, track courier milestones, and verify Delivery OTP.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="text-sm font-medium text-[#8B5E3C] hover:text-[#1C1B19] cursor-pointer self-start sm:self-auto"
        >
          Manage Profile →
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6DFD5] p-12 text-center space-y-4">
          <Package className="w-10 h-10 text-[#8B5E3C] mx-auto" />
          <h2 className="font-display text-xl font-medium text-[#1C1B19]">No orders placed yet</h2>
          <p className="text-sm text-[#6B645C] max-w-md mx-auto">
            Once you complete checkout, your order receipts, Amazon SNS notifications, and live
            tracking timeline will appear here.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-5 py-2.5 bg-[#1C1B19] text-white text-sm font-medium rounded-lg cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="space-y-7">
          {orders.map((order) => {
            const canCancel =
              order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed';
            const nextActionLabel = STAGE_NEXT_LABEL[order.orderStatus];
            const timeline = order.trackingTimeline || [];
            const snsEvents = order.snsNotifications || [];
            const showSnsLog = Boolean(expandedSnsLog[order.orderId]);
            const previewOtp = previewOtpMap[order.orderId];

            return (
              <article
                key={order.orderId}
                className="bg-white rounded-2xl border border-[#E6DFD5] overflow-hidden"
              >
                {/* Header Metadata */}
                <div className="px-6 py-4 bg-[#FAF8F5] border-b border-[#EFE9DF] flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex flex-wrap items-center gap-5 text-[#5C5650]">
                    <div>
                      <span className="text-[#8E867D] block">Order ID</span>
                      <span className="font-mono font-semibold text-[#1C1B19]">
                        {order.orderId}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8E867D] block">Tracking ID</span>
                      <span className="font-mono font-medium text-[#1C1B19]">
                        {order.trackingNumber || `FF-TRK-${order.orderId.slice(-6)}`}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8E867D] block">Order Date (IST)</span>
                      <span className="font-mono text-[#1C1B19]">
                        {new Date(order.orderDate).toLocaleDateString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8E867D] block">Payment</span>
                      <span className="font-medium text-[#1C1B19]">{order.paymentStatus}</span>
                    </div>
                    <div>
                      <span className="text-[#8E867D] block">Final Amount</span>
                      <span className="font-mono tabular-nums font-semibold text-[#1C1B19]">
                        {formatINR(order.finalAmountInr)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-semibold ${
                        order.orderStatus === 'Cancelled'
                          ? 'text-[#8B3A3A]'
                          : order.orderStatus === 'Delivered'
                            ? 'text-[#2B5B35]'
                            : 'text-[#8B5E3C]'
                      }`}
                    >
                      Status: {order.orderStatus}
                    </span>
                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === order.orderId}
                        onClick={() => handleCancel(order.orderId)}
                        className="px-3 py-1.5 border border-[#D8CACA] text-[#8B3A3A] rounded-md hover:bg-[#FDF2F2] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === order.orderId ? 'Cancelling...' : 'Cancel Order'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Expected Delivery Bar */}
                  <div className="px-4 py-3 rounded-xl bg-[#F3EFE9] border border-[#E2D9CC] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 font-medium text-[#1C1B19]">
                      <Calendar className="w-4 h-4 text-[#8B5E3C]" />
                      <span>
                        {order.orderStatus === 'Delivered' && order.deliveredAt
                          ? `Delivered on ${formatIstTimestamp(order.deliveredAt)} IST`
                          : `Expected Delivery: ${order.estimatedDeliveryRange}`}
                      </span>
                    </span>
                    <span className="text-[#5C5650] capitalize">
                      {order.deliveryMethod} Delivery · PIN {order.deliveryPincode}
                    </span>
                  </div>

                  {/* Live Tracking Timeline */}
                  {order.orderStatus !== 'Cancelled' && timeline.length > 0 && (
                    <section className="rounded-xl border border-[#EFE9DF] bg-[#FAF8F5] p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-[#8B5E3C]" />
                          <h2 className="text-sm font-semibold text-[#1C1B19]">
                            Delivery Tracking Timeline
                          </h2>
                        </div>
                        {nextActionLabel && (
                          <button
                            type="button"
                            disabled={advancingId === order.orderId}
                            onClick={() => handleAdvanceDelivery(order.orderId)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1C1B19] text-white text-xs font-medium hover:bg-[#33302D] transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <RefreshCw
                              className={`w-3.5 h-3.5 ${
                                advancingId === order.orderId ? 'animate-spin' : ''
                              }`}
                            />
                            <span>
                              {advancingId === order.orderId
                                ? 'Updating & Publishing SNS...'
                                : nextActionLabel}
                            </span>
                          </button>
                        )}
                      </div>

                      <ol className="grid grid-cols-1 md:grid-cols-5 gap-3">
                        {timeline.map((step, index) => (
                          <li
                            key={`${order.orderId}-${step.status}`}
                            className={`p-3 rounded-lg border text-xs space-y-1 transition-colors ${
                              step.completed
                                ? 'bg-white border-[#C8B9A6]'
                                : 'bg-[#F5F1EA] border-[#EAE2D6] opacity-75'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] text-[#8E867D]">
                                0{index + 1}
                              </span>
                              {step.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-[#2B5B35] shrink-0" />
                              ) : (
                                <span className="w-2.5 h-2.5 rounded-full border border-[#B8AEA2]" />
                              )}
                            </div>
                            <p className="font-semibold text-[#1C1B19] leading-snug">
                              {step.label}
                            </p>
                            <p className="text-[#5C5650] flex items-center gap-1">
                              <MapPin className="w-3 h-3 shrink-0 text-[#8B5E3C]" />
                              <span className="truncate">{step.location}</span>
                            </p>
                            <p className="font-mono text-[11px] text-[#7A7269]">
                              {step.completed && step.timestamp
                                ? `${formatIstTimestamp(step.timestamp)} IST`
                                : 'Upcoming'}
                            </p>
                          </li>
                        ))}
                      </ol>

                      {/* Out for Delivery -> 6-Digit Delivery OTP Verification */}
                      {order.orderStatus === 'Out for Delivery' && (
                        <div className="p-4 rounded-xl bg-white border border-[#D4C3AE] space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C1B19]">
                              <KeyRound className="w-4 h-4 text-[#8B5E3C]" />
                              <span>Delivery OTP Verification Required</span>
                            </div>
                            <button
                              type="button"
                              disabled={resendingOtpId === order.orderId}
                              onClick={() => handleResendOtp(order.orderId)}
                              className="text-xs font-medium text-[#8B5E3C] hover:text-[#1C1B19] underline cursor-pointer disabled:opacity-50"
                            >
                              {resendingOtpId === order.orderId
                                ? 'Sending via SNS...'
                                : 'Resend OTP via Amazon SNS'}
                            </button>
                          </div>

                          <p className="text-xs text-[#5C5650]">
                            A 6-digit Delivery OTP was dispatched via Amazon SNS to{' '}
                            <span className="font-mono font-medium text-[#1C1B19]">
                              {order.deliveryAddress.phone}
                            </span>
                            . Share or enter the OTP below upon furniture handover to complete
                            delivery.
                          </p>

                          {previewOtp && (
                            <div className="p-3 rounded-lg bg-[#F3EFE9] border border-[#E2D9CC] flex flex-wrap items-center justify-between gap-3 text-xs">
                              <span className="text-[#4A4540]">
                                Preview SNS Delivery OTP (shown because live AWS SNS/SMTP keys are
                                not configured):{' '}
                                <strong className="font-mono text-sm text-[#1C1B19] tracking-widest">
                                  {previewOtp}
                                </strong>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setOtpInputs((prev) => ({...prev, [order.orderId]: previewOtp}))
                                }
                                className="px-2.5 py-1 rounded border border-[#1C1B19] text-[#1C1B19] font-medium hover:bg-white cursor-pointer"
                              >
                                Fill OTP
                              </button>
                            </div>
                          )}

                          <form
                            onSubmit={(e) => handleVerifyOtp(e, order.orderId)}
                            className="flex flex-col sm:flex-row gap-2.5"
                          >
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              required
                              value={otpInputs[order.orderId] || ''}
                              onChange={(e) => {
                                const clean = e.target.value.replace(/\D/g, '').slice(0, 6);
                                setOtpInputs((prev) => ({...prev, [order.orderId]: clean}));
                              }}
                              placeholder="Enter 6-digit Delivery OTP"
                              className="flex-1 px-3.5 py-2 bg-[#FAF8F5] border border-[#DDD4C7] rounded-lg text-sm font-mono tracking-widest"
                            />
                            <button
                              type="submit"
                              disabled={verifyingOtpId === order.orderId}
                              className="px-5 py-2 bg-[#2B5B35] text-white text-xs font-semibold rounded-lg hover:bg-[#234B2B] transition-colors disabled:opacity-50 cursor-pointer"
                            >
                              {verifyingOtpId === order.orderId
                                ? 'Verifying OTP...'
                                : 'Verify OTP & Mark Delivered'}
                            </button>
                          </form>
                        </div>
                      )}

                      {order.orderStatus === 'Delivered' && order.deliveryOtpVerified && (
                        <div className="p-3.5 rounded-xl bg-[#EEF5F0] border border-[#CDE0D2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#2B5B35]">
                          <span className="flex items-center gap-2 font-semibold">
                            <ShieldCheck className="w-4 h-4" />
                            <span>
                              Delivery Verified via 6-Digit OTP · Delivered Notification Sent via
                              Amazon SNS
                            </span>
                          </span>
                          {order.deliveredAt && (
                            <span className="font-mono">
                              {formatIstTimestamp(order.deliveredAt)} IST
                            </span>
                          )}
                        </div>
                      )}
                    </section>
                  )}

                  {/* Amazon SNS Notification History */}
                  {snsEvents.length > 0 && (
                    <div className="rounded-xl border border-[#EFE9DF] overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSnsLog((prev) => ({
                            ...prev,
                            [order.orderId]: !prev[order.orderId],
                          }))
                        }
                        className="w-full px-4 py-3 bg-[#FAF8F5] flex items-center justify-between text-xs font-medium text-[#1C1B19] hover:bg-[#F3EFE9] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <BellRing className="w-3.5 h-3.5 text-[#8B5E3C]" />
                          <span>
                            Amazon SNS Notifications ({snsEvents.length}) · Latest:{' '}
                            {snsEvents[0].eventType.replace(/_/g, ' ')}
                          </span>
                        </span>
                        {showSnsLog ? (
                          <ChevronUp className="w-4 h-4 text-[#6B645C]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#6B645C]" />
                        )}
                      </button>

                      {showSnsLog && (
                        <div className="divide-y divide-[#F0EAE1] bg-white">
                          {snsEvents.map((ev) => (
                            <div key={ev.id} className="px-4 py-3 text-xs space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-[#1C1B19]">
                                  {ev.eventType.replace(/_/g, ' ')} · {ev.channel}
                                </span>
                                <span className="font-mono text-[11px] text-[#6B645C]">
                                  {formatIstTimestamp(ev.timestamp)} IST
                                  {ev.messageId ? ` · ID ${ev.messageId}` : ''}
                                </span>
                              </div>
                              <p className="text-[#5C5650] leading-relaxed">{ev.previewMessage}</p>
                              <p className="text-[11px] text-[#7A7269]">
                                Recipient SMS: {ev.recipientPhone} · Topic:{' '}
                                {ev.topicPublished ? 'Published' : 'Preview'} · SMS:{' '}
                                {ev.smsPublished ? 'Sent' : 'Preview'}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Purchased Items */}
                  <div className="divide-y divide-[#F3EFE9]">
                    {order.items.map((item) => (
                      <div
                        key={`${order.orderId}-${item.productId}-${item.selectedColor}`}
                        className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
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
                          <button
                            type="button"
                            onClick={() => navigate(`/product/${item.productId}`)}
                            className="text-sm font-medium text-[#1C1B19] hover:text-[#8B5E3C] text-left truncate block cursor-pointer"
                          >
                            {item.name}
                          </button>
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

                  <div className="pt-3 border-t border-[#F0EAE1] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B645C]">
                    <span>
                      Ship to: {order.deliveryAddress.fullName}, {order.deliveryAddress.address},{' '}
                      {order.deliveryAddress.city}, {order.deliveryAddress.state} –{' '}
                      {order.deliveryPincode}
                    </span>
                    <span className="font-mono tabular-nums">
                      GST: {formatINR(order.taxesInr)} · Delivery:{' '}
                      {order.deliveryChargesInr === 0
                        ? 'Complimentary'
                        : formatINR(order.deliveryChargesInr)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
