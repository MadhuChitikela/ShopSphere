import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';

const Wishlist = () => {
  const { wishlist, removeFromWishlist, moveToCart, loading } = useWishlist();

  if (loading && wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-slate-500 font-semibold">Loading your wishlist...</p>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <Heart size={40} className="fill-rose-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Your Wishlist is Empty</h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
          Explore products and click the heart icon on any product card to save your favorite items here for later!
        </p>
        <div className="pt-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition-all shadow-md"
          >
            <ShoppingBag size={16} />
            <span>Discover Products</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title */}
      <div className="border-b border-slate-100 pb-4">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          My Saved Wishlist
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {wishlist.length} item{wishlist.length !== 1 ? 's' : ''} saved
        </p>
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((item) => {
          const prod = item.product;
          if (!prod) return null;
          const primaryImg = prod.images && prod.images.length > 0
            ? prod.images[0].image_url
            : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600';

          return (
            <div
              key={item.id}
              className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
            >
              <div className="relative aspect-square overflow-hidden bg-slate-50">
                <img src={primaryImg} alt={prod.name} className="w-full h-full object-cover" />
                <button
                  onClick={() => removeFromWishlist(prod.id)}
                  className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-full shadow-sm transition-colors"
                  title="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                  {prod.brand}
                </span>
                <Link
                  to={`/products/${prod.slug || prod.id}`}
                  className="text-xs font-bold text-slate-800 hover:text-brand-600 line-clamp-2 mt-1 mb-3"
                >
                  {prod.name}
                </Link>

                <div className="mt-auto pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-bold text-slate-900">
                      ₹{prod.final_price?.toLocaleString('en-IN')}
                    </span>
                    {prod.discount_percent > 0 && (
                      <span className="text-xs text-slate-400 line-through">
                        ₹{prod.price?.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => moveToCart(prod.id)}
                    disabled={prod.stock <= 0}
                    className="w-full py-2.5 px-3 bg-slate-900 hover:bg-brand-600 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag size={14} />
                    <span>{prod.stock > 0 ? 'Move to Cart' : 'Out of Stock'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default Wishlist;
