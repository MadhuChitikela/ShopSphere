import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, Clock, CheckCircle2, Truck, AlertCircle, ShoppingBag } from 'lucide-react';
import { orderAPI } from '../services/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = async (status = '', page = 1) => {
    try {
      setLoading(true);
      const params = { page, page_size: 10 };
      if (status) params.status = status;
      const res = await orderAPI.getMyOrders(params);
      setOrders(res.data.items);
      setTotalPages(res.data.total_pages);
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(selectedStatus, currentPage);
  }, [selectedStatus, currentPage]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="bg-sky-50 text-sky-700 font-bold px-2.5 py-1 rounded-full text-[11px] border border-sky-100">Confirmed</span>;
      case 'processing':
        return <span className="bg-blue-50 text-blue-700 font-bold px-2.5 py-1 rounded-full text-[11px] border border-blue-100">Processing</span>;
      case 'shipped':
        return <span className="bg-amber-50 text-amber-700 font-bold px-2.5 py-1 rounded-full text-[11px] border border-amber-100">Shipped</span>;
      case 'delivered':
        return <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full text-[11px] border border-emerald-100">Delivered</span>;
      case 'cancelled':
        return <span className="bg-rose-50 text-rose-700 font-bold px-2.5 py-1 rounded-full text-[11px] border border-rose-100">Cancelled</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-full text-[11px]">Pending</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title */}
      <div className="border-b border-slate-100 pb-4">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          My Order History
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review previous purchases, tracking timelines, and printable invoices
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs font-bold">
        {[
          { label: 'All Orders', value: '' },
          { label: 'Pending', value: 'pending' },
          { label: 'Confirmed', value: 'confirmed' },
          { label: 'Processing', value: 'processing' },
          { label: 'Shipped', value: 'shipped' },
          { label: 'Delivered', value: 'delivered' },
          { label: 'Cancelled', value: 'cancelled' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setSelectedStatus(tab.value);
              setCurrentPage(1);
            }}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
              selectedStatus === tab.value
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-semibold">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
            <Package size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Orders Placed Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Browse our trending products to discover items you love.
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="px-6 py-3 bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition-colors shadow-sm inline-flex items-center gap-2"
            >
              <ShoppingBag size={14} />
              <span>Browse Catalog</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:border-slate-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Order Meta */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-sm text-slate-900">
                    {order.order_number}
                  </span>
                  {getStatusBadge(order.status)}
                </div>
                <p className="text-xs text-slate-400">
                  Placed on {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>

                {/* Items preview thumbnails */}
                <div className="flex items-center gap-2 pt-2">
                  {order.items?.slice(0, 4).map((it) => (
                    <img
                      key={it.id}
                      src={it.product_image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                      alt={it.product_name}
                      title={`${it.product_name} (x${it.quantity})`}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-50 border border-slate-100"
                    />
                  ))}
                  {order.items?.length > 4 && (
                    <span className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 font-bold text-xs flex items-center justify-center">
                      +{order.items.length - 4}
                    </span>
                  )}
                </div>
              </div>

              {/* Order Amount & Action */}
              <div className="flex items-center justify-between md:flex-col md:items-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Total Paid</span>
                  <span className="text-lg font-black text-slate-900">
                    ₹{order.total_amount?.toLocaleString('en-IN')}
                  </span>
                </div>

                <Link
                  to={`/orders/${order.id}`}
                  className="px-4 py-2 bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1 shadow-sm"
                >
                  <span>View Details</span>
                  <ChevronRight size={14} />
                </Link>
              </div>

            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs font-bold text-slate-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="px-4 py-2 border border-slate-200 bg-white rounded-xl text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default MyOrders;
