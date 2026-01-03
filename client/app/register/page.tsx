"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Lock, Mail, Phone, Calendar, UserPlus, Cpu, ChevronLeft } from "lucide-react";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    fullName: "",
    email: "",
    phone: "",
    dob: "",
  });

  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert("🎉 Đăng ký thành công! Vui lòng đăng nhập.");
        router.push("/login");
      } else {
        const errorData = await res.json();
        alert(`❌ Đăng ký thất bại: ${errorData.message}`);
      }
    } catch (error) {
      alert("Lỗi kết nối server!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 relative overflow-hidden">
      
      {/* HIỆU ỨNG NỀN ĐỘNG */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      {/* CARD CONTAINER */}
      <div className="bg-white/95 backdrop-blur-sm w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 border border-white/20 my-8">
        
        {/* CỘT TRÁI: BRANDING (Giống trang Login để đồng bộ) */}
        <div className="w-full md:w-5/12 bg-gradient-to-br from-slate-800 to-slate-900 text-white p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
                <Link href="/" className="flex items-center gap-3 mb-8 group">
                    <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md group-hover:bg-white/20 transition">
                        <Cpu size={32} className="text-blue-400"/>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight">LMH Store</h1>
                </Link>
                <h2 className="text-2xl font-bold mb-4">Gia nhập cộng đồng công nghệ</h2>
                <p className="text-slate-300 leading-relaxed mb-6">
                    Tạo tài khoản ngay để nhận ưu đãi đặc biệt, theo dõi đơn hàng và trải nghiệm mua sắm tốt nhất.
                </p>
                <ul className="space-y-3 text-slate-400 text-sm">
                    <li className="flex items-center gap-2">✨ Tích điểm đổi quà</li>
                    <li className="flex items-center gap-2">🚀 Ưu đãi thành viên mới</li>
                    <li className="flex items-center gap-2">🛡️ Bảo mật thông tin tuyệt đối</li>
                </ul>
            </div>
            
            {/* Họa tiết trang trí */}
            <div className="absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2 opacity-10">
                <UserPlus size={300} />
            </div>
            
            <div className="relative z-10 mt-10">
                <p className="text-sm text-slate-500">© 2026 - Được thiết kế bởi Lê Minh Hoàng.</p>
            </div>
        </div>

        {/* CỘT PHẢI: FORM ĐĂNG KÝ */}
        <div className="w-full md:w-7/12 p-8 md:p-12 bg-white flex flex-col justify-center">
            <div className="animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-3xl font-extrabold text-gray-800">Đăng Ký</h2>
                    <Link href="/login" className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1 transition">
                        <ChevronLeft size={16}/> Về đăng nhập
                    </Link>
                </div>

                <form onSubmit={handleRegister} className="space-y-5">
                    
                    {/* Hàng 1: Username & Password */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase">Tên đăng nhập</label>
                            <div className="relative flex items-center">
                                <User className="absolute left-3 text-gray-400" size={18}/>
                                <input name="username" required className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800 font-medium" placeholder="username" onChange={handleChange} />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase">Mật khẩu</label>
                            <div className="relative flex items-center">
                                <Lock className="absolute left-3 text-gray-400" size={18}/>
                                <input type="password" name="password" required className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800 font-medium" placeholder="••••••" onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    {/* Hàng 2: Họ tên */}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-600 uppercase">Họ và tên</label>
                        <div className="relative flex items-center">
                            <UserPlus className="absolute left-3 text-gray-400" size={18}/>
                            <input name="fullName" required className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800 font-medium" placeholder="Nguyễn Văn A" onChange={handleChange} />
                        </div>
                    </div>

                    {/* Hàng 3: Email & SĐT */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase">Email</label>
                            <div className="relative flex items-center">
                                <Mail className="absolute left-3 text-gray-400" size={18}/>
                                <input type="email" name="email" required className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800 font-medium" placeholder="email@example.com" onChange={handleChange} />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-600 uppercase">Số điện thoại</label>
                            <div className="relative flex items-center">
                                <Phone className="absolute left-3 text-gray-400" size={18}/>
                                <input type="tel" name="phone" required className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800 font-medium" placeholder="09xxxxxxxx" onChange={handleChange} />
                            </div>
                        </div>
                    </div>

                    {/* Hàng 4: Ngày sinh */}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-600 uppercase">Ngày sinh</label>
                        <div className="relative flex items-center">
                            <Calendar className="absolute left-3 text-gray-400" size={18}/>
                            <input type="date" name="dob" required className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-gray-800 font-medium" onChange={handleChange} />
                        </div>
                    </div>

                    <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-700 transition transform hover:scale-[1.01] shadow-lg shadow-green-200/50 flex items-center justify-center gap-2 mt-4">
                        <UserPlus size={22}/> Tạo Tài Khoản Mới
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-500">
                    Bằng việc đăng ký, bạn đồng ý với <Link href="#" className="text-blue-600 underline">Điều khoản dịch vụ</Link> & <Link href="#" className="text-blue-600 underline">Chính sách bảo mật</Link> của TechStore.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}