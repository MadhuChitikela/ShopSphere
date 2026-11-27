import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RefreshCw,
  Star,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Plus,
  Minus,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import RatingStars from '../components/RatingStars';
import Modal from '../components/Modal';
import { productAPI, reviewAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const ProductDetails = () => {
  const { slugOrId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { isAuthenticated, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('description'); // 'description', 'reviews'

  // Review modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadProductData = async () => {
    try {
      setLoading(true);
      const prodRes = await productAPI.getByIdOrSlug(slugOrId);
      setProduct(prodRes.data);
      
      const revRes = await reviewAPI.getByProduct(prodRes.data.id);
      setReviews(revRes.data);
    } catch (err) {
      console.error("Failed to load product details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProductData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slugOrId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs font-semibold text-slate-500">Loading product experience...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle size={48} className="text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-800">Product Not Found</h2>
        <p className="text-xs text-slate-500">The requested product could not be located in our catalog.</p>
        <Link to="/products" className="inline-block px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product.id);
  const images = product.images && product.images.length > 0
    ? product.images
    : [{ image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800' }];

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (quantity > product.stock) return;

    try {
      setAddingToCart(true);
      await addToCart(product.id, quantity);
      alert(`Added ${quantity} unit(s) of ${product.name} to your shopping cart!`);
    } catch (err) {
      alert(err.response?.data?.detail || err.message || "Could not add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }
    if (isFavorited) {
      await removeFromWishlist(product.id);
    } else {
      await addToWishlist(product.id);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      await reviewAPI.create({
        product_id: product.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setIsReviewModalOpen(false);
      setReviewTitle('');
      setReviewComment('');
      // Reload product data to get updated review counts and ratings
      await loadProductData();
      alert("Thank you! Your customer review has been published.");
    } catch (err) {
      setReviewError(err.response?.data?.detail || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/" className="hover:text-slate-600">Home</Link>
        <ChevronRight size={13} />
        <Link to="/products" className="hover:text-slate-600">Products</Link>
        {product.category && (
          <>
            <ChevronRight size={13} />
            <Link to={`/products?category=${product.category.slug}`} className="hover:text-slate-600">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight size={13} />
        <span className="text-slate-700 font-semibold truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          {/* Large Image Frame */}
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-50 border border-slate-100 shadow-sm">
            <img
              src={images[selectedImage]?.image_url}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {product.discount_percent > 0 && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                {Math.round(product.discount_percent)}% OFF
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    selectedImage === idx
                      ? 'border-brand-600 ring-2 ring-brand-100'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Actions & Specs */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">
              {product.brand}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1 leading-snug">
              {product.name}
            </h1>

            {/* Rating & Reviews Jump */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1.5">
                <RatingStars rating={product.rating} size={16} />
                <span className="text-sm font-bold text-slate-800">
                  {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
                </span>
              </div>
              <span className="text-slate-300">&bull;</span>
              <button
                onClick={() => setActiveTab('reviews')}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                {product.review_count} Customer Review{product.review_count !== 1 ? 's' : ''}
              </button>
            </div>
          </div>

          {/* Pricing Area */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-slate-900">
                ₹{product.final_price?.toLocaleString('en-IN')}
              </span>
              {product.discount_percent > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    ₹{product.price?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full">
                    Save ₹{(product.price - product.final_price).toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              Inclusive of all taxes &bull; Free delivery applicable at checkout
            </p>
          </div>

          {/* Stock Status */}
          <div>
            {product.stock > 0 ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-100 inline-flex">
                <CheckCircle2 size={16} />
                <span>In Stock ({product.stock} units available)</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-rose-700 bg-rose-50 px-3.5 py-2 rounded-xl border border-rose-100 inline-flex">
                <AlertCircle size={16} />
                <span>Currently Out of Stock</span>
              </div>
            )}
          </div>

          {/* Quantity Selector & Cart CTA */}
          {product.stock > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantity:</span>
                <div className="flex items-center border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-xs font-bold text-slate-800">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-xs text-slate-400">Max: {product.stock}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="flex-1 py-4 bg-slate-900 hover:bg-brand-600 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
                >
                  {addingToCart ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      <span>Add to Shopping Cart</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleWishlistToggle}
                  className={`p-4 rounded-2xl border transition-all ${
                    isFavorited
                      ? 'border-rose-200 bg-rose-50 text-rose-500'
                      : 'border-slate-200 bg-white text-slate-500 hover:text-rose-500 hover:border-slate-300'
                  }`}
                  title={isFavorited ? 'Remove from wishlist' : 'Save to wishlist'}
                >
                  <Heart size={20} className={isFavorited ? 'fill-rose-500' : ''} />
                </button>
              </div>
            </div>
          )}

          {/* Reassurance Grid */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <Truck size={18} className="text-brand-600 mx-auto" />
              <p className="text-[11px] font-bold text-slate-800">Free Delivery</p>
              <p className="text-[10px] text-slate-400">On orders over ₹500</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <ShieldCheck size={18} className="text-emerald-600 mx-auto" />
              <p className="text-[11px] font-bold text-slate-800">Razorpay Test</p>
              <p className="text-[10px] text-slate-400">Encrypted payment</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <RefreshCw size={18} className="text-amber-600 mx-auto" />
              <p className="text-[11px] font-bold text-slate-800">30-Day Returns</p>
              <p className="text-[10px] text-slate-400">Instant restock</p>
            </div>
          </div>

        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200">
        <div className="flex items-center gap-8">
          <button
            onClick={() => setActiveTab('description')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'description'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Product Overview
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'reviews'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <span>Customer Reviews</span>
            <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-600">
              {reviews.length}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'description' && (
        <div className="space-y-6 max-w-3xl">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h3 className="text-base font-bold text-slate-900 mb-3">Specifications</h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block mb-0.5">Brand</span>
                <span className="font-bold text-slate-800">{product.brand}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block mb-0.5">Category</span>
                <span className="font-bold text-slate-800">{product.category?.name}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block mb-0.5">SKU / Item ID</span>
                <span className="font-bold text-slate-800">SPH-{product.id.toString().padStart(6, '0')}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block mb-0.5">Stock Status</span>
                <span className="font-bold text-slate-800">{product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-8">
          
          {/* Review Summary Bar & Action */}
          <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="text-center sm:text-left">
                <div className="text-5xl font-black text-slate-900">
                  {product.rating > 0 ? product.rating.toFixed(1) : '5.0'}
                </div>
                <div className="mt-1">
                  <RatingStars rating={product.rating || 5} size={18} />
                </div>
                <p className="text-xs text-slate-400 mt-1">Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
              </div>
            </div>

            <button
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
                  return;
                }
                setIsReviewModalOpen(true);
              }}
              className="px-6 py-3 bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition-colors shadow-sm flex items-center gap-2"
            >
              <MessageSquare size={16} />
              <span>Write a Customer Review</span>
            </button>
          </div>

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-white border border-slate-100 rounded-2xl p-8 space-y-2">
              <Sparkles size={32} className="text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No reviews yet for this product</p>
              <p className="text-xs text-slate-400">Be the first verified customer to share your thoughts!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                        {rev.user?.name ? rev.user.name[0].toUpperCase() : 'U'}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{rev.user?.name || 'Customer'}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <RatingStars rating={rev.rating} size={13} />
                          {rev.is_verified_purchase && (
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 size={11} /> Verified Buyer
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  {rev.title && (
                    <h4 className="text-sm font-bold text-slate-800">{rev.title}</h4>
                  )}
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* Write a Review Modal */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title={`Review: ${product.name}`}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          {reviewError && (
            <div className="p-3 bg-rose-50 text-rose-700 border border-rose-200 text-xs rounded-xl">
              {reviewError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Your Overall Rating
            </label>
            <div className="flex items-center gap-3 pt-1">
              <RatingStars
                rating={reviewRating}
                size={28}
                interactive={true}
                onRatingChange={(r) => setReviewRating(r)}
              />
              <span className="text-xs font-bold text-amber-600">{reviewRating} out of 5 Stars</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Review Title (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Exceptional sound clarity and build quality!"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Detailed Feedback *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Tell other shoppers what you loved or what could be improved..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full text-xs p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsReviewModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className="px-6 py-2.5 bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
            >
              {submittingReview ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default ProductDetails;
