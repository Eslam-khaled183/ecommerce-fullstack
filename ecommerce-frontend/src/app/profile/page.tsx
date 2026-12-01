"use client";

import { useState, useEffect } from "react";
import api from "../../lib/axios";
import { useAuth } from "../../context/AuthContext";
import Link from "next/link";
import { User, Mail, Save, Loader2, CheckCircle2, ShoppingBag } from "lucide-react";

export default function ProfilePage() {
  const { user, updateUser } = useAuth(); 
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // تعبئة الحقول بالبيانات القادمة من الـ AuthContext مباشرة
  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  // تحديث البيانات عند الضغط على حفظ
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage(null);

      const res = await api.put("/auth/profile", { name, email });

      updateUser({ name, email });

      setMessage({
        type: "success",
        text: res.data.message || "Profile updated successfully!",
      });
    } catch (err) {
      if (err instanceof Error) {
        console.error("❌ Update Error:", err);
        const errorMsg =
          err.message ||
          "Failed to update profile";
        setMessage({ type: "error", text: errorMsg });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
        {/* Profile Header & My Orders Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0">
              {name ? name.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Account Profile
              </h1>
              <p className="text-sm text-gray-500">
                Manage your personal information and account details
              </p>
            </div>
          </div>

          {/* زر الانتقال إلى صفحة الأوردرات */}
          <Link
            href="/profile/myOrder"
            className="flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium px-4 py-2.5 rounded-xl transition-colors border border-blue-100 text-sm shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            My Orders
          </Link>
        </div>

        {message && (
          <div
            className={`p-4 rounded-xl mb-6 text-sm font-medium flex items-center gap-2 ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border border-green-100"
                : "bg-red-50 text-red-700 border border-red-100"
            }`}
          >
            {message.type === "success" && <CheckCircle2 className="h-4 w-4" />}
            {message.text}
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <User className="h-5 w-5" />
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-gray-900 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent text-gray-900 text-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Save Changes
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}