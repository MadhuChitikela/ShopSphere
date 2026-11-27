import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, ArrowUpDown, X, Check, Search, AlertCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productAPI, categoryAPI } from '../services/api';

const ProductListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // State from URL query params
  const categoryParam = searchParams.get('category') || '';
  const queryParam = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const brandParam = searchParams.get('brand') || '';
  const inStockParam = searchParams.get('in_stock') === 'true';

  // Local state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Price range filters
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [minRating, setMinRating] = useState(searchParams.get('min_rating') || '');

  // Fetch categories and brands on load
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          categoryAPI.getAll(),
          productAPI.getBrands(),
        ]);
        setCategories(catRes.data);
        setBrands(brandRes.data);
      } catch (err) {
        console.error("Failed to load catalog metadata:", err);
      }
    };
    fetchMetadata();
  }, []);

  // Fetch products whenever searchParams change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page: pageParam,
          page_size: 12,
          sort: sortParam,
        };
        if (queryParam) params.q = queryParam;
        if (categoryParam) params.category = categoryParam;
        if (brandParam) params.brand = brandParam;
        if (inStockParam) params.in_stock = true;
        if (searchParams.get('min_price')) params.min_price = parseFloat(searchParams.get('min_price'));
        if (searchParams.get('max_price')) params.max_price = parseFloat(searchParams.get('max_price'));
        if (searchParams.get('min_rating')) params.min_rating = parseFloat(searchParams.get('min_rating'));

        const res = await productAPI.getAll(params);
        setProducts(res.data.items);
        setTotalProducts(res.data.total);
        setTotalPages(res.data.total_pages);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams]);

  const updateFilters = (newParams) => {
    const current = Object.fromEntries(searchParams.entries());
    const merged = { ...current, ...newParams, page: '1' };
    
    // Clean empty values
    Object.keys(merged).forEach((key) => {
      if (merged[key] === '' || merged[key] === null || merged[key] === undefined) {
        delete merged[key];
      }
    });

    setSearchParams(merged);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    updateFilters({ min_price: minPrice, max_price: maxPrice });
  };

  const clearAllFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setMinRating('');
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const current = Object.fromEntries(searchParams.entries());
    setSearchParams({ ...current, page: newPage.toString() });
  };

  return (
    <div className="app-container py-8">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-100 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {queryParam ? `Search: "${queryParam}"` : categoryParam ? `Category: ${categoryParam}` : 'All Products'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing <span className="font-bold text-slate-800">{totalProducts}</span> items available
          </p>
        </div>

        {/* Sorting & Mobile Filter Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-xs font-bold text-slate-700 rounded-xl shadow-sm"
          >
            <Filter size={16} />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold hidden sm:inline">Sort by:</span>
            <select
              value={sortParam}
              onChange={(e) => updateFilters({ sort: e.target.value })}
              className="bg-white border border-slate-200 text-slate-800 font-semibold text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-brand-500"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="popularity">Popularity / Most Reviewed</option>
              <option value="rating">Highest Customer Rating</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="featured">Featured First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Pills */}
      {(categoryParam || brandParam || queryParam || searchParams.get('min_price') || inStockParam || minRating) && (
        <div className="flex flex-wrap items-center gap-2 py-4">
          <span className="text-xs font-semibold text-slate-400">Active filters:</span>
          {categoryParam && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 text-brand-700 text-xs font-semibold rounded-full border border-brand-100">
              Category: {categoryParam}
              <button onClick={() => updateFilters({ category: '' })}><X size={13} /></button>
            </span>
          )}
          {brandParam && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-50 text-brand-700 text-xs font-semibold rounded-full border border-brand-100">
              Brand: {brandParam}
              <button onClick={() => updateFilters({ brand: '' })}><X size={13} /></button>
            </span>
          )}
          {inStockParam && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-100">
              In Stock Only
              <button onClick={() => updateFilters({ in_stock: '' })}><X size={13} /></button>
            </span>
          )}
          <button
            onClick={clearAllFilters}
            className="text-xs text-rose-600 hover:text-rose-700 font-bold ml-2 underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Layout: Sidebar Filters + Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-6">
        
        {/* Desktop Filters Sidebar */}
        <div className="hidden lg:block space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-6">
            
            {/* Categories */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => updateFilters({ category: '' })}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                    !categoryParam ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>All Categories</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => updateFilters({ category: cat.slug })}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                      categoryParam === cat.slug ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[11px] text-slate-400">{cat.product_count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Price Range (₹)
              </h3>
              <form onSubmit={handlePriceApply} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Apply Price
                </button>
              </form>
            </div>

            {/* Brands */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Brands
              </h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => updateFilters({ brand: brandParam === b ? '' : b })}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      brandParam === b ? 'bg-brand-50 text-brand-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{b}</span>
                    {brandParam === b && <Check size={14} className="text-brand-600" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Availability
              </h3>
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 font-medium">
                <input
                  type="checkbox"
                  checked={inStockParam}
                  onChange={(e) => updateFilters({ in_stock: e.target.checked ? 'true' : '' })}
                  className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4 border-slate-300"
                />
                <span>In Stock Products Only</span>
              </label>
            </div>

            {/* Rating Filter */}
            <div className="border-t border-slate-100 pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Customer Rating
              </h3>
              <div className="space-y-1 text-xs">
                {[4, 3, 2].map((r) => (
                  <button
                    key={r}
                    onClick={() => updateFilters({ min_rating: minRating === r.toString() ? '' : r.toString() })}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-colors ${
                      minRating === r.toString() ? 'bg-amber-50 text-amber-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{r}★ and above</span>
                    {minRating === r.toString() && <Check size={14} className="text-amber-600" />}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="bg-white border border-slate-100 rounded-2xl p-4 animate-pulse space-y-4">
                  <div className="aspect-square bg-slate-100 rounded-xl"></div>
                  <div className="h-4 bg-slate-100 rounded w-1/3"></div>
                  <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                  <div className="h-8 bg-slate-100 rounded w-full"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No products match your criteria</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try loosening your filters, clearing your search query, or browsing another category.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-brand-600 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 2xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    disabled={pageParam <= 1}
                    onClick={() => handlePageChange(pageParam - 1)}
                    className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                        p === pageParam
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    disabled={pageParam >= totalPages}
                    onClick={() => handlePageChange(pageParam + 1)}
                    className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      </div>

    </div>
  );
};

export default ProductListing;
