import React, { useState, useEffect } from 'react';
import { Users, Search, ShoppingBag, DollarSign, Calendar, Mail, Phone } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [totalCustomers, setTotalCustomers] = useState(0);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getCustomers({ search: search || undefined });
      setCustomers(res.data.items);
      setTotalCustomers(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <main className="flex-1 p-6 sm:p-10 space-y-6 overflow-y-auto max-w-7xl">
        
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Customer Directory
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Registered customers, lifetime order activity, and aggregate spend ({totalCustomers} shoppers)
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search by customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-brand-500"
          />
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>

        {/* Customers Table */}
        <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Registered Date</th>
                  <th className="p-4 text-center">Orders Placed</th>
                  <th className="p-4 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">Loading customers...</td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">No customers found matching criteria.</td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={c.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover bg-slate-50 border border-slate-100 flex-shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{c.name}</p>
                          <p className="text-[11px] text-slate-400">User #{c.id}</p>
                        </div>
                      </td>
                      <td className="p-4 space-y-0.5">
                        <p className="font-semibold text-slate-700 flex items-center gap-1.5">
                          <Mail size={13} className="text-slate-400" />
                          <span>{c.email}</span>
                        </p>
                        {c.phone && (
                          <p className="text-slate-400 text-[11px] font-mono flex items-center gap-1.5">
                            <Phone size={13} className="text-slate-400" />
                            <span>{c.phone}</span>
                          </p>
                        )}
                      </td>
                      <td className="p-4 text-slate-500">
                        {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="p-4 text-center">
                        <span className="font-black text-slate-800 text-sm">
                          {c.total_orders}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <span className="font-black text-emerald-700 text-sm">
                          ₹{c.total_spent?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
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

export default AdminCustomers;
