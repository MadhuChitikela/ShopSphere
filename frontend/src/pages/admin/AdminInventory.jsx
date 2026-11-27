import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Search,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Minus,
  RefreshCw
} from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI, productAPI } from '../../services/api';

const AdminInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [adjustingId, setAdjustingId] = useState(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getInventory({
        search: search || undefined,
        low_stock_only: lowStockOnly,
      });
      setInventory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [search, lowStockOnly]);

  const handleAdjustStock = async (productId, change) => {
    try {
      setAdjustingId(productId);
      await productAPI.updateStock(productId, {
        quantity_change: change,
        reason: change > 0 ? "admin_restock" : "admin_writeoff",
      });
      // update local inventory array
      setInventory(prev => prev.map(item => {
        if (item.id === productId) {
          const newStock = Math.max(0, item.stock + change);
          return { ...item, stock: newStock, is_low_stock: newStock <= 10 };
        }
        return item;
      }));
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to adjust stock");
    } finally {
      setAdjustingId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 space-y-6 overflow-y-auto max-w-7xl">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Inventory & Warehouse Audit
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Audit SKU stock quantities, restock inventory, and trigger automatic out-of-stock protections
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              placeholder="Search product SKU or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-brand-500"
            />
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>

          <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="rounded text-brand-600 w-4 h-4"
            />
            <span>Low Stock Items Only (&le; 10 units)</span>
          </label>
        </div>

        {/* Inventory Audit Table */}
        <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4">SKU / Item</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Retail Price</th>
                  <th className="p-4">Stock Health</th>
                  <th className="p-4 text-center">Available Units</th>
                  <th className="p-4 text-right">Quick Restock Adjustment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">Auditing warehouse inventory...</td>
                  </tr>
                ) : inventory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">No items match your filter.</td>
                  </tr>
                ) : (
                  inventory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={item.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover bg-slate-50 flex-shrink-0"
                        />
                        <div className="max-w-[200px]">
                          <p className="font-bold text-slate-900 truncate">{item.name}</p>
                          <span className="font-mono text-[10px] text-slate-400">SKU-{item.id}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600">{item.category}</td>
                      <td className="p-4 font-semibold text-slate-700">{item.brand}</td>
                      <td className="p-4 font-bold text-slate-900">₹{item.final_price?.toLocaleString('en-IN')}</td>
                      <td className="p-4">
                        {item.stock <= 0 ? (
                          <span className="text-rose-700 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full font-bold text-[10px]">
                            Out of Stock
                          </span>
                        ) : item.is_low_stock ? (
                          <span className="text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full font-bold text-[10px] flex items-center gap-1 w-max">
                            <AlertTriangle size={11} /> Low Stock
                          </span>
                        ) : (
                          <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full font-bold text-[10px]">
                            Healthy
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center font-black text-sm text-slate-900">
                        {item.stock}
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
                          <button
                            onClick={() => handleAdjustStock(item.id, -1)}
                            disabled={item.stock <= 0 || adjustingId === item.id}
                            className="px-2 py-1 bg-white hover:bg-slate-100 text-slate-600 rounded-lg text-xs font-bold disabled:opacity-30 border border-slate-200"
                            title="Decrement 1"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => handleAdjustStock(item.id, 5)}
                            disabled={adjustingId === item.id}
                            className="px-2.5 py-1 bg-slate-900 hover:bg-brand-600 text-white rounded-lg text-xs font-bold"
                            title="Restock 5 units"
                          >
                            +5
                          </button>
                          <button
                            onClick={() => handleAdjustStock(item.id, 20)}
                            disabled={adjustingId === item.id}
                            className="px-2.5 py-1 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-bold"
                            title="Restock 20 units"
                          >
                            +20
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminInventory;
