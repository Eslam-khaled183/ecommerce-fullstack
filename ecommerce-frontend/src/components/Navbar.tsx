"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingBag,
  LogOut,
  User as UserIcon,
  Shield,
  ShoppingCart,
  Menu,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* logo section */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-bold text-gray-900"
        >
          <ShoppingBag className="h-6 w-6 text-blue-600" />
          <span>E-Store</span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/products"
            className="text-gray-600 hover:text-blue-900 font-medium transition-colors"
          >
            Products
          </Link>

          {/* Admin Control (appers only if user is admin) */}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center gap-1 text-purple-600 hover:text-purple-700 font-semibold bg-purple-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Shield className="h-4 w-4" />
              Admin Control
            </Link>
          )}

          {/* Cart Icon */}
          <Link
            href="/cart"
            className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ShoppingCart className="h-6 w-6" />
            {mounted && totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {/* User Auth Menu */}
          {user ? (
            <div className="flex items-center gap-4">
              <Link href="/profile">
                <span className="flex items-center gap-1 text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1.5 rounded-full">
                  <UserIcon className="h-4 w-4 text-gray-600" />
                  {user.name}
                </span>
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href="/auth/login"
                className="text-sm text-gray-700 hover:text-blue-900 px-3 py-2 rounded-lg transition-colors"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                className="text-sm bg-blue-600 text-white font-medium px-4 py-2 rounded-lg shadow-sm transition-colors"
              >
                New Account
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Right Icons (Cart + Hamburger Button) */}
        <div className="flex md:hidden items-center gap-3">
          {/* Cart Icon for Mobile */}
          <Link
            href="/cart"
            className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ShoppingCart className="h-6 w-6" />
            {mounted && totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Hamburger Menu Toggle Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-3 shadow-lg">
          <Link
            href="/products"
            onClick={() => setIsOpen(false)}
            className="block text-gray-700 hover:text-blue-600 font-medium py-2 transition-colors"
          >
            Products
          </Link>

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 text-purple-600 font-semibold bg-purple-50 px-3 py-2 rounded-lg"
            >
              <Shield className="h-4 w-4" />
              Admin Control
            </Link>
          )}

          {user ? (
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 text-gray-700 font-medium py-1"
              >
                <UserIcon className="h-4 w-4 text-gray-600" />
                {user.name}
              </Link>
              <button
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
                className="flex items-center gap-2 text-red-600 font-medium w-full text-left py-1"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
              <Link
                href="/auth/login"
                onClick={() => setIsOpen(false)}
                className="text-center text-gray-700 hover:text-blue-900 border border-gray-200 px-4 py-2 rounded-lg font-medium"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setIsOpen(false)}
                className="text-center bg-blue-600 text-white font-medium px-4 py-2 rounded-lg shadow-sm"
              >
                New Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}