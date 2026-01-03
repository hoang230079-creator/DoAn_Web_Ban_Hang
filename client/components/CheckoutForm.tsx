"use client";

import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { useState, useEffect } from "react";

// Thêm prop prefillName
export default function CheckoutForm({ amount, productName, onClose, prefillName }: { amount: number, productName: string, onClose: () => void, prefillName?: string }) {
  const stripe = useStripe();
  const elements = useElements();
  
  const [errorMessage, setErrorMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  
  // State lưu tên người thanh toán
  const [name, setName] = useState("");

  // Tự động điền tên nếu có (Auto-fill)
  useEffect(() => {
    if (prefillName) {
        setName(prefillName);
    }
  }, [prefillName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: "http://localhost:3001/payment-success", // Trang thông báo thành công (bạn tự tạo nhé)
        payment_method_data: {
            billing_details: {
                name: name, // Gửi tên người dùng lên Stripe
            }
        }
      },
    });

    if (error) {
      setErrorMessage(error.message || "Đã có lỗi xảy ra");
    } else {
      // Thành công (Stripe sẽ tự redirect)
    }
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Họ và tên chủ thẻ</label>
        <input 
            type="text" 
            required
            placeholder="Nhập tên của bạn"
            className="w-full p-3 border border-gray-300 rounded text-black focus:ring-2 focus:ring-blue-500 outline-none transition"
            value={name}
            onChange={(e) => setName(e.target.value)}
        />
        {prefillName && <p className="text-xs text-green-600 mt-1">* Đã tự động điền từ hồ sơ của bạn</p>}
      </div>

      <PaymentElement />
      
      {errorMessage && <div className="text-red-500 text-sm mt-2">{errorMessage}</div>}

      <div className="flex gap-3 mt-6">
        <button type="button" onClick={onClose} disabled={isProcessing} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded font-medium hover:bg-gray-300">
            Hủy
        </button>
        <button type="submit" disabled={!stripe || isProcessing} className="flex-1 bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 disabled:opacity-50">
            {isProcessing ? "Đang xử lý..." : `Trả ${new Intl.NumberFormat('vi-VN').format(amount)} đ`}
        </button>
      </div>
    </form>
  );
}