"use client";

import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart();

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center">
        <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
        <h1 className="text-gray-600 text-2xl font-semibold">Cart is Empty</h1>
        <p className="text-gray-400 mt-2 mb-6"> Add some items to your cart.</p>
        <Link
          href="/products"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8"> Shopping Cart </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {" "}
          {/* Cart Items */}
          {cart.map((item) => {
            // معالجة أمان الصورة سواء كانت Array أو String مفرد
            let imagePath = "";
            if (Array.isArray(item.images)) {
              imagePath = item.images[0] || "";
            } else if (typeof item.images === "string") {
              imagePath = item.images;
            }

            return (
              <div
                key={item.id}
                className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4"
              >
                {/* Product Image */}
                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center text-gray-400">
                  {imagePath ? (
                    <img
                      src={
                        imagePath.startsWith("http")
                          ? imagePath
                          : `https://fabulous-perfection-production-75df2af6.up.railway.app${imagePath}`
                      }
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-xs text-gray-400">No Image</div>
                  )}
                </div>

                {/* Product Details */}
                <div className="flex-1">
                  <h2 className="font-semibold text-gray-900 mb-1">
                    {item.title}
                  </h2>
                  <span className="text-blue-600 font-bold">${item.price}</span>
                </div>

                {/* Quantity Control */}
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-2.5 py-1 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-center font-medium min-w-[2.5rem]">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="px-2.5 py-1 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold"
                  >
                    +
                  </button>
                </div>

                {/** Delete Button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 hover:text-red-700 p-2 transition-colors"
                  title="Delete Item"
                >
                  <Trash2 className="h-6 w-6" />
                </button>
              </div>
            );
          })}
          <button
            onClick={clearCart}
            className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors pt-2"
          >
            Clear Cart
          </button>
        </div>

        {/** Cart Summary */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100">
            Cart Summary
          </h2>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>total</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between text-lg font-bold text-gray-900">
              <span>total price</span>
              <span className="text-blue-600">${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-sm transition-colors text-center"
          >
            Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
