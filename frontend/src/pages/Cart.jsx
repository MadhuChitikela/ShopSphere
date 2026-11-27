import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeFromCart, clearCart, loading } = useCart();

  const freeShippingThreshold = 500;
  const netItemsTotal = (cart.subtotal || 0) - (cart.discount_amount || 0);
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - netItemsTotal);
  const shippingProgress = Math.min(100, (netItemsTotal / freeShippingThreshold) * 100);

  if (loading && (!cart.items || cart.items.length === 0)) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-slate-500 font-semibold">Updating shopping cart...</p>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <ShoppingBag size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Your Shopping Cart is Empty</h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
          Looks like you haven't added anything to your cart yet. Explore our curated collections to get started!
        </p>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition-all shadow-md"
          >
            <ShoppingBag size={16} />
            <span>Start Shopping</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            You have <span className="font-bold text-slate-800">{cart.total_items}</span> item{cart.total_items !== 1 ? 's' : ''} in your cart
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-slate-400 hover:text-rose-600 font-semibold transition-colors flex items-center gap-1"
        >
          <Trash2 size={14} />
          <span>Clear Cart</span>
        </button>
      </div>

      {/* Free Shipping Alert Bar */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Truck size={16} className="text-brand-600" />
            {amountNeededForFreeShipping === 0 ? (
              <span className="text-emerald-700 font-bold">🎉 Congratulations! You unlocked Free Express Delivery!</span>
            ) : (
              <span>Add <strong className="text-brand-600">₹{amountNeededForFreeShipping.toLocaleString('en-IN')}</strong> more to get Free Delivery!</span>
            )}
          </div>
          <span className="text-slate-400 text-[11px]">{Math.round(shippingProgress)}%</span>
        </div>
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-brand-600 h-full rounded-full transition-all duration-500"
            style={{ width: `${shippingProgress}%` }}
          ></div>
        </div>
      </div>

      {/* Main Grid: Cart Items List + Order Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => {
            const prod = item.product;
            const primaryImg = prod.images && prod.images.length > 0
              ? prod.images[0].image_url
              : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-100 rounded-2xl p-4 sm:p-5 shadow-sm hover:border-slate-200 transition-all flex flex-col sm:flex-row items-center gap-4"
              >
                {/* Thumbnail */}
                <Link
                  to={`/products/${prod.slug || prod.id}`}
                  className="w-24 h-24 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0"
                >
                  <img src={primaryImg} alt={prod.name} className="w-full h-full object-cover" />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0 text-center sm:text-left space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                    {prod.brand}
                  </span>
                  <Link
                    to={`/products/${prod.slug || prod.id}`}
                    className="block text-sm font-bold text-slate-800 hover:text-brand-600 truncate transition-colors"
                  >
                    {prod.name}
                  </Link>

                  <div className="flex items-center justify-center sm:justify-start gap-2 pt-0.5">
                    <span className="text-sm font-bold text-slate-900">
                      ₹{prod.final_price?.toLocaleString('en-IN')}
                    </span>
                    {prod.discount_percent > 0 && (
                      <span className="text-xs text-slate-400 line-through">
                        ₹{prod.price?.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="p-2 text-slate-500 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-slate-800">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= prod.stock}
                      className="p-2 text-slate-500 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right w-24 hidden sm:block">
                    <p className="text-sm font-bold text-slate-900">
                      ₹{item.total?.toLocaleString('en-IN')}
                    </p>
                    {item.discount_amount > 0 && (
                      <p className="text-[10px] text-emerald-600 font-semibold">
                        Saved ₹{item.discount_amount}
                      </p>
                    )}
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-brand-600 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

        {/* Order Summary Sticky Card */}
        <div className="lg:col-span-4 sticky top-28">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Order Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal ({cart.total_items} items)</span>
                <span className="font-semibold text-slate-900">₹{cart.subtotal?.toLocaleString('en-IN')}</span>
              </div>

              {cart.discount_amount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-semibold">
                  <span>Product Savings</span>
                  <span>-₹{cart.discount_amount?.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-slate-600">
                <span>Estimated Shipping</span>
                <span>
                  {cart.shipping_fee === 0 ? (
                    <strong className="text-emerald-600 font-bold uppercase tracking-wider">Free</strong>
                  ) : (
                    `₹${cart.shipping_fee}`
                  )}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-baseline justify-between text-base">
                <span className="font-bold text-slate-900">Total Amount</span>
                <span className="text-xl font-black text-slate-900">
                  ₹{cart.total_amount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-slate-900 hover:bg-brand-600 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} />
            </button>

            <div className="pt-2 text-[11px] text-slate-400 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-slate-500 font-medium">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span>Razorpay Test Sandbox Guarantee</span>
              </div>
              <p>Safe & encrypted payments. No actual credit card charge.</p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default Cart;
