import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Package,
  Printer,
  ChevronLeft,
  MapPin,
  CreditCard,
  ShieldCheck,
  Clock,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { orderAPI } from '../services/api';
import OrderTimeline from '../components/OrderTimeline';

const OrderDetails = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const res = await orderAPI.getById(orderId);
      setOrder(res.data);
    } catch (err) {
      console.error("Failed to load order:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order? Reserved stock will be returned.")) {
      return;
    }
    try {
      setCancelling(true);
      await orderAPI.cancel(order.id);
      await fetchOrder();
      alert("Order cancelled successfully.");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-slate-500 font-semibold">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertTriangle size={48} className="text-amber-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Order Not Found</h2>
        <Link to="/my-orders" className="text-xs font-bold text-brand-600 hover:underline">
          Return to My Orders
        </Link>
      </div>
    );
  }

  let addressSnapshot = {};
  try {
    addressSnapshot = JSON.parse(order.shipping_address_snapshot || '{}');
  } catch (e) {
    addressSnapshot = {};
  }

  const canCancel = order.status === 'pending' || order.status === 'confirmed';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 print:p-0 print:m-0">
      
      {/* Back button & Action Bar */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to="/my-orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ChevronLeft size={16} />
          <span>Back to Order History</span>
        </Link>

        <div className="flex items-center gap-3">
          {canCancel && (
            <button
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 border border-rose-200"
            >
              <RotateCcw size={14} />
              <span>{cancelling ? 'Cancelling...' : 'Cancel Order'}</span>
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Printer size={14} />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>

      {/* Main Order Receipt Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
        
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider block mb-1">
              ShopSphere Receipt
            </span>
            <h1 className="text-2xl font-black text-slate-900 font-mono tracking-tight">
              {order.order_number}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Placed on {new Date(order.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-400 block mb-1">Total Paid</span>
            <span className="text-3xl font-black text-slate-900">
              ₹{order.total_amount?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Visual Tracking Progress */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Order Lifecycle Progress
          </h3>
          <OrderTimeline status={order.status} />
        </div>

        {/* Info Grid: Delivery Address & Payment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
          
          {/* Shipping Info */}
          <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <MapPin size={16} className="text-brand-600" />
              <span>Delivery Address</span>
            </div>
            <p className="font-semibold text-slate-900">{addressSnapshot.full_name}</p>
            <p className="text-slate-600 leading-relaxed">
              {addressSnapshot.street}, {addressSnapshot.city}, {addressSnapshot.state} - {addressSnapshot.postal_code}
            </p>
            <p className="text-slate-500 font-mono">{addressSnapshot.phone}</p>
          </div>

          {/* Payment Info */}
          <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <CreditCard size={16} className="text-emerald-600" />
              <span>Payment Details</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Method</span>
              <span className="font-semibold text-slate-900 capitalize">{order.payment_method}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Payment Status</span>
              <span className="font-bold text-emerald-600 capitalize">{order.payment_status}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-200">
              <span className="text-slate-500">Protection</span>
              <span className="text-slate-700 flex items-center gap-1">
                <ShieldCheck size={13} className="text-emerald-500" /> Razorpay Test Verified
              </span>
            </div>
          </div>

        </div>

        {/* Items Table */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Purchased Products
          </h3>
          <div className="border border-slate-100 rounded-2xl overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Price</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items?.map((it) => (
                  <tr key={it.id}>
                    <td className="p-3 flex items-center gap-3">
                      <img
                        src={it.product_image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover bg-slate-50"
                      />
                      <span className="font-semibold text-slate-800">{it.product_name}</span>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-700">{it.quantity}</td>
                    <td className="p-3 text-right text-slate-600">₹{it.price?.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold text-slate-900">₹{it.subtotal?.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Calculations Breakdown */}
        <div className="max-w-xs ml-auto space-y-2 text-xs pt-4 border-t border-slate-100">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-800">₹{order.subtotal?.toLocaleString('en-IN')}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Promotional Discount</span>
              <span>-₹{order.discount_amount?.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-500">
            <span>Shipping</span>
            <span>{order.shipping_fee === 0 ? <strong className="text-emerald-600">Free</strong> : `₹${order.shipping_fee}`}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
            <span>Final Paid</span>
            <span className="text-base font-black">₹{order.total_amount?.toLocaleString('en-IN')}</span>
          </div>
        </div>

      </div>

    </div>
  );
};

export default OrderDetails;
