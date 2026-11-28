"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import api from "../../lib/axios";
import { CreditCard, Truck } from "lucide-react";
import Link from "next/link";
import OrderSuccessPage from "./success/page";

const checkoutSchema = z.object({
  address: z.string().min(2, "Address must be at least 2 characters long"),
  phone: z.string().min(2, "Phone must be at least 2 characters long"),
});

type checkoutFormInput = z.infer<typeof checkoutSchema>;

export default function CheckOutpage() {
  const router = useRouter();
  const { cart, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<checkoutFormInput>({
    resolver: zodResolver(checkoutSchema),
  });

  const handleStripePayment = async (data: checkoutFormInput) => {
    try {
      setError(null);
      if (cart.length === 0) {
        setError("Your cart is empty");
        return;
      }
      const orderPayload = {
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
        address: data.address,
        phone: data.phone,
        totalAmount: totalPrice, // 👈 هنا بتضيفه بكل سهولة لأنه متوفر عندك من الـ CartContext
      };

      const response = await api.post(
        "/orders/create-checkout-session",
        orderPayload,
      );
      if (response.data.url) {
        clearCart(); // Clear the cart before redirecting to Stripe
        window.location.assign(response.data.url);
      }
    } catch (err: unknown) {
      console.error("Backend error response:", err);
      const errorMessage =
        typeof err === "object" && err !== null && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : "An error occurred, please try again.";

      setError(errorMessage || "An error occurred, please try again.");
    }
  };

  // const onSubmit = async (data: checkoutFormInput) => {
  //   try{
  //     setError(null);
  //     const orderPayload = {
  //       items: cart.map(item => ({
  //         productId: item.id,
  //         quantity: item.quantity,
  //         price: item.price,
  //       })),
  //       address: data.address,
  //       phone: data.phone,
  //       totalAmount: totalPrice,
  //     }

  //     console.log("Sending order payload:", orderPayload); //

  //     await api.post('/orders/checkout', orderPayload)
  //     router.push('/checkout/success');
  //     setTimeout(() => {
  //       clearCart();
  //     }, 100);
  //   }catch(err: unknown){
  //     console.error("Backend error response:", err);
  //   const errorMessage =
  //       typeof err === 'object' && err !== null && 'response' in err
  //         ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
  //         : 'An error occurred, please try again.';

  //     setError(errorMessage || 'An error occurred, please try again.');
  //   }

  // }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        Submit Order And Payment
      </h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg border border-red-100 text-center">
          {error}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-gray-700">
            Your cart is empty
          </h2>
          <Link
            href="/products"
            className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-lg"
          >
            Go to Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm">
            <h2>
              <Truck className="h-5 w-5 text-blue-600 inline mr-2" />
              Shipping Address
            </h2>

            <form
              onSubmit={handleSubmit(handleStripePayment)}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  {...register("address")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Enter your address"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  {...register("phone")}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="01012345678"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  Payment Method
                </h2>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 flex items-center justify-between">
                  <span>Cash on Delivery</span>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                    Cash
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-sm transition-colors disabled:opacity-50"
              >
                {isSubmitting
                  ? "Loading..."
                  : `Confirm Order and Pay $${totalPrice.toFixed(2)}`}
              </button>
            </form>
          </div>

          {/** Cart Summary */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-gray-900 mb-3">
              Order Summary
            </h2>

            <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b border-gray-200 pb-4 mb-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-700">
                      {item.quantity}
                    </span>
                    <span className="text-gray-900 line-clamp-1">
                      {item.title}
                    </span>
                  </div>
                  <span className="font-bold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Total Price</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Shipping Fees</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Final Total</span>
                <span className="text-blue-600">${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
