"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Lock, Mail, LogIn, ChevronLeft, KeyRound, Cpu } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [view, setView] = useState<'LOGIN' | 'FORGOT'>('LOGIN');
  const [forgotData, setForgotData] = useState({ username: "", email: "", newPass: "" });
  const router = useRouter();

  // XỬ LÝ ĐĂNG NHẬP
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("username", data.username);
        localStorage.setItem("role", data.role);
        
        alert(`🎉 Xin chào, ${data.username}!`);
        
        if (data.role === "ADMIN") router.push("/admin");
        else router.push("/");
      } else {
        const err = await res.json();
        alert(`❌ Đăng nhập thất bại: ${err.message}`);
      }
    } catch (error) {
      alert("Lỗi kết nối server!");
    }
  };

  // XỬ LÝ QUÊN MẬT KHẨU
  const handleForgot = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          const res = await fetch("http://localhost:3000/auth/forgot-password", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(forgotData),
          });

          if(res.ok) {
              alert("✅ Đặt lại mật khẩu thành công! Hãy đăng nhập ngay.");
              setView('LOGIN');
              setPassword("");
          } else {
              const err = await res.json();
              alert(`❌ Lỗi: ${err.message}`);
          }
      } catch (error) { alert("Lỗi kết nối server"); }
  };

  return (
    // THAY ĐỔI NỀN: Dùng gradient tối màu sang trọng hơn
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 relative overflow-hidden">
      
      {/* CHI TIẾT TRANG TRÍ NỀN (Các khối sáng trôi nổi) */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      {/* CARD CONTAINER */}
      <div className="bg-white/95 backdrop-blur-sm w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 border border-white/20">
        
        {/* CỘT TRÁI: BRANDING (Màu tối) */}
        <div className="w-full md:w-1/2 bg-gradient-to-br from-slate-800 to-slate-900 text-white p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
                        <Cpu size={32} className="text-blue-400"/>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight">LMH Store</h1>
                </div>
                <p className="text-slate-300 text-lg leading-relaxed mb-6">
                    Khám phá thế giới công nghệ đỉnh cao với trải nghiệm mua sắm tuyệt vời nhất.
                </p>
            </div>
            <div className="relative z-10">
                <p className="text-sm text-slate-400">© 2026 - Được thiết kế bởi Lê Minh Hoàng.</p>
            </div>
            {/* Họa tiết trang trí cột trái */}
            <div className="absolute bottom-0 right-0 transform translate-x-1/3 translate-y-1/3">
                <Cpu size={200} className="text-white/5 rotate-12"/>
            </div>
        </div>

        {/* CỘT PHẢI: FORM (Màu sáng sạch sẽ) */}
        <div className="w-full md:w-1/2 p-10 py-12 bg-white flex flex-col justify-center">
            {view === 'LOGIN' ? (
                // --- VIEW ĐĂNG NHẬP ---
                <div className="animate-fade-in">
                    <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Đăng Nhập</h2>
                    <p className="text-gray-500 mb-8">Chào mừng bạn đến với thế giới của tôi</p>
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Tài khoản</label>
                            <div className="relative flex items-center">
                                <User className="absolute left-4 text-gray-400" size={20}/>
                                <input 
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition font-medium text-gray-800" 
                                    placeholder="Nhập username" 
                                    value={username} 
                                    onChange={(e) => setUsername(e.target.value)} 
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                             <div className="flex justify-between items-center">
                                <label className="text-sm font-bold text-gray-700">Mật khẩu</label>
                                <button type="button" onClick={()=>setView('FORGOT')} className="text-xs text-blue-600 hover:text-blue-800 font-bold transition">Quên mật khẩu?</button>
                            </div>
                            <div className="relative flex items-center">
                                <Lock className="absolute left-4 text-gray-400" size={20}/>
                                <input 
                                    type="password" 
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition font-medium text-gray-800" 
                                    placeholder="••••••••" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                />
                            </div>
                        </div>
                        <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-indigo-700 transition transform hover:scale-[1.02] shadow-lg shadow-blue-200/50 flex items-center justify-center gap-2">
                            <LogIn size={22}/> Đăng Nhập Ngay
                        </button>
                    </form>
                    <div className="mt-8 text-center text-sm text-gray-600">
                        Chưa có tài khoản? <Link href="/register" className="text-blue-600 font-bold hover:underline transition">Tạo tài khoản mới</Link>
                    </div>
                </div>
            ) : (
                // --- VIEW QUÊN MẬT KHẨU ---
                <div className="animate-fade-in">
                    <button onClick={()=>setView('LOGIN')} className="flex items-center gap-1 text-gray-500 hover:text-blue-600 text-sm font-bold mb-6 transition group">
                        <ChevronLeft size={18} className="group-hover:-translate-x-1 transition"/> Quay lại
                    </button>
                    <h2 className="text-2xl font-extrabold text-gray-800 mb-2 flex items-center gap-2"><KeyRound className="text-blue-600"/> Khôi Phục Mật Khẩu</h2>
                    <p className="text-gray-500 mb-6">Nhập thông tin để thiết lập lại mật khẩu.</p>
                    <form onSubmit={handleForgot} className="space-y-5">
                        <div className="relative flex items-center">
                            <User className="absolute left-4 text-gray-400" size={18}/>
                            <input 
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-800" 
                                placeholder="Username của bạn" 
                                value={forgotData.username} 
                                onChange={e=>setForgotData({...forgotData, username: e.target.value})}
                            />
                        </div>
                        <div className="relative flex items-center">
                            <Mail className="absolute left-4 text-gray-400" size={18}/>
                            <input 
                                type="email" 
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-800" 
                                placeholder="Email đăng ký" 
                                value={forgotData.email} 
                                onChange={e=>setForgotData({...forgotData, email: e.target.value})}
                            />
                        </div>
                        <div className="relative flex items-center">
                            <Lock className="absolute left-4 text-gray-400" size={18}/>
                            <input 
                                type="password" 
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-gray-800" 
                                placeholder="Mật khẩu mới" 
                                value={forgotData.newPass} 
                                onChange={e=>setForgotData({...forgotData, newPass: e.target.value})}
                            />
                        </div>
                        <button className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white py-3 rounded-xl font-bold hover:from-red-600 hover:to-pink-700 transition shadow-lg shadow-red-200/50 mt-2">
                            Đặt Lại Mật Khẩu
                        </button>
                    </form>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}