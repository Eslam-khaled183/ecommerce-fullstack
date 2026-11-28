'use client';

import Link from 'next/link';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api from '../../../lib/axios';

function OrderSuccessContent() {
  const { clearCart } = useCart();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const hasSavedOrder = useRef(false);

  useEffect(() => {
    const savedOrderAfterPayment = async () => {
      if (!sessionId || hasSavedOrder.current) return;
      hasSavedOrder.current = true;
      try {
        await api.post('/orders/verify-payment', { sessionId });
        clearCart();
      } catch (error) {
        console.error("Error saving order after payment:", error);
      }
    };
    savedOrderAfterPayment();
  }, [sessionId, clearCart]);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center p-4 text-center">
      <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
      <h1 className="text-gray-800 text-2xl font-semibold">Order Placed Successfully</h1>
      <p className="text-gray-500 mt-2 mb-6">Thank you for your order, we will contact you soon.</p>
      <Link
        href="/products"
        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2"
      >
        Shop Now
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}