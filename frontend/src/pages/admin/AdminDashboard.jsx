import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const res = await adminAPI.getAnalytics();
        setMetrics(res.data);
      } catch (err) {
        console.error("Failed to load admin analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded-full text-[10px]">Confirmed</span>;
      case 'processing':
        return <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full text-[10px]">Processing</span>;
      case 'shipped':
        return <span className="bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-full text-[10px]">Shipped</span>;
      case 'delivered':
        return <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full text-[10px]">Delivered</span>;
      case 'cancelled':
        return <span className="bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-full text-[10px]">Cancelled</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-full text-[10px]">Pending</span>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-10 space-y-8 overflow-y-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Executive Sales & Operations
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time platform revenue, order fulfillment, and stock analytics
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>PostgreSQL & Razorpay Live</span>
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs text-slate-500 font-semibold">Aggregating platform metrics...</p>
          </div>
        ) : metrics ? (
          <>
            {/* 4 KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Total Revenue */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenue</span>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <DollarSign size={20} />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  ₹{metrics.total_sales?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <TrendingUp size={12} />
                  <span>Excludes cancelled orders</span>
                </p>
              </div>

              {/* Total Orders */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Orders</span>
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <ShoppingBag size={20} />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {metrics.total_orders}
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Across all delivery stages
                </p>
              </div>

              {/* Total Customers */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Customers</span>
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <Users size={20} />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {metrics.total_customers}
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Registered shopper accounts
                </p>
              </div>

              {/* Active Products & Low Stock */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Products</span>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Package size={20} />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {metrics.total_products}
                </div>
                <div className="text-[11px] font-semibold">
                  {metrics.low_stock_count > 0 ? (
                    <span className="text-amber-600 flex items-center gap-1">
                      <AlertTriangle size={12} /> {metrics.low_stock_count} low-stock alert(s)
                    </span>
                  ) : (
                    <span className="text-emerald-600">Stock health optimal</span>
                  )}
                </div>
              </div>

            </div>

            {/* Low Stock Alert Banner (if any) */}
            {metrics.low_stock_count > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 text-amber-900">
                  <AlertTriangle size={18} className="text-amber-600 flex-shrink-0" />
                  <span>
                    <strong>Inventory Alert:</strong> {metrics.low_stock_count} product(s) have fewer than 10 units in stock.
                  </span>
                </div>
                <Link
                  to="/admin/inventory"
                  className="px-3.5 py-1.5 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 transition-colors self-start sm:self-auto"
                >
                  Inspect Inventory
                </Link>
              </div>
            )}

            {/* Sales Trend Visualization (Past 7 Days) */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">7-Day Sales & Volume Trend</h3>
                  <p className="text-xs text-slate-400">Daily gross revenue and order frequency</p>
                </div>
                <span className="text-xs font-bold text-slate-500">Live Telemetry</span>
              </div>

              {/* Bar Chart Representation */}
              <div className="pt-6 pb-2">
                <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 border-b border-slate-100 pb-2">
                  {metrics.sales_trends?.map((pt, idx) => {
                    const maxSale = Math.max(...metrics.sales_trends.map(t => t.sales), 1000);
                    const heightPercent = Math.max(12, Math.min(100, (pt.sales / maxSale) * 100));

                    return (
                      <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] font-bold text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                          ₹{Math.round(pt.sales)}
                        </span>
                        <div
                          className="w-full bg-gradient-to-t from-brand-600 to-sky-400 rounded-xl transition-all group-hover:from-brand-500 group-hover:to-sky-300"
                          style={{ height: `${heightPercent}%` }}
                        ></div>
                        <span className="text-[11px] font-medium text-slate-500">{pt.date}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Two Column Grid: Best-Sellers + Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Best Selling Products */}
              <div className="lg:col-span-6 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Top-Selling Catalog Items</h3>
                  <Link to="/admin/products" className="text-xs font-semibold text-brand-600 hover:underline">
                    View Catalog
                  </Link>
                </div>

                <div className="divide-y divide-slate-100">
                  {metrics.best_sellers?.map((item) => (
                    <div key={item.product_id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image_url}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover bg-slate-50 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">{item.name}</p>
                          <p className="text-slate-400 text-[11px]">{item.brand}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-bold text-slate-900">₹{item.revenue?.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-emerald-600 font-semibold">{item.units_sold} sold</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="lg:col-span-6 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Recent Customer Orders</h3>
                  <Link to="/admin/orders" className="text-xs font-semibold text-brand-600 hover:underline">
                    Manage Orders
                  </Link>
                </div>

                <div className="divide-y divide-slate-100">
                  {metrics.recent_orders?.map((ord) => (
                    <div key={ord.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900">{ord.order_number}</span>
                          {getStatusBadge(ord.status)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {new Date(ord.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-slate-900 block">
                          ₹{ord.total_amount?.toLocaleString('en-IN')}
                        </span>
                        <Link
                          to={`/orders/${ord.id}`}
                          className="text-[11px] text-brand-600 hover:underline font-semibold"
                        >
                          Details &rarr;
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </>
        ) : null}

      </main>
    </div>
  );
};

export default AdminDashboard;
