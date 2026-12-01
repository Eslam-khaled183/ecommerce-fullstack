'use client';

import { useState, useEffect } from 'react';
import api from '../../../lib/axios'; 
import Link from 'next/link';
import {
  Package,
  Clock,
  CheckCircle2,
  MapPin,
  Phone,
  Loader2,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';

interface ProductInfo {
  id: string;
  title: string;
  images: string[];
}

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product?: ProductInfo;
}

interface Order {
  id: string;
  totalAmount: number;
  address: string;
  phone: string;
  createdAt: string;
  items: OrderItem[];
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        setLoading(true);
        const response = await api.get('/orders/my-orders');
        const rawData = response.data.data || response.data;

        // تصفية الأوردرات لمنع أي تكرار بالـ ID
        const uniqueOrders = rawData.filter(
          (order: Order, index: number, self: Order[]) =>
            index === self.findIndex((o) => o.id === order.id)
        );

        setOrders(uniqueOrders);
      } catch (err: unknown) {
        console.error('❌ Error fetching my orders:', err);
        const errorMessage =
          typeof err === 'object' && err !== null && 'response' in err
            ? (err as { response?: { data?: { message?: string } } }).response
                ?.data?.message
            : 'Failed to load your orders';
        setError(errorMessage || 'Failed to load your orders');
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
          <p className="text-sm text-gray-500">
            Track your order history and view purchased items
          </p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-semibold border border-blue-100">
          Orders: {orders.length}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm space-y-4">
          <ShoppingBag className="h-12 w-12 mx-auto text-gray-300" />
          <h2 className="text-lg font-semibold text-gray-800">
            You haven&apos;t placed any orders yet
          </h2>
          <p className="text-sm text-gray-500">
            Explore our products and start shopping now!
          </p>
          <Link
            href="/products"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-xl transition-colors"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-100 gap-2">
                <div>
                  <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg">
                    Order #{order.id.slice(0, 8)}...
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-lg font-bold text-gray-900">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                  <div className="text-xs text-green-600 font-medium flex items-center gap-1 sm:justify-end mt-0.5">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Paid & Confirmed
                  </div>
                </div>
              </div>

              {/* Shipping Info */}
              <div className="flex flex-wrap gap-6 mb-5 bg-gray-50 p-3.5 rounded-xl text-xs text-gray-600">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>
                    <strong className="text-gray-800">Address:</strong>{' '}
                    {order.address || 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>
                    <strong className="text-gray-800">Phone:</strong>{' '}
                    {order.phone || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Items ({order.items.length})
                </h4>

                <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                  {order.items.map((item) => {
                    const productImage = item.product?.images?.[0];
                    const imageUrl = productImage
                      ? productImage.startsWith('http')
                        ? productImage
                        : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${productImage}`
                      : null;

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3.5 bg-white text-sm gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-gray-100">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={item.product?.title || 'Product'}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="h-5 w-5 text-gray-400" />
                            )}
                          </div>

                          <div>
                            <div className="font-semibold text-gray-900">
                              {item.product?.title || `Product #${item.productId}`}
                            </div>
                            <div className="text-xs text-gray-500">
                              Unit Price: ${item.price.toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right text-xs">
                          <div className="text-gray-500">
                            Qty: <strong className="text-gray-900">{item.quantity}</strong>
                          </div>
                          <div className="font-bold text-blue-600 text-sm mt-0.5">
                            ${(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}