import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Check } from 'lucide-react';
import RatingStars from './RatingStars';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const isFavorited = isInWishlist(product.id);
  const primaryImage = product.images && product.images.length > 0
    ? product.images[0].image_url
    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600';

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    try {
      if (isFavorited) {
        await removeFromWishlist(product.id);
      } else {
        await addToWishlist(product.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (product.stock <= 0) return;

    try {
      setAdding(true);
      await addToCart(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      alert(err.response?.data?.detail || err.message || "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group relative bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl hover:border-slate-200 transition-all duration-300 flex flex-col h-full">
      {/* Top badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.discount_percent > 0 && (
          <span className="bg-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            {Math.round(product.discount_percent)}% OFF
          </span>
        )}
        {product.is_featured && (
          <span className="bg-brand-600 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
            Featured
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={handleWishlistToggle}
        className={`absolute top-3 right-3 z-10 p-2.5 rounded-full backdrop-blur-md transition-all shadow-sm ${
          isFavorited
            ? 'bg-rose-50 text-rose-500 hover:bg-rose-100'
            : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white'
        }`}
        title={isFavorited ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <Heart size={18} className={isFavorited ? 'fill-rose-500' : ''} />
      </button>

      {/* Product Image Area */}
      <Link to={`/products/${product.slug || product.id}`} className="block relative aspect-square overflow-hidden bg-slate-50">
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-full shadow">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Card Content */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Brand */}
        <div className="text-xs font-semibold uppercase tracking-wider text-brand-600 mb-1">
          {product.brand}
        </div>

        {/* Title */}
        <Link
          to={`/products/${product.slug || product.id}`}
          className="text-sm font-semibold text-slate-800 hover:text-brand-600 line-clamp-2 mb-2 transition-colors"
          title={product.name}
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3 mt-auto">
          <RatingStars rating={product.rating} size={14} />
          <span className="text-xs font-medium text-slate-500">
            {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
          </span>
          {product.review_count > 0 && (
            <span className="text-xs text-slate-400">({product.review_count})</span>
          )}
        </div>

        {/* Price & Add to Cart Action */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-slate-900">
                ₹{product.final_price?.toLocaleString('en-IN')}
              </span>
              {product.discount_percent > 0 && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{product.price?.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {product.stock > 0 && product.stock <= 8 && (
              <p className="text-[11px] font-medium text-amber-600 mt-0.5">
                Only {product.stock} left in stock!
              </p>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0 || adding}
            className={`p-2.5 rounded-xl transition-all flex items-center justify-center ${
              added
                ? 'bg-emerald-600 text-white'
                : product.stock <= 0
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-slate-900 hover:bg-brand-600 text-white shadow-sm hover:shadow'
            }`}
            title={product.stock <= 0 ? 'Out of stock' : 'Add to cart'}
          >
            {added ? (
              <Check size={18} className="animate-bounce" />
            ) : (
              <ShoppingBag size={18} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
