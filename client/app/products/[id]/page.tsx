"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "@/components/Header";
import { useCart } from "@/context/CartContext";
import { ShoppingCart, Check, Truck, ShieldCheck, RefreshCw, Zap, Package } from "lucide-react";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:3000/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        }
      } catch (error) {
        console.error("Lỗi tải sản phẩm");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleBuyNow = () => {
    if (!product) return;
    const buyNowItem = { 
        ...product, 
        quantity: quantity 
    };
    localStorage.setItem("buyNowItem", JSON.stringify(buyNowItem));
    router.push("/checkout");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;
  if (!product) return <div className="p-20 text-center text-xl text-gray-500 font-bold">Không tìm thấy sản phẩm</div>;

  return (
    <div className="min-h-screen bg-[#f0f2f5] pb-20">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 mt-8">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="flex flex-col lg:flex-row">
                
                {/* 1. KHUNG ẢNH SẢN PHẨM */}
                <div className="w-full lg:w-1/2 p-10 bg-white flex items-center justify-center border-b lg:border-b-0 lg:border-r border-gray-100 relative">
                    <div className="relative w-full h-[450px] flex items-center justify-center group">
                        {/* Vòng tròn nền trang trí */}
                        <div className="absolute w-[400px] h-[400px] bg-blue-50 rounded-full opacity-50 blur-3xl -z-10 group-hover:bg-blue-100 transition-colors duration-500"></div>
                        
                        {product.image ? (
                            <img 
                                src={`http://localhost:3000${product.image}`} 
                                alt={product.name} 
                                className="max-w-full max-h-full object-contain drop-shadow-lg transition-transform duration-500 hover:scale-110 z-10"
                            />
                        ) : (
                            <div className="flex flex-col items-center text-gray-300">
                                <Package size={64} />
                                <span className="mt-2 text-sm font-medium">Chưa có ảnh</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. THÔNG TIN SẢN PHẨM */}
                <div className="w-full lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
                    {/* Thương hiệu */}
                    <div className="mb-4">
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                            {product.brand || "Sản phẩm"}
                        </span>
                    </div>
                    
                    {/* Tên sản phẩm */}
                    <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-800 mb-6 leading-tight">
                        {product.name}
                    </h1>
                    
                    {/* Giá và Kho */}
                    <div className="bg-gray-50 rounded-2xl p-5 mb-8 flex items-center justify-between border border-gray-100">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Giá bán ưu đãi:</p>
                            <span className="text-4xl font-bold text-red-600">
                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                            </span>
                        </div>
                        <div className="text-right">
                             {product.stock > 0 ? (
                                <div className="flex flex-col items-end">
                                    <span className="text-sm text-gray-500 mb-1">Tình trạng:</span>
                                    <span className="flex items-center gap-1.5 text-green-700 bg-green-100 px-3 py-1 rounded-lg text-sm font-bold">
                                        <Check size={16} strokeWidth={3}/> Còn hàng ({product.stock})
                                    </span>
                                </div>
                            ) : (
                                <span className="text-red-600 bg-red-100 px-3 py-1 rounded-lg text-sm font-bold">Hết hàng</span>
                            )}
                        </div>
                    </div>

                    {/* Các chính sách (Icon) */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl shadow-sm">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Truck size={20}/></div>
                            <span className="text-sm font-medium text-gray-700">Freeship toàn quốc</span>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl shadow-sm">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><ShieldCheck size={20}/></div>
                            <span className="text-sm font-medium text-gray-700">Bảo hành chính hãng</span>
                        </div>
                    </div>

                    {/* Bộ chọn số lượng */}
                    <div className="flex items-center gap-6 mb-8">
                        <span className="font-bold text-gray-700 text-sm uppercase tracking-wide">Số lượng:</span>
                        <div className="flex items-center bg-white border border-gray-300 rounded-xl overflow-hidden shadow-sm">
                            <button 
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-12 h-10 hover:bg-gray-100 text-gray-600 font-bold transition flex items-center justify-center active:scale-90"
                            >-</button>
                            <input 
                                type="text" 
                                value={quantity} 
                                readOnly 
                                className="w-14 h-10 text-center font-bold text-gray-800 outline-none bg-transparent"
                            />
                            <button 
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-12 h-10 hover:bg-gray-100 text-gray-600 font-bold transition flex items-center justify-center active:scale-90"
                            >+</button>
                        </div>
                    </div>

                    {/* NÚT MUA HÀNG (Action Buttons) */}
                    <div className="flex gap-4">
                        <button 
                            onClick={() => addToCart({...product, quantity})}
                            className="flex-1 border-2 border-blue-600 text-blue-700 py-4 rounded-2xl font-bold text-lg hover:bg-blue-50 transition transform active:scale-95 flex items-center justify-center gap-2"
                        >
                            <ShoppingCart size={22}/> Thêm Giỏ Hàng
                        </button>
                        
                        <button 
                            onClick={handleBuyNow} 
                            className="flex-1 bg-gradient-to-r from-red-600 to-orange-500 text-white py-4 rounded-2xl font-bold text-lg hover:from-red-700 hover:to-orange-600 transition transform active:scale-95 shadow-lg shadow-red-200 flex items-center justify-center gap-2"
                        >
                            <Zap size={22} fill="currentColor"/> Mua Ngay
                        </button>
                    </div>
                </div>
            </div>

            {/* 3. MÔ TẢ CHI TIẾT */}
            <div className="p-8 lg:p-12 border-t border-gray-200 bg-gray-50/50">
                <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-blue-600 rounded-full"></span>
                    Thông tin chi tiết sản phẩm
                </h3>
                <div className="prose max-w-none text-gray-600 leading-8 text-base bg-white p-6 rounded-2xl border border-gray-100 shadow-sm whitespace-pre-line">
                    {product.description || "Chưa có mô tả cho sản phẩm này."}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}