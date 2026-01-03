"use client";

import Header from "@/components/Header";
import { Trash2, ArrowRight, Minus, Plus, CreditCard, Truck, Landmark, X, ScanLine, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "@/components/CheckoutForm";
import { useRouter } from "next/navigation";

const stripePromise = loadStripe("pk_test_51SgMCoDfJPgiiCnoYOBfXsstAeIeJcpMxu7GIQH90LCJLwy524h2zTNUFz3IRw0PqoH6JYGeqzp3qb9xYI2iXWg300OSjlk506");

export default function DirectCheckoutPage() {
  const router = useRouter();
  
  // State riêng cho trang này (Không dùng Context Giỏ hàng)
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);

  const [showStripeModal, setShowStripeModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [userInfo, setUserInfo] = useState({ fullName: "", phone: "", address: "" });
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BANK' | 'STRIPE'>('COD');

  // 1. LOAD SẢN PHẨM TỪ LOCALSTORAGE & INFO USER
  useEffect(() => {
    // Lấy sản phẩm "Mua ngay"
    const storedItem = localStorage.getItem("buyNowItem");
    if (storedItem) {
        const item = JSON.parse(storedItem);
        setProduct(item);
        setQuantity(item.quantity || 1);
    } else {
        // Nếu không có sản phẩm nào thì quay về trang chủ
        router.push("/");
    }

    // Lấy thông tin User
    const fetchUserProfile = async () => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const res = await fetch("http://localhost:3000/users/profile", { 
                    headers: { Authorization: `Bearer ${token}` } 
                });
                if(res.ok) {
                    const u = await res.json();
                    setUserInfo({ fullName: u.fullName || "", phone: u.phone || "", address: u.address || "" });
                }
            } catch (e) { console.error("Lỗi tải thông tin user"); }
        }
    };
    fetchUserProfile();
  }, [router]);

  // Tính tổng tiền
  const totalPrice = product ? product.price * quantity : 0;

  // --- HÀM TẠO ĐƠN HÀNG (Dành riêng cho Mua Ngay) ---
  const createOrder = async (method: string, status: string = "PENDING") => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");

    if (!token || !username) {
        alert("Vui lòng đăng nhập để đặt hàng!");
        router.push("/login");
        return false;
    }

    try {
        const res = await fetch("http://localhost:3000/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username: username,
                // Lưu ý: items phải là mảng, dù chỉ có 1 sản phẩm
                items: [{ ...product, quantity: quantity }], 
                totalAmount: totalPrice,
                paymentMethod: method,
                status: status,
                customerName: userInfo.fullName,
                phone: userInfo.phone,
                address: userInfo.address
            }),
        });

        if (res.ok) return true;
        else {
            alert("Lỗi khi tạo đơn hàng trên Server.");
            return false;
        }
    } catch (error) {
        alert("Lỗi kết nối Server.");
        return false;
    }
  };

  const handleCheckout = async () => {
    if (totalPrice <= 0) return;

    if (paymentMethod === 'COD') {
        if(confirm(`Xác nhận mua ngay đơn hàng ${new Intl.NumberFormat('vi-VN').format(totalPrice)}đ?`)) {
            const success = await createOrder("COD", "PENDING");
            if (success) {
                // SỬA TẠI ĐÂY: Không alert, chuyển hướng luôn
                router.push("/payment-success?saved=true");
            }
        }
        return;
    }

    if (paymentMethod === 'BANK') {
        setShowBankModal(true);
        return;
    }

    // STRIPE logic
    try {
      const res = await fetch("http://localhost:3000/payments/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totalPrice }),
      });
      const data = await res.json();
      setClientSecret(data.clientSecret);
      setShowStripeModal(true);
    } catch (error) {
      alert("Lỗi thanh toán Stripe.");
    }
  };

  const handleConfirmBankTransfer = async () => {
    const success = await createOrder("BANK", "PENDING"); 
    if (success) {
        // SỬA TẠI ĐÂY
        setShowBankModal(false);
        router.push("/payment-success?saved=true");
    }
  };

  if (!product) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <Header />
      
      <div className="max-w-5xl mx-auto p-4 mt-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">⚡ Mua Ngay</h1>

        <div className="flex flex-col lg:flex-row gap-6">
            {/* CỘT TRÁI: DANH SÁCH SẢN PHẨM (Chỉ 1 cái) */}
            <div className="flex-1 bg-white rounded shadow-sm overflow-hidden border border-gray-200 h-fit">
              <table className="w-full text-left">
                <thead className="bg-gray-100 border-b">
                  <tr>
                    <th className="p-4 text-sm font-bold text-gray-600">Sản phẩm</th>
                    <th className="p-4 text-sm font-bold text-gray-600 text-center">SL</th>
                    <th className="p-4 text-sm font-bold text-gray-600">Tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                    <tr className="group hover:bg-gray-50">
                      <td className="p-4">
                         <div className="flex items-center gap-3">
                            {product.image ? <img src={`http://localhost:3000${product.image}`} className="w-16 h-16 object-contain border rounded bg-white" /> : <div className="w-16 h-16 bg-gray-200 rounded"></div>}
                            <div><p className="font-bold text-gray-800 text-sm">{product.name}</p><p className="text-xs text-gray-500">{new Intl.NumberFormat('vi-VN').format(product.price)} đ</p></div>
                         </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center border rounded w-fit mx-auto bg-white">
                            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-gray-100 text-gray-600"><Minus size={14}/></button>
                            <span className="px-3 text-sm font-bold text-black w-8">{quantity}</span>
                            <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:bg-gray-100 text-gray-600"><Plus size={14}/></button>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-blue-600 text-sm">{new Intl.NumberFormat('vi-VN').format(product.price * quantity)} đ</td>
                    </tr>
                </tbody>
              </table>
            </div>

            {/* CỘT PHẢI: THANH TOÁN (Giống hệt Cart) */}
            <div className="w-full lg:w-96 space-y-4">
              <div className="bg-white p-5 rounded shadow-sm border border-gray-200">
                <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase">Thông tin nhận hàng</h3>
                <div className="text-sm text-gray-600 space-y-1 mb-4 border-b pb-3">
                    <p>👤 <b>{userInfo.fullName || "Chưa cập nhật tên"}</b></p>
                    <p>📞 {userInfo.phone || "Chưa cập nhật SĐT"}</p>
                    <p>📍 {userInfo.address || "Chưa cập nhật địa chỉ"}</p>
                    <Link href="/profile" className="text-blue-600 text-xs hover:underline">Sửa thông tin</Link>
                </div>

                <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase">Phương thức thanh toán</h3>
                <div className="space-y-3">
                    <label className={`flex items-center gap-3 p-3 border rounded cursor-pointer transition ${paymentMethod === 'COD' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                        <input type="radio" name="payment" className="accent-blue-600" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                        <Truck className="text-orange-500" size={20}/>
                        <div><p className="font-bold text-sm text-gray-800">Thanh toán khi nhận hàng</p></div>
                    </label>
                    <label className={`flex items-center gap-3 p-3 border rounded cursor-pointer transition ${paymentMethod === 'BANK' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                        <input type="radio" name="payment" className="accent-blue-600" checked={paymentMethod === 'BANK'} onChange={() => setPaymentMethod('BANK')} />
                        <Landmark className="text-green-600" size={20}/>
                        <div><p className="font-bold text-sm text-gray-800">Chuyển khoản ngân hàng</p></div>
                    </label>
                    <label className={`flex items-center gap-3 p-3 border rounded cursor-pointer transition ${paymentMethod === 'STRIPE' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                        <input type="radio" name="payment" className="accent-blue-600" checked={paymentMethod === 'STRIPE'} onChange={() => setPaymentMethod('STRIPE')} />
                        <CreditCard className="text-purple-600" size={20}/>
                        <div><p className="font-bold text-sm text-gray-800">Thẻ quốc tế (Visa/Master)</p></div>
                    </label>
                </div>
              </div>

              <div className="bg-white p-5 rounded shadow-sm border border-gray-200">
                <div className="flex justify-between items-end">
                    <span className="font-bold text-gray-800">Tổng cộng:</span>
                    <span className="text-2xl font-bold text-red-600">{new Intl.NumberFormat('vi-VN').format(totalPrice)} đ</span>
                </div>
                <button onClick={handleCheckout} className="w-full bg-red-600 text-white py-3 rounded font-bold hover:bg-red-700 flex items-center justify-center gap-2 shadow-lg mt-4 transition">
                  {paymentMethod === 'STRIPE' ? 'Mua ngay' : 'Mua ngay'} <ArrowRight size={18}/>
                </button>
              </div>
            </div>
        </div>
      </div>

      {/* --- MODAL BANK --- */}
      {showBankModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden relative animate-in fade-in zoom-in duration-300">
            <button onClick={() => setShowBankModal(false)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition"><X size={24}/></button>
            <div className="p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">Thông Tin Chuyển Khoản</h2>
                <div className="flex justify-center mb-6"><img src="/qr-code.jpg" className="w-96 h-96 object-contain border-2 border-gray-200 rounded-xl shadow-sm" /></div>
                <div className="text-gray-800 mb-6 space-y-3">
                    <div className="flex items-center justify-center gap-2 text-lg font-medium text-gray-700"><ScanLine className="text-blue-600" size={24}/><span>Quý khách vui lòng quét QR Code để thanh toán</span></div>
                    <div className="flex items-center justify-center gap-2 text-red-600 font-bold text-lg bg-red-50 p-2 rounded-lg border border-red-100 whitespace-nowrap"><AlertTriangle size={24} /><span>LƯU Ý ghi chú rõ nội dung: Họ tên + Số điện thoại</span></div>
                    {(userInfo.fullName || userInfo.phone) && (
                        <div className="mt-4 bg-gray-100 p-3 rounded border border-dashed border-gray-300">
                             <p className="text-sm text-gray-500 mb-1">Gợi ý nội dung:</p>
                             <p className="font-mono font-bold text-blue-600 select-all text-xl tracking-wide">{userInfo.fullName || "TEN"} {userInfo.phone || "SDT"}</p>
                        </div>
                    )}
                </div>
                <button onClick={handleConfirmBankTransfer} className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 shadow-lg shadow-green-100 transition transform hover:scale-[1.01]">XÁC NHẬN ĐÃ THANH TOÁN</button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL STRIPE --- */}
      {showStripeModal && clientSecret && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative">
            <button onClick={() => setShowStripeModal(false)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-2xl font-bold z-10">&times;</button>
            <div className="p-6">
                <h2 className="text-xl font-bold mb-4 text-center text-gray-800 border-b pb-2">Thanh Toán Qua Thẻ</h2>
                {/* Lưu ý: onClose ở đây chỉ đóng modal, không clear cart vì đây là Mua Ngay */}
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <CheckoutForm 
                        amount={totalPrice} 
                        productName={`Đơn hàng: ${product.name}`} 
                        prefillName={userInfo.fullName} 
                        onClose={() => setShowStripeModal(false)} 
                    />
                </Elements>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}