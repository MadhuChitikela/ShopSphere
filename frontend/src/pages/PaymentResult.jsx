import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ArrowRight, Package, ShoppingBag, ShieldCheck, RefreshCw } from 'lucide-react';

const PaymentResult = () => {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status');
  const orderId = searchParams.get('order_id');
  const orderNum = searchParams.get('order_num');
  const reason = searchParams.get('reason');

  const isSuccess = status === 'success';

  // Delivery estimate 3 days in advance
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 3);
  const formattedDelivery = deliveryDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-6">
        <div className="relative inline-flex">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
            <CheckCircle2 size={44} />
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            Razorpay Test Payment Verified
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Order Confirmed!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Thank you for your order. We’ve received your test payment and are preparing your package for express dispatch.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 text-left space-y-4 max-w-lg mx-auto text-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-slate-500">Order Reference</span>
            <span className="font-bold text-slate-900 font-mono text-sm">{orderNum || `ORD-${orderId}`}</span>
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-slate-500">Payment Status</span>
            <span className="font-bold text-emerald-600 flex items-center gap-1">
              <ShieldCheck size={14} /> Completed (Razorpay Test)
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500">Estimated Delivery</span>
            <span className="font-bold text-slate-900">{formattedDelivery}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          {orderId && (
            <Link
              to={`/orders/${orderId}`}
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <Package size={16} />
              <span>Track Order & View Receipt</span>
              <ArrowRight size={16} />
            </Link>
          )}

          <Link
            to="/products"
            className="w-full sm:w-auto px-6 py-3.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingBag size={16} />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16 sm:py-24 text-center space-y-6">
      <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-rose-500/20">
        <AlertTriangle size={40} />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold text-rose-600 uppercase tracking-wider bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
          Transaction Incomplete
        </span>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Payment Was Not Completed
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
          {reason ? decodeURIComponent(reason) : "The transaction was cancelled or declined by the test bank. Don't worry, your cart items are still safely saved."}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
        <Link
          to="/checkout"
          className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition-colors shadow-md flex items-center justify-center gap-2"
        >
          <RefreshCw size={16} />
          <span>Retry Payment</span>
        </Link>

        <Link
          to="/cart"
          className="w-full sm:w-auto px-6 py-3.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold rounded-xl text-xs transition-colors"
        >
          Return to Cart
        </Link>
      </div>
    </div>
  );
};

export default PaymentResult;
