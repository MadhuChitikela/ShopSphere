import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Star,
  CheckCircle2,
  Tag
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productAPI, categoryAPI } from '../services/api';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          productAPI.getFeatured(8),
          categoryAPI.getAll(),
        ]);
        setFeaturedProducts(prodRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error("Failed to load home page data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSubscribed(false), 5000);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-slate-50 pt-10 pb-16 sm:pb-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-bold tracking-wide">
                <Sparkles size={14} className="text-brand-600" />
                <span>Next-Gen E-Commerce Experience</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
                Discover Curated Quality, <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-sky-500">
                  Engineered to Inspire.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Explore an exclusive collection of premium electronics, contemporary fashion, Scandinavian decor, and athletic footwear with seamless test checkout powered by Razorpay.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/products"
                  className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-brand-600 text-white font-bold rounded-2xl shadow-lg shadow-slate-900/10 hover:shadow-brand-500/25 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingBag size={18} />
                  <span>Explore Catalog</span>
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/products?category=electronics"
                  className="w-full sm:w-auto px-7 py-4 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl border border-slate-200 shadow-sm transition-all text-sm flex items-center justify-center gap-2"
                >
                  <TrendingUp size={18} className="text-brand-600" />
                  <span>Trending Electronics</span>
                </Link>
              </div>

              {/* Guarantees micro-pills */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  <span>Razorpay Test Sandbox</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  <span>Free shipping over ₹500</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  <span>30-Day Easy Returns</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Background decorative blob */}
                <div className="absolute -inset-4 bg-gradient-to-r from-brand-400 to-sky-300 rounded-3xl blur-2xl opacity-20 -z-10"></div>
                
                <div className="bg-white rounded-3xl p-5 shadow-2xl border border-slate-100">
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"
                      alt="Sony WH-1000XM5 Headphones"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute top-3 left-3 bg-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
                      SAVE 15%
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Sony Audio</span>
                      <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                        <Star size={14} className="fill-amber-400" />
                        <span>4.8 (128 reviews)</span>
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      WH-1000XM5 Noise Cancelling Headphones
                    </h3>
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-slate-900">₹25,491</span>
                        <span className="text-xs text-slate-400 line-through">₹29,990</span>
                      </div>
                      <Link
                        to="/products/sony-wh-1000xm5-wireless-headphones"
                        className="px-4 py-2 bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                      >
                        View Deal
                      </Link>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Featured Categories Carousel / Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Curated Collections</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Shop by Department
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 mt-2 sm:mt-0"
          >
            <span>All Categories</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all flex flex-col p-3 text-center"
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 mb-3">
                <img
                  src={cat.image_url || 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <h3 className="text-xs font-bold text-slate-800 group-hover:text-brand-600 transition-colors truncate">
                {cat.name}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {cat.product_count} Items
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Top Picks</span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Featured & Trending Products
            </h2>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 mt-2 sm:mt-0"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-white border border-slate-100 rounded-2xl p-4 animate-pulse space-y-4">
                <div className="aspect-square bg-slate-100 rounded-xl"></div>
                <div className="h-4 bg-slate-100 rounded w-1/3"></div>
                <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                <div className="h-8 bg-slate-100 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Special Promotional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white p-8 sm:p-12 shadow-xl border border-slate-800">
          <div className="max-w-xl space-y-4 relative z-10">
            <span className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
              <Tag size={13} /> Limited Time Showcase
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Upgrade Your Tech & Style. Get Up to 25% Off.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Experience audiophile wireless sound, smart titanium wearables, and handcrafted calfskin jackets with complimentary nationwide express delivery.
            </p>
            <div className="pt-2">
              <Link
                to="/products?sort=popularity"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-slate-900 hover:bg-brand-50 font-bold rounded-xl text-sm transition-all shadow-md"
              >
                <span>Shop Best-Sellers</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Guarantee Perks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-shadow space-y-2">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Truck size={24} />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Speedy Reliable Shipping</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every order over ₹500 ships completely free with tracked parcel delivery and status notifications.
            </p>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-shadow space-y-2">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Razorpay Test Integration</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Server-side cryptographic HMAC SHA-256 signature verification ensuring 100% reliable test transactions.
            </p>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow transition-shadow space-y-2">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <RotateCcw size={24} />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Guaranteed Satisfaction</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              30-day no-questions-asked refund policy. Returned products automatically restore inventory stock.
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Stay Connected</span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Subscribe for Drops & Private Deals
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Join 45,000+ conscious shoppers receiving weekly product updates, exclusive vouchers, and early access.
          </p>

          {newsletterSubscribed ? (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl max-w-md mx-auto">
              ✓ Thank you for subscribing! Check your inbox for your 10% welcome voucher.
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2">
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-white border border-slate-200 text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-slate-900 hover:bg-brand-600 text-white font-bold text-sm rounded-xl transition-colors shadow-sm"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
};

export default Home;
