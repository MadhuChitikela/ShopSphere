import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  RotateCcw,
  Edit2,
  Eye,
  AlertCircle
} from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import Modal from '../../components/Modal';
import { adminAPI } from '../../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  // Status update modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNotes, setStatusNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        page_size: 15,
      };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await adminAPI.getOrders(params);
      setOrders(res.data.items);
      setTotalPages(res.data.total_pages);
      setTotalOrders(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentPage, search, statusFilter]);

  const openStatusModal = (ord) => {
    setSelectedOrder(ord);
    setNewStatus(ord.status);
    setStatusNotes(ord.notes || '');
    setIsStatusModalOpen(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      await adminAPI.updateOrderStatus(selectedOrder.id, {
        status: newStatus,
        notes: statusNotes,
      });
      setIsStatusModalOpen(false);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update order status");
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="bg-sky-50 text-sky-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-sky-100">Confirmed</span>;
      case 'processing':
        return <span className="bg-blue-50 text-blue-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-blue-100">Processing</span>;
      case 'shipped':
        return <span className="bg-amber-50 text-amber-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-amber-100">Shipped</span>;
      case 'delivered':
        return <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-emerald-100">Delivered</span>;
      case 'cancelled':
        return <span className="bg-rose-50 text-rose-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-rose-100">Cancelled</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-full text-[10px]">Pending</span>;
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
              Order Fulfillment & Management
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Filter customer orders, review payment signatures, and update delivery statuses ({totalOrders} orders)
            </p>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              placeholder="Search by Order #, customer name, or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-brand-500"
            />
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full sm:w-auto px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Orders Table */}
        <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4">Order Reference</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">Loading orders...</td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">No orders found matching criteria.</td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    return (
                      <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-4">
                          <span className="font-mono font-bold text-slate-900 block">{ord.order_number}</span>
                          <span className="text-[10px] text-slate-400">ID #{ord.id}</span>
                        </td>
                        <td className="p-4 text-slate-600">
                          {new Date(ord.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-800">{ord.items?.length || 0} product(s)</span>
                        </td>
                        <td className="p-4 font-black text-slate-900">
                          ₹{ord.total_amount?.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            ord.payment_status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {ord.payment_status}
                          </span>
                        </td>
                        <td className="p-4">
                          {getStatusBadge(ord.status)}
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => openStatusModal(ord)}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1"
                          >
                            <Edit2 size={13} />
                            <span>Update Status</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Status Update Modal */}
        <Modal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          title={`Update Status: ${selectedOrder?.order_number}`}
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                New Order Status *
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed (Payment Received)</option>
                <option value="processing">Processing (Fulfillment Packing)</option>
                <option value="shipped">Shipped (Dispatched with Courier)</option>
                <option value="delivered">Delivered (Completed)</option>
                <option value="cancelled">Cancelled (Restore Stock)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                Fulfillment Notes (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Tracking carrier ID or cancellation reason..."
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsStatusModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating}
                className="px-6 py-2.5 bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition-colors shadow-sm"
              >
                {updating ? 'Saving...' : 'Apply Status Update'}
              </button>
            </div>
          </form>
        </Modal>

      </main>
    </div>
  );
};

export default AdminOrders;
