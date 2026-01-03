"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CheckCircle } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useRouter, useSearchParams } from "next/navigation"; // Import useSearchParams

export default function PaymentSuccessPage() {
  const { clearCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isProcessing = useRef(false);

  useEffect(() => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    // Kiểm tra xem đơn hàng đã được lưu từ trang trước chưa (COD/Bank)
    const isAlreadySaved = searchParams.get("saved") === "true";

    const processOrder = async () => {
      // 1. NẾU ĐƠN HÀNG ĐÃ ĐƯỢC LƯU TRƯỚC ĐÓ (COD / BANK)
      if (isAlreadySaved) {
          // Chỉ cần dọn dẹp bộ nhớ và kết thúc
          clearCart();
          localStorage.removeItem("cart");
          localStorage.removeItem("buyNowItem");
          return;
      }

      // 2. NẾU CHƯA LƯU (VISA - STRIPE)
      // (Thực hiện logic lưu như cũ)
      const token = localStorage.getItem("token");
      const username = localStorage.getItem("username");
      if (!token || !username) return;

      const cartItems = JSON.parse(localStorage.getItem("cart") || "[]");
      const buyNowItem = JSON.parse(localStorage.getItem("buyNowItem") || "null");

      let itemsToSave = [];
      let totalAmount = 0;
      let source = "";

      if (cartItems.length > 0) {
          itemsToSave = cartItems;
          totalAmount = cartItems.reduce((acc: number, item: any) => acc + item.price * item.quantity, 0);
          source = "cart";
      } else if (buyNowItem) {
          itemsToSave = [buyNowItem];
          totalAmount = buyNowItem.price * (buyNowItem.quantity || 1);
          source = "buyNow";
      } else {
          return;
      }

      try {
        const res = await fetch("http://localhost:3000/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            username: username,
            items: itemsToSave,
            totalAmount: totalAmount,
            paymentMethod: "VISA",
            status: "PAID",
          }),
        });

        if (res.ok) {
          if (source === "cart") {
              clearCart();
              localStorage.removeItem("cart");
          } else if (source === "buyNow") {
              localStorage.removeItem("buyNowItem");
          }
        }
      } catch (error) {
        console.error("Lỗi lưu đơn hàng:", error);
      }
    };

    processOrder();
  }, [searchParams, clearCart]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md w-full animate-in fade-in zoom-in duration-500">
        <CheckCircle className="text-green-500 w-24 h-24 mx-auto mb-6" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Thanh Toán Thành Công!</h1>
        <p className="text-gray-600 mb-8">Cảm ơn bạn đã mua sắm. Đơn hàng của bạn đã được ghi nhận vào hệ thống.</p>
        
        <div className="flex flex-col gap-3">
            <Link href="/profile" className="bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
            Xem lịch sử đơn hàng
            </Link>
            <Link href="/" className="text-gray-500 hover:text-gray-800 font-medium">
            Quay về trang chủ
            </Link>
        </div>
      </div>
    </div>
  );
}