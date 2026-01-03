"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, LogOut, User, Settings, Cpu } from "lucide-react"; // Thêm icon Cpu cho logo
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext"; 

export default function Header() {
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);
  
  const { cartCount } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const user = localStorage.getItem("username");
    if (user) setUsername(user);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    setUsername(null); // Cập nhật state để giao diện render lại ngay
    router.push("/login");
  };

  return (
    // THAY ĐỔI: Thêm hiệu ứng kính mờ (backdrop-blur) và nền trong suốt
    <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 transition-all duration-300 border-b border-gray-100/50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold text-blue-600 hover:text-blue-700 transition tracking-tight">
          <Cpu className="animate-pulse" /> {/* Icon trang trí động */}
          <span>LMH Store</span>
        </Link>

        <div className="flex items-center gap-4 md:gap-6">
          {/* NÚT GIỎ HÀNG */}
          <Link href="/cart" className="relative group p-2 hover:bg-gray-100 rounded-full transition">
            <ShoppingCart className="text-gray-600 group-hover:text-blue-600 transition" size={22} />
            {mounted && cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-sm ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Info */}
          <div className="flex items-center gap-3">
            {username ? (
              <>
                {/* --- NÚT HỒ SƠ CÁ NHÂN --- */}
                <Link 
                    href="/profile" 
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600 font-medium transition group mr-1"
                    title="Xem hồ sơ cá nhân"
                >
                    <div className="bg-gray-100 p-2 rounded-full group-hover:bg-blue-100 group-hover:text-blue-600 transition">
                        <User size={18} />
                    </div>
                    <span className="hidden sm:block text-sm font-bold">Hi, {username}</span>
                </Link>

                {/* Nút Admin (Chỉ hiện nếu tên là admin) */}
                {username === 'admin' && (
                    <Link href="/admin" className="bg-slate-800 text-white text-xs px-3 py-2 rounded-lg hover:bg-black flex items-center gap-1 shadow-md transition transform hover:scale-105">
                        <Settings size={14}/> <span>Quản Trị</span>
                    </Link>
                )}

                {/* Nút Đăng xuất */}
                <button 
                  onClick={handleLogout}
                  className="text-red-500 hover:bg-red-50 p-2 rounded-full transition flex items-center justify-center border border-transparent hover:border-red-100"
                  title="Đăng xuất"
                >
                  <LogOut size={20}/>
                </button>
              </>
            ) : (
              <Link href="/login" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2 rounded-full hover:shadow-lg hover:from-blue-700 hover:to-indigo-700 font-bold text-sm transition transform hover:-translate-y-0.5">
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}