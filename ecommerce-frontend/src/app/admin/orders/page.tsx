'use client';

import { useState, useEffect } from 'react';
import api from '../../../lib/axios'; // عدل المسار حسب مكان ملف الـ axios عندك
import { Package, Clock, CheckCircle2, User, Mail, Phone, MapPin, Loader2, AlertCircle } from 'lucide-react';

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  totalAmount: number;
  address: string;
  phone: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  }
  items: OrderItem[];
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try{
      setLoading(true);
      const response = await api.get('/orders');
      setOrders(response.data.data || response.data);
    }catch (err) {
      if (err instanceof Error) {
        setError("failed to fetch orders:" + err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrders();
  }, []);

if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard - Orders</h1>
          <p className="text-sm text-gray-500">Manage and track all customer orders across the platform</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold border border-blue-100">
          Total Orders: {orders.length}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500 shadow-sm">
          <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
          <p className="text-lg font-medium">No orders found yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-2">
                <div>
                  <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">
                    ID: {order.id}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-gray-900">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                  <div className="text-xs text-green-600 font-medium flex items-center gap-1 justify-end mt-0.5">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Paid & Confirmed
                  </div>
                </div>
              </div>

              {/* Customer & Shipping Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-xl text-sm">
                <div className="space-y-2">
                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                    <User className="h-4 w-4 text-blue-600" /> Customer Details
                  </div>
                  <div className="text-gray-600 pl-6 space-y-1">
                    <div className="font-medium text-gray-900">{order.user?.name || 'N/A'}</div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Mail className="h-3.5 w-3.5" /> {order.user?.email || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600" /> Shipping Information
                  </div>
                  <div className="text-gray-600 pl-6 space-y-1 text-xs">
                    <div><span className="font-medium">Address:</span> {order.address || 'N/A'}</div>
                    <div className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {order.phone || 'N/A'}</div>
                  </div>
                </div>
              </div>

              {/* Order Items List */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">Order Items ({order.items.length})</h4>
                <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-white text-sm">
                      <div className="text-gray-700 font-medium">
                        Product ID: <span className="font-mono text-xs text-gray-500">{item.productId}</span>
                      </div>
                      <div className="flex items-center gap-6 text-xs text-gray-600">
                        <span>Qty: <strong className="text-gray-900">{item.quantity}</strong></span>
                        <span>Price: <strong className="text-gray-900">${item.price.toFixed(2)}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}