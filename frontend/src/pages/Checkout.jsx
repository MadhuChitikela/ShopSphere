import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  Truck,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Phone,
  User as UserIcon,
  Home
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { addressAPI, orderAPI, paymentAPI } from '../services/api';
import Modal from '../components/Modal';
import RazorpayModal from '../components/RazorpayModal';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Add new address modal state
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newFullName, setNewFullName] = useState(user?.name || '');
  const [newPhone, setNewPhone] = useState(user?.phone || '');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPostalCode, setNewPostalCode] = useState('');
  const [newCountry, setNewCountry] = useState('India');
  const [isDefaultAddr, setIsDefaultAddr] = useState(true);

  // Razorpay payment state
  const [isRzpModalOpen, setIsRzpModalOpen] = useState(false);
  const [rzpOrderData, setRzpOrderData] = useState(null);
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        setLoading(true);
        const res = await addressAPI.getAll();
        setAddresses(res.data);
        if (res.data.length > 0) {
          const defaultAddr = res.data.find(a => a.is_default) || res.data[0];
          setSelectedAddressId(defaultAddr.id);
        }
      } catch (err) {
        console.error("Failed to load addresses:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAddresses();
  }, []);

  // Save new address handler
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await addressAPI.create({
        full_name: newFullName,
        phone: newPhone,
        street: newStreet,
        city: newCity,
        state: newState,
        postal_code: newPostalCode,
        country: newCountry,
        is_default: isDefaultAddr,
      });
      setAddresses(prev => [res.data, ...prev]);
      setSelectedAddressId(res.data.id);
      setIsAddAddressOpen(false);
      // Reset form
      setNewStreet('');
      setNewCity('');
      setNewState('');
      setNewPostalCode('');
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to save address");
    }
  };

  // Main checkout submit handler
  const handleProceedToPayment = async () => {
    setErrorMessage('');
    if (!selectedAddressId) {
      setErrorMessage("Please select or add a shipping address");
      return;
    }
    if (!cart.items || cart.items.length === 0) {
      setErrorMessage("Your cart is empty");
      return;
    }

    try {
      setIsSubmitting(true);

      // Step 1: Create Order in database
      const orderRes = await orderAPI.create({
        address_id: selectedAddressId,
        payment_method: "razorpay",
        notes: orderNotes,
      });
      const order = orderRes.data;
      setCreatedOrder(order);

      // Step 2: Request Razorpay Order Creation
      const rzpRes = await paymentAPI.createRazorpayOrder(order.id);
      const rzpData = rzpRes.data;
      setRzpOrderData(rzpData);

      // Step 3: Trigger payment modal
      // If native window.Razorpay is loaded with valid online checkout
      if (window.Razorpay && !rzpData.is_test_mode && rzpData.key_id && !rzpData.key_id.includes('mock')) {
        const options = {
          key: rzpData.key_id,
          amount: rzpData.amount,
          currency: rzpData.currency,
          name: "ShopSphere Store",
          description: `Order #${rzpData.order_number}`,
          order_id: rzpData.razorpay_order_id,
          handler: async (response) => {
            await handlePaymentSuccess({
              order_id: order.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          },
          prefill: {
            name: user?.name,
            email: user?.email,
            contact: user?.phone,
          },
          theme: { color: "#0284c7" },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // High fidelity test mode simulator modal
        setIsRzpModalOpen(true);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.response?.data?.detail || err.message || "Failed to initialize order checkout");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSuccess = async (verifyPayload) => {
    try {
      setIsRzpModalOpen(false);
      // Verify payment with backend cryptographically
      const verifiedRes = await paymentAPI.verifyRazorpayPayment(verifyPayload);
      await fetchCart(); // Refresh cart to empty state
      navigate(`/payment/result?status=success&order_id=${verifyPayload.order_id}&order_num=${createdOrder?.order_number || ''}`);
    } catch (err) {
      alert("Payment verification error: " + (err.response?.data?.detail || err.message));
      navigate(`/payment/result?status=failure&order_id=${verifyPayload.order_id}`);
    }
  };

  const handlePaymentFailure = async (failurePayload) => {
    setIsRzpModalOpen(false);
    try {
      await paymentAPI.reportPaymentFailed(failurePayload.order_id);
    } catch (e) {
      console.error(e);
    }
    navigate(`/payment/result?status=failure&order_id=${failurePayload.order_id}&reason=${encodeURIComponent(failurePayload.error_message)}`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-slate-500 font-semibold">Loading checkout details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title */}
      <div className="border-b border-slate-100 pb-4">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Secure Checkout
        </h1>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span>Encrypted Razorpay Sandbox Checkout &bull; Test Mode</span>
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Checkout Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Delivery Address & Notes */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Address Selection Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-brand-600" />
                <h2 className="text-base font-bold text-slate-900">1. Delivery Address</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddAddressOpen(true)}
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                <Plus size={14} />
                <span>Add New Address</span>
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-3">
                <p className="text-xs text-slate-500">No saved shipping addresses found.</p>
                <button
                  onClick={() => setIsAddAddressOpen(true)}
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl"
                >
                  Create Shipping Address
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => {
                  const isSelected = selectedAddressId === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`cursor-pointer p-4 rounded-2xl border-2 transition-all relative ${
                        isSelected
                          ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                          : 'border-slate-100 hover:border-slate-200 bg-white'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-3 right-3 text-brand-600">
                          <CheckCircle2 size={18} />
                        </div>
                      )}
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{addr.full_name}</span>
                          {addr.is_default && (
                            <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 leading-relaxed">
                          {addr.street}, {addr.city}, {addr.state} - {addr.postal_code}
                        </p>
                        <p className="text-slate-400 font-mono text-[11px] pt-1">{addr.phone}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Shipping Method Card */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Truck size={20} className="text-brand-600" />
              <h2 className="text-base font-bold text-slate-900">2. Shipping Method</h2>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-800">Standard Tracked Express Delivery</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Estimated delivery: 2-4 business days</p>
              </div>
              <span className="font-bold text-emerald-600 uppercase tracking-wider text-xs">
                {cart.shipping_fee === 0 ? 'Free' : `₹${cart.shipping_fee}`}
              </span>
            </div>
          </div>

          {/* Order Delivery Notes */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900">3. Delivery Instructions (Optional)</h2>
            <textarea
              rows={2}
              placeholder="e.g. Leave with security guard, call upon arrival..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              className="w-full text-xs p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
            />
          </div>

        </div>

        {/* Right Column: Order Review & Razorpay Pay Button */}
        <div className="lg:col-span-4 sticky top-28 space-y-4">
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Order Items ({cart.total_items})
            </h3>

            {/* Micro items list */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {cart.items?.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img
                    src={item.product?.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover bg-slate-50 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{item.product?.name}</p>
                    <p className="text-slate-400 text-[11px]">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-slate-900">₹{item.total?.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="border-t border-slate-100 pt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">₹{cart.subtotal?.toLocaleString('en-IN')}</span>
              </div>
              {cart.discount_amount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-semibold">
                  <span>Discount</span>
                  <span>-₹{cart.discount_amount?.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span>{cart.shipping_fee === 0 ? <strong className="text-emerald-600">Free</strong> : `₹${cart.shipping_fee}`}</span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex items-baseline justify-between text-base">
                <span className="font-bold text-slate-900">Payable Total</span>
                <span className="text-2xl font-black text-slate-900">
                  ₹{cart.total_amount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Razorpay Trigger Button */}
            <button
              onClick={handleProceedToPayment}
              disabled={isSubmitting || !selectedAddressId}
              className="w-full py-4 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white font-bold rounded-2xl shadow-lg shadow-blue-700/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <CreditCard size={18} />
                  <span>Pay with Razorpay (Test Mode)</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
              <Sparkles size={13} className="text-amber-500" />
              <span>Razorpay Test Sandbox &bull; Instant Simulation</span>
            </div>

          </div>
        </div>

      </div>

      {/* Add New Address Modal */}
      <Modal
        isOpen={isAddAddressOpen}
        onClose={() => setIsAddAddressOpen(false)}
        title="Add New Delivery Address"
      >
        <form onSubmit={handleSaveAddress} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Phone Number *
            </label>
            <input
              type="text"
              required
              placeholder="+91 98765 43210"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Street Address & Landmark *
            </label>
            <input
              type="text"
              required
              placeholder="Apartment, suite, building, street..."
              value={newStreet}
              onChange={(e) => setNewStreet(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="Bengaluru"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                State *
              </label>
              <input
                type="text"
                required
                placeholder="Karnataka"
                value={newState}
                onChange={(e) => setNewState(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Postal Code *
              </label>
              <input
                type="text"
                required
                placeholder="560001"
                value={newPostalCode}
                onChange={(e) => setNewPostalCode(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Country
              </label>
              <input
                type="text"
                disabled
                value={newCountry}
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isDefaultAddr}
                onChange={(e) => setIsDefaultAddr(e.target.checked)}
                className="rounded text-brand-600 w-4 h-4"
              />
              <span className="text-xs text-slate-600 font-semibold">Set as default shipping address</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddAddressOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
            >
              Save Address
            </button>
          </div>
        </form>
      </Modal>

      {/* Razorpay Interactive Test Simulator Modal */}
      <RazorpayModal
        isOpen={isRzpModalOpen}
        onClose={() => setIsRzpModalOpen(false)}
        rzpData={rzpOrderData}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentFailure={handlePaymentFailure}
      />

    </div>
  );
};

export default Checkout;
