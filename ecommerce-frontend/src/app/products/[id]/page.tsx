'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../lib/axios';
import { ShoppingCart, ArrowRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '../../../context/CartContext';

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  images: string[]; // تم التعديل لتكون مصفوفة
}

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!id) return;
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        setProduct(res.data.data);
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(
      {
        id: product.id,
        title: product.title,
        price: product.price,
        stock: product.stock,
        images: product.images[0] || '',
      },
      quantity
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-xl font-medium text-gray-600 animate-pulse">
          ProductsDetails Page Loading...
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center p-4">
        <div className="p-4 bg-red-50 text-red-600 rounded-lg border border-red-100 max-w-md text-center mb-4">
          {error || 'Product not found.'}
        </div>
        <Link
          href="/products"
          className="text-blue-600 font-medium hover:underline flex items-center gap-1"
        >
          <ArrowRight className="h-4 w-4" />
          Back to Products Items
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-1 text-gray-600 hover:text-blue-600 mb-8 font-medium transition-colors"
      >
        <ArrowRight className="h-4 w-4" />
        Back to Products Items
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* product image */}
        <div className="w-full h-96 sm:h-[450px] bg-gray-100 rounded-2xl overflow-hidden border border-gray-100 flex items-center justify-center text-gray-400">
          {product.images && product.images.length > 0 ? (
            <img
              src={
                product.images[0].startsWith('http')
                  ? product.images[0]
                  : `https://fabulous-perfection-production-75df2af6.up.railway.app${product.images[0]}`
              }
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-gray-400">No Image</div>
          )}
        </div>

        <div className="flex flex-col justify-between">
          {/* Product Details */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {product.title}
            </h1>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-2xl font-bold text-blue-600 flex items-center">
                ${product.price}
              </span>
              <span
                className={`text-sm px-3 py-1 rounded-full font-medium flex items-center gap-1 ${
                  product.stock > 0
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                <Package className="h-4 w-4" />
                {product.stock > 0
                  ? `(${product.stock}) in Stock`
                  : `Out of Stock`}
              </span>
            </div>
            <p className="text-gray-600 leading-relaxed mb-8">
              {product.description}
            </p>
          </div>

          {/* determine quantity and add to cart */}
          {product.stock > 0 && (
            <div className="space-y-4 pt-6 border-t border-gray-300">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">
                  quantity:{' '}
                </span>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-center font-medium min-w-[3rem]">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity((prev) => Math.min(product.stock, prev + 1))
                    }
                    className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
              <button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 rounded-xl shadow-sm transition-colors"
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}