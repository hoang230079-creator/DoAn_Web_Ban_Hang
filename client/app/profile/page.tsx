"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { User, Lock, History, LayoutDashboard, Landmark, CreditCard, ShieldCheck, MapPin, Eye, Package, X, Save, ChevronRight, Calendar, Mail, Phone, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'INFO' | 'BANK' | 'ORDERS' | 'SECURITY'>('INFO');

  // Dữ liệu User
  const [formData, setFormData] = useState({
    username: "", fullName: "", phone: "", email: "", dob: "", address: "",
    bankName: "", bankAccount: "", bankHolder: "",
    visaNumber: "", visaHolder: "", visaExpiry: ""
  });

  // State các chức năng khác
  const [newUsername, setNewUsername] = useState("");
  const [passData, setPassData] = useState({ oldPass: "", newPass: "", confirmPass: "" });
  const [orders, setOrders] = useState<any[]>([]);

  // State Modal Chi tiết đơn hàng
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  // State địa chỉ
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);
  const [selectedProv, setSelectedProv] = useState(""); 
  const [selectedDist, setSelectedDist] = useState(""); 
  const [selectedWard, setSelectedWard] = useState(""); 
  const [street, setStreet] = useState(""); 

  // --- INIT (GIỮ NGUYÊN) ---
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      if (!token) { router.push("/login"); return; }
      try {
        const [resProfile, resProv] = await Promise.all([
            fetch("http://localhost:3000/users/profile", { headers: { Authorization: `Bearer ${token}` } }),
            fetch("https://esgoo.net/api-tinhthanh/1/0.htm")
        ]);
        if (resProfile.ok) {
          const data = await resProfile.json();
          setFormData(prev => ({ ...prev, ...data }));
          setNewUsername(data.username);
          if(data.address) setStreet(data.address);
        }
        if (resProv.ok) {
            const dataProv = await resProv.json();
            if(dataProv.error === 0) setProvinces(dataProv.data);
        }
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    init();
  }, [router]);

  useEffect(() => {
    if (!selectedProv) { setDistricts([]); return; }
    fetch(`https://esgoo.net/api-tinhthanh/2/${selectedProv}.htm`).then(res => res.json()).then(data => { if(data.error === 0) setDistricts(data.data); });
    setSelectedDist(""); setSelectedWard("");
  }, [selectedProv]);

  useEffect(() => {
    if (!selectedDist) { setWards([]); return; }
    fetch(`https://esgoo.net/api-tinhthanh/3/${selectedDist}.htm`).then(res => res.json()).then(data => { if(data.error === 0) setWards(data.data); });
    setSelectedWard("");
  }, [selectedDist]);

  const fetchOrders = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/orders/mine", { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setOrders(await res.json());
  };

  // --- HANDLERS (GIỮ NGUYÊN) ---
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    
    let finalAddress = formData.address;
    if (activeTab === 'INFO' && selectedProv && selectedDist && selectedWard && street) {
        const pName = provinces.find(p => p.id === selectedProv)?.full_name;
        const dName = districts.find(d => d.id === selectedDist)?.full_name;
        const wName = wards.find(w => w.id === selectedWard)?.full_name;
        finalAddress = `${street}, ${wName}, ${dName}, ${pName}`;
    }

    try {
      const res = await fetch("http://localhost:3000/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...formData, address: finalAddress }),
      });
      if (res.ok) {
          alert("✅ Cập nhật thành công!");
          if(activeTab === 'INFO') {
             setFormData(prev => ({ ...prev, address: finalAddress }));
             setSelectedProv(""); setSelectedDist(""); setSelectedWard(""); setStreet(finalAddress);
          }
      } else alert("Lỗi cập nhật.");
    } catch (e) { alert("Lỗi server"); }
  };

  const handleChangeUsername = async () => {
      if(!newUsername.trim()) return alert("Tên tài khoản không được để trống");
      if(newUsername === formData.username) return alert("Tên mới trùng với tên cũ");
      const token = localStorage.getItem("token");
      try {
        const res = await fetch("http://localhost:3000/users/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ newUsername: newUsername }),
        });
        if (res.ok) {
            alert("✅ Đổi tên tài khoản thành công! Vui lòng đăng nhập lại.");
            localStorage.clear();
            router.push("/login");
        } else {
            const err = await res.json();
            alert(`❌ Lỗi: ${err.message}`);
        }
      } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passData.newPass !== passData.confirmPass) { alert("Mật khẩu xác nhận không khớp!"); return; }
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/users/change-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldPass: passData.oldPass, newPass: passData.newPass }),
    });
    if (res.ok) { 
        alert("✅ Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
        localStorage.clear();
        router.push("/login");
    } else {
        const err = await res.json();
        alert(`❌ Lỗi: ${err.message}`);
    }
  };

  const getStatusBadge = (status: string) => {
      const styles: any = {
          'PENDING': 'bg-yellow-100 text-yellow-700 border-yellow-200',
          'PAID': 'bg-teal-100 text-teal-700 border-teal-200',
          'APPROVED': 'bg-blue-100 text-blue-700 border-blue-200',
          'SHIPPING': 'bg-purple-100 text-purple-700 border-purple-200',
          'DELIVERED': 'bg-green-100 text-green-700 border-green-200',
          'CANCELLED': 'bg-red-100 text-red-700 border-red-200'
      };
      const labels: any = {
          'PENDING': 'Chờ xử lý',
          'PAID': 'Đã thanh toán',
          'APPROVED': 'Đã duyệt',
          'SHIPPING': 'Đang giao',
          'DELIVERED': 'Giao thành công',
          'CANCELLED': 'Đã hủy'
      };
      return <span className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[status] || 'bg-gray-100 text-gray-600'}`}>{labels[status] || status}</span>;
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;
  
  // Custom Styles
  const inputClass = "w-full border border-gray-300 p-3 rounded-xl text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm";
  const labelClass = "text-sm font-bold text-gray-700 mb-1 block";
  const cardClass = "bg-white rounded-3xl shadow-xl border border-gray-100 p-8"; // Card nổi khối hơn

  return (
    <div className="min-h-screen bg-[#f0f2f5] pb-20"> {/* Đổi màu nền xám nhẹ chuẩn hơn */}
      <Header />
      
      {/* 1. BANNER HEADER (Giữ nguyên độ cao nhưng bỏ nội dung thừa) */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 h-40 flex items-center justify-center relative overflow-hidden shadow-sm">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
                <div className="absolute top-[-50px] right-[-50px] w-60 h-60 bg-white rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-50px] left-[-50px] w-40 h-40 bg-purple-500 rounded-full blur-3xl"></div>
          </div>
          <div className="max-w-7xl mx-auto px-4 w-full relative z-10 text-center">
              <h1 className="text-3xl font-extrabold text-white flex items-center justify-center gap-3">
                 <LayoutDashboard className="text-blue-200" size={32}/> Trung Tâm Tài Khoản
              </h1>
              <p className="text-blue-100 mt-2 text-sm opacity-90">Quản lý hồ sơ và bảo mật tài khoản</p>
          </div>
      </div>

      {/* 2. MAIN LAYOUT (2 CỘT) - SỬA: mt-8 để nằm DƯỚI banner */}
      <div className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 md:grid-cols-4 gap-6 relative z-20">
        
        {/* === CỘT TRÁI: USER INFO + MENU === */}
        <div className="md:col-span-1 space-y-6">
            
            {/* a. THẺ TÊN (USER INFO) - SỬA: Nhỏ gọn hơn */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-5 flex flex-col items-center text-center animate-fade-in-up relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div> {/* Line trang trí trên cùng */}
                
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-extrabold text-2xl mb-3 border-4 border-white shadow-md">
                    {formData.fullName ? formData.fullName.charAt(0).toUpperCase() : <User />}
                </div>
                <h2 className="text-base font-bold text-gray-800 truncate w-full px-2">{formData.fullName || formData.username}</h2>
                <p className="text-xs text-gray-500 truncate w-full mb-3 px-2">{formData.email || "Chưa cập nhật email"}</p>
                <div className="text-[10px] uppercase tracking-wider bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold shadow-sm">
                    Thành viên
                </div>
            </div>

            {/* b. MENU ĐIỀU HƯỚNG - Nổi khối rõ ràng */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                <div className="p-2 space-y-1">
                    {[
                        { id: 'INFO', icon: User, label: "Thông tin cá nhân" },
                        { id: 'BANK', icon: Landmark, label: "Tài khoản / Thẻ" },
                        { id: 'ORDERS', icon: History, label: "Lịch sử mua hàng" },
                        { id: 'SECURITY', icon: ShieldCheck, label: "Bảo mật tài khoản" }
                    ].map((item) => (
                        <button 
                            key={item.id}
                            onClick={()=>{setActiveTab(item.id as any); if(item.id === 'ORDERS') fetchOrders();}} 
                            className={`w-full p-3.5 rounded-xl text-left flex items-center justify-between transition-all duration-300 font-medium text-sm ${activeTab===item.id ? 'bg-blue-600 text-white shadow-md transform translate-x-1' : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'}`}
                        >
                            <div className="flex items-center gap-3">
                                <item.icon size={18} /> {item.label}
                            </div>
                            {activeTab===item.id && <ChevronRight size={16} className="opacity-80"/>}
                        </button>
                    ))}
                </div>
                <div className="p-2 border-t border-gray-100 mt-1">
                     <button onClick={()=>{localStorage.clear(); router.push('/login')}} className="w-full p-3 rounded-xl text-left flex items-center gap-3 text-red-500 hover:bg-red-50 transition-colors text-sm font-bold">
                        <LogOut size={18}/> Đăng xuất
                     </button>
                </div>
            </div>
        </div>

        {/* === CỘT PHẢI: NỘI DUNG CHI TIẾT === */}
        <div className="md:col-span-3">
            {/* Container chung cho nội dung phải để đồng bộ style */}
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 min-h-[500px] animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                
                {/* 1. THÔNG TIN CÁ NHÂN */}
                {activeTab === 'INFO' && (
                    <>
                        <h2 className="text-xl font-bold text-gray-800 mb-6 pb-4 border-b border-gray-100 flex items-center gap-3">
                            <span className="p-2 bg-blue-100 rounded-lg text-blue-600"><User size={20}/></span>
                            Thông tin chung
                        </h2>
                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div><label className={labelClass}>Họ và tên</label><input className={inputClass} value={formData.fullName} onChange={e=>setFormData({...formData, fullName:e.target.value})}/></div>
                                <div><label className={labelClass}>Số điện thoại</label><input className={inputClass} value={formData.phone} onChange={e=>setFormData({...formData, phone:e.target.value})}/></div>
                                <div><label className={labelClass}>Email</label><input className={inputClass} value={formData.email} onChange={e=>setFormData({...formData, email:e.target.value})}/></div>
                                <div><label className={labelClass}>Ngày sinh</label><input type="date" className={inputClass} value={formData.dob} onChange={e=>setFormData({...formData, dob:e.target.value})}/></div>
                            </div>
                            
                            <div className="pt-6 mt-2">
                                <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <span className="p-1.5 bg-red-100 rounded-md text-red-600"><MapPin size={18}/></span>
                                    Địa chỉ giao hàng
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                    <select className={inputClass} value={selectedProv} onChange={(e) => setSelectedProv(e.target.value)}><option value="">-- Tỉnh/TP --</option>{provinces.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>
                                    <select className={inputClass} value={selectedDist} onChange={(e) => setSelectedDist(e.target.value)}><option value="">-- Quận/Huyện --</option>{districts.map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}</select>
                                    <select className={inputClass} value={selectedWard} onChange={(e) => setSelectedWard(e.target.value)}><option value="">-- Phường/Xã --</option>{wards.map(w => <option key={w.id} value={w.id}>{w.full_name}</option>)}</select>
                                </div>
                                <div><label className={labelClass}>Số nhà, tên đường</label><input placeholder="VD: 123 Đường ABC..." className={inputClass} value={street} onChange={e=>setStreet(e.target.value)}/></div>
                                <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600 border border-gray-100 flex gap-2">
                                    <MapPin size={16} className="mt-0.5 text-blue-500"/> 
                                    <span>Địa chỉ hiện tại: <b>{formData.address || "Chưa cập nhật"}</b></span>
                                </div>
                            </div>
                            
                            <div className="flex justify-end pt-4 border-t border-dashed border-gray-100">
                                <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200/50 transition transform hover:-translate-y-0.5 flex items-center gap-2">
                                    <Save size={18}/> Lưu Thay Đổi
                                </button>
                            </div>
                        </form>
                    </>
                )}

                {/* 2. NGÂN HÀNG & VISA */}
                {activeTab === 'BANK' && (
                    <form onSubmit={handleUpdateProfile} className="space-y-8">
                        {/* Ngân hàng */}
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <span className="p-2 bg-green-100 rounded-lg text-green-600"><Landmark size={20}/></span>
                                Tài khoản Ngân hàng
                            </h2>
                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div><label className={labelClass}>Tên Ngân hàng</label><input placeholder="VD: Vietcombank" className={inputClass} value={formData.bankName} onChange={e=>setFormData({...formData, bankName:e.target.value})}/></div>
                                <div><label className={labelClass}>Số tài khoản</label><input className={inputClass} placeholder="VD: 1903..." value={formData.bankAccount} onChange={e=>setFormData({...formData, bankAccount:e.target.value})}/></div>
                                <div className="md:col-span-2"><label className={labelClass}>Tên chủ tài khoản (Không dấu)</label><input className={`${inputClass} uppercase`} placeholder="NGUYEN VAN A" value={formData.bankHolder} onChange={e=>setFormData({...formData, bankHolder:e.target.value})}/></div>
                            </div>
                        </div>

                        {/* Thẻ Visa */}
                        <div>
                             <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <span className="p-2 bg-purple-100 rounded-lg text-purple-600"><CreditCard size={20}/></span>
                                Thẻ tín dụng
                            </h2>
                             <div className="flex flex-col xl:flex-row gap-8">
                                <div className="flex-1 space-y-5 bg-gray-50 p-6 rounded-2xl border border-gray-100">
                                    <div><label className={labelClass}>Số thẻ</label><input className={inputClass} placeholder="4242 4242..." value={formData.visaNumber} onChange={e=>setFormData({...formData, visaNumber:e.target.value})}/></div>
                                    <div className="flex gap-4">
                                        <div className="flex-1"><label className={labelClass}>Ngày hết hạn</label><input placeholder="MM/YY" className={inputClass} value={formData.visaExpiry} onChange={e=>setFormData({...formData, visaExpiry:e.target.value})}/></div>
                                        <div className="flex-1"><label className={labelClass}>CVV</label><input type="password" placeholder="***" className={inputClass} disabled /></div>
                                    </div>
                                    <div><label className={labelClass}>Tên in trên thẻ</label><input className={`${inputClass} uppercase`} placeholder="NGUYEN VAN A" value={formData.visaHolder} onChange={e=>setFormData({...formData, visaHolder:e.target.value})}/></div>
                                </div>

                                {/* Mô phỏng thẻ Visual */}
                                <div className="w-full xl:w-80 h-48 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-2xl text-white p-6 flex flex-col justify-between relative overflow-hidden self-center flex-shrink-0 border border-gray-600 transform hover:scale-105 transition-transform duration-300">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10"></div>
                                    <div className="flex justify-between items-start">
                                        <div className="text-xs opacity-75">Debit Card</div>
                                        <div className="font-bold italic text-lg tracking-wider">VISA</div>
                                    </div>
                                    <div className="font-mono text-xl tracking-widest drop-shadow-md">{formData.visaNumber || "**** **** **** ****"}</div>
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <div className="text-[10px] opacity-75 uppercase">Card Holder</div>
                                            <div className="font-bold text-sm uppercase tracking-wide truncate max-w-[150px]">{formData.visaHolder || "YOUR NAME"}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] opacity-75 uppercase">Expires</div>
                                            <div className="font-bold text-sm">{formData.visaExpiry || "MM/YY"}</div>
                                        </div>
                                    </div>
                                </div>
                             </div>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-dashed border-gray-100">
                             <button className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition flex items-center gap-2">
                                <Save size={18}/> Lưu Thông Tin Thẻ
                             </button>
                        </div>
                    </form>
                )}

                {/* 3. LỊCH SỬ ĐƠN HÀNG */}
                {activeTab === 'ORDERS' && (
                    <>
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                                <span className="p-2 bg-indigo-100 rounded-lg text-indigo-600"><History size={20}/></span>
                                Lịch sử đơn hàng
                            </h2>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-lg text-sm font-bold border border-gray-200">{orders.length} đơn</span>
                        </div>

                        {orders.length === 0 ? (
                            <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                                <Package className="mx-auto text-gray-300 mb-4" size={60}/>
                                <p className="text-gray-500 font-medium">Bạn chưa mua đơn hàng nào.</p>
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                                {orders.map((order: any) => (
                                    <div key={order._id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 group">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 border-b border-gray-50 pb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                                    <Package size={22}/>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-800 text-base">Đơn #{order._id.slice(-6).toUpperCase()}</p>
                                                    <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar size={12}/> {new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                {getStatusBadge(order.status)}
                                                <p className="font-extrabold text-red-600 text-lg">{new Intl.NumberFormat('vi-VN').format(order.totalAmount)} đ</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <p className="text-gray-500 text-sm truncate max-w-[200px] md:max-w-lg">{order.items?.map((i:any) => i.name).join(", ")}</p>
                                            <button 
                                                onClick={() => setSelectedOrder(order)}
                                                className="px-5 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-blue-600 hover:text-white font-medium text-sm transition-all flex items-center gap-2"
                                            >
                                                Chi tiết <ChevronRight size={14}/>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* 4. BẢO MẬT */}
                {activeTab === 'SECURITY' && (
                    <div className="space-y-10">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-3">
                                <span className="p-2 bg-blue-100 rounded-lg text-blue-600"><ShieldCheck size={20}/></span>
                                Đổi tên đăng nhập
                            </h2>
                            <p className="text-sm text-gray-500 mb-6 pl-12">Thay đổi tên đăng nhập sẽ yêu cầu bạn đăng nhập lại.</p>
                            <div className="flex gap-4 items-end max-w-xl pl-12">
                                <div className="flex-1">
                                    <label className={labelClass}>Tên đăng nhập mới</label>
                                    <input className={inputClass} value={newUsername} onChange={e=>setNewUsername(e.target.value)} placeholder="Nhập tên mới..."/>
                                </div>
                                <button onClick={handleChangeUsername} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200/50">Lưu</button>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800 mb-2 flex items-center gap-3">
                                <span className="p-2 bg-red-100 rounded-lg text-red-600"><Lock size={20}/></span>
                                Đổi mật khẩu
                            </h2>
                            <p className="text-sm text-gray-500 mb-6 pl-12">Sử dụng mật khẩu mạnh để bảo vệ tài khoản của bạn.</p>
                            <form onSubmit={handleChangePass} className="space-y-5 max-w-xl pl-12">
                                <div><label className={labelClass}>Mật khẩu hiện tại</label><input type="password" required className={inputClass} value={passData.oldPass} onChange={e=>setPassData({...passData, oldPass:e.target.value})}/></div>
                                <div><label className={labelClass}>Mật khẩu mới</label><input type="password" required className={inputClass} value={passData.newPass} onChange={e=>setPassData({...passData, newPass:e.target.value})}/></div>
                                <div><label className={labelClass}>Xác nhận mật khẩu mới</label><input type="password" required className={inputClass} value={passData.confirmPass} onChange={e=>setPassData({...passData, confirmPass:e.target.value})}/></div>
                                <div className="pt-2">
                                    <button className="bg-white text-red-600 border border-red-200 px-8 py-3 rounded-xl font-bold hover:bg-red-50 transition w-full md:w-auto shadow-sm">Xác Nhận Đổi Mật Khẩu</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* --- MODAL CHI TIẾT ĐƠN HÀNG (GIỮ NGUYÊN) --- */}
      {selectedOrder && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-md">
              <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
                  <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                      <div>
                          <h3 className="font-extrabold text-2xl text-gray-800">Chi tiết đơn hàng</h3>
                          <p className="text-sm text-gray-500 mt-1">#{selectedOrder._id.slice(-6).toUpperCase()} - {new Date(selectedOrder.createdAt).toLocaleString('vi-VN')}</p>
                      </div>
                      <button onClick={() => setSelectedOrder(null)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white border hover:bg-red-50 hover:text-red-500 transition shadow-sm"><X size={20}/></button>
                  </div>
                  
                  <div className="p-8 overflow-y-auto">
                      {/* Trạng thái */}
                      <div className="flex justify-between items-center mb-8 bg-blue-50 p-6 rounded-2xl border border-blue-100">
                          <div><p className="text-xs font-bold text-blue-800 mb-1 tracking-wider">TRẠNG THÁI</p>{getStatusBadge(selectedOrder.status)}</div>
                          <div className="text-right"><p className="text-xs font-bold text-blue-800 mb-1 tracking-wider">THANH TOÁN</p><p className="font-bold text-gray-800 text-lg">{selectedOrder.paymentMethod}</p></div>
                      </div>

                      {/* Danh sách SP */}
                      <h4 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide border-b pb-2">Sản phẩm ({selectedOrder.items?.length})</h4>
                      <div className="space-y-4 mb-8">
                          {selectedOrder.items.map((item: any, idx: number) => (
                              <div key={idx} className="flex gap-5 items-center p-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition">
                                  <div className="w-16 h-16 border rounded-xl bg-white flex items-center justify-center overflow-hidden p-1 shadow-sm">
                                      {item.image ? <img src={`http://localhost:3000${item.image}`} className="w-full h-full object-contain"/> : <Package size={24} className="text-gray-300"/>}
                                  </div>
                                  <div className="flex-1">
                                      <p className="font-bold text-gray-800 text-base line-clamp-1">{item.name}</p>
                                      <p className="text-sm text-gray-500 mt-1">Số lượng: <span className="font-bold text-black">{item.quantity}</span></p>
                                  </div>
                                  <div className="text-right">
                                      <p className="text-base font-bold text-blue-600">{new Intl.NumberFormat('vi-VN').format(item.price * item.quantity)} đ</p>
                                  </div>
                              </div>
                          ))}
                      </div>
                      
                      {/* Tổng tiền */}
                      <div className="flex justify-between items-center pt-6 border-t-2 border-dashed border-gray-200">
                          <span className="font-bold text-gray-600 text-lg">Tổng thanh toán</span>
                          <span className="font-extrabold text-red-600 text-3xl">{new Intl.NumberFormat('vi-VN').format(selectedOrder.totalAmount)} đ</span>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}