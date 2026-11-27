import React, { useState } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, AlertCircle, Sparkles, Smartphone, Landmark, Lock } from 'lucide-react';
import Modal from './Modal';

const RazorpayModal = ({ isOpen, onClose, rzpData, onPaymentSuccess, onPaymentFailure }) => {
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [testUpiId, setTestUpiId] = useState('success@razorpay');

  if (!rzpData) return null;

  const handleSimulateSuccess = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentSuccess({
        order_id: rzpData.order_id,
        razorpay_order_id: rzpData.razorpay_order_id,
        razorpay_payment_id: `pay_${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
        razorpay_signature: 'mock_signature_success',
      });
    }, 1200);
  };

  const handleSimulateFailure = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentFailure({
        order_id: rzpData.order_id,
        razorpay_order_id: rzpData.razorpay_order_id,
        error_message: 'User cancelled transaction or test bank declined card',
      });
    }, 800);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Razorpay Secure Payment (Test Mode)" maxWidth="max-w-md">
      <div className="space-y-5">
        
        {/* Sandbox Badge & Order Summary */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-5 shadow-inner">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles size={11} /> Sandbox Test Mode
            </span>
            <span className="text-xs text-blue-200">256-bit SSL</span>
          </div>
          <p className="text-xs text-blue-200">Amount to Pay</p>
          <div className="text-3xl font-black text-white mt-0.5">
            ₹{(rzpData.amount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-blue-200 mt-1 font-mono">
            Order #{rzpData.order_number} &bull; {rzpData.razorpay_order_id}
          </p>
        </div>

        {/* Payment Method Selector */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
            Choose Payment Mode
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSelectedMethod('card')}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                selectedMethod === 'card'
                  ? 'border-brand-600 bg-brand-50 text-brand-700 font-bold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CreditCard size={20} />
              <span className="text-xs">Card</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('upi')}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                selectedMethod === 'upi'
                  ? 'border-brand-600 bg-brand-50 text-brand-700 font-bold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Smartphone size={20} />
              <span className="text-xs">UPI / QR</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMethod('netbanking')}
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                selectedMethod === 'netbanking'
                  ? 'border-brand-600 bg-brand-50 text-brand-700 font-bold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Landmark size={20} />
              <span className="text-xs">Netbanking</span>
            </button>
          </div>
        </div>

        {/* Selected Method Details */}
        {selectedMethod === 'card' && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-600 flex items-center justify-between">
              <span>Test Card Information</span>
              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">Pre-filled</span>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Card Number</label>
              <div className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-mono text-slate-700">
                4111 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 1111
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Valid Thru</label>
                <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-mono text-slate-700">
                  12/28
                </div>
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">CVV</label>
                <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-mono text-slate-700">
                  123
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedMethod === 'upi' && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">Virtual Payment Address (VPA)</label>
            <input
              type="text"
              value={testUpiId}
              onChange={(e) => setTestUpiId(e.target.value)}
              className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-xs font-mono text-slate-800 focus:outline-none"
            />
            <p className="text-[11px] text-slate-400">Use <code className="bg-slate-200 px-1 rounded">success@razorpay</code> for automatic approval</p>
          </div>
        )}

        {selectedMethod === 'netbanking' && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-600 space-y-2">
            <p className="font-semibold text-slate-800">Popular Test Banks:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-center font-medium">HDFC Bank (Test)</span>
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-center font-medium">ICICI Bank (Test)</span>
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-center font-medium">SBI (Test)</span>
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-center font-medium">Axis Bank (Test)</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={handleSimulateSuccess}
            disabled={isProcessing}
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <CheckCircle2 size={18} />
                <span>Simulate Successful Payment (Test)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSimulateFailure}
            disabled={isProcessing}
            className="w-full py-2.5 px-4 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <AlertCircle size={15} />
            <span>Simulate Payment Failure / Decline</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 border-t border-slate-100 pt-3">
          <Lock size={12} className="text-emerald-500" />
          <span>Testing environment &bull; No real money will be charged</span>
        </div>

      </div>
    </Modal>
  );
};

export default RazorpayModal;
