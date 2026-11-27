import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Truck, RefreshCw, Headphones, CreditCard, Lock } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Value Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center flex-shrink-0">
              <Truck size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Free Express Shipping</h4>
              <p className="text-xs text-slate-400 mt-0.5">Complimentary delivery on orders over ₹500</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Razorpay Secured</h4>
              <p className="text-xs text-slate-400 mt-0.5">256-bit encrypted test mode checkout</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <RefreshCw size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Hassle-Free Returns</h4>
              <p className="text-xs text-slate-400 mt-0.5">30-day effortless return policy</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center flex-shrink-0">
              <Headphones size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">24/7 Expert Support</h4>
              <p className="text-xs text-slate-400 mt-0.5">Dedicated concierge team ready to help</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 py-12 border-b border-slate-800 text-sm">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-sky-400 flex items-center justify-center text-white">
                <Sparkles size={20} />
              </div>
              <span className="text-xl font-black text-white">
                Shop<span className="text-brand-400">Sphere</span>
              </span>
            </Link>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              ShopSphere is a next-generation full-stack e-commerce experience engineered with FastAPI, PostgreSQL, React, and Razorpay test payments. Built with attention to performance, security, and responsive UI design.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Lock size={14} className="text-emerald-400" />
              <span>PCI-DSS Compliant • Razorpay Sandbox Active</span>
            </div>
          </div>

          {/* Catalog */}
          <div>
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-4">Shop</h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/products?category=electronics" className="hover:text-white transition-colors">Electronics & Audio</Link></li>
              <li><Link to="/products?category=fashion" className="hover:text-white transition-colors">Fashion & Apparel</Link></li>
              <li><Link to="/products?category=home-living" className="hover:text-white transition-colors">Home & Living</Link></li>
              <li><Link to="/products?category=footwear" className="hover:text-white transition-colors">Performance Footwear</Link></li>
              <li><Link to="/products?category=beauty" className="hover:text-white transition-colors">Beauty & Wellness</Link></li>
              <li><Link to="/products" className="hover:text-white transition-colors font-medium text-brand-400">All Products</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-4">Customer Account</h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/profile" className="hover:text-white transition-colors">My Profile</Link></li>
              <li><Link to="/my-orders" className="hover:text-white transition-colors">Order History & Tracking</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link to="/admin" className="hover:text-amber-400 transition-colors font-medium">Admin Dashboard</Link></li>
            </ul>
          </div>

          {/* Tech Stack Highlights */}
          <div>
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-4">Architecture</h5>
            <div className="flex flex-wrap gap-1.5">
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">React 18</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">FastAPI</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">PostgreSQL</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">SQLAlchemy</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">Razorpay</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">Tailwind CSS</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">Docker</span>
              <span className="text-[11px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">JWT Auth</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} ShopSphere Inc. Modern Full-Stack E-Commerce Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Overview</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
