"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Trash2, PlusCircle, Settings, Package, ShoppingCart, Truck, Eye, X, User, MapPin, Tag, Layers, CreditCard, Filter, Edit3 } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'PRODUCTS' | 'ORDERS'>('PRODUCTS');
  
  // DATA
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  // FORM SẢN PHẨM
  const [formData, setFormData] = useState({ name: "", description: "", price: "", stock: "", category: "", brand: "", id: "" });
  const [file, setFile] = useState<File | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // FORM MASTER DATA
  const [newCat, setNewCat] = useState({ name: "", slug: "" });
  const [newBrand, setNewBrand] = useState("");
  const [newPrice, setNewPrice] = useState({ label: "", min: "", max: "" });

  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");
      if (!token || role !== "ADMIN") { router.push("/login"); return; }
      
      setIsLoading(false);
      await Promise.all([fetchProducts(), fetchCategories(), fetchBrands(), fetchPrices(), fetchOrders()]);
    };
    init();
  }, [router]);

  // API Calls (Giữ nguyên)
  const fetchProducts = async () => { setProducts(await (await fetch("http://localhost:3000/products")).json()); };
  const fetchCategories = async () => { setCategories(await (await fetch("http://localhost:3000/categories")).json()); };
  const fetchBrands = async () => { setBrands(await (await fetch("http://localhost:3000/brands")).json()); };
  const fetchPrices = async () => { setPrices(await (await fetch("http://localhost:3000/prices")).json()); };
  const fetchOrders = async () => { try { const res = await fetch("http://localhost:3000/orders"); if (res.ok) setOrders(await res.json()); } catch (e) {} };

  // Master Data Handlers (Giữ nguyên)
  const handleAddCat = async () => { await fetch("http://localhost:3000/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newCat) }); setNewCat({name:"",slug:""}); fetchCategories(); };
  const handleDelCat = async (id:string) => { if(confirm("Xóa?")) { await fetch(`http://localhost:3000/categories/${id}`, { method: "DELETE" }); fetchCategories(); }};
  const handleAddBrand = async () => { await fetch("http://localhost:3000/brands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({name:newBrand}) }); setNewBrand(""); fetchBrands(); };
  const handleDelBrand = async (id:string) => { if(confirm("Xóa?")) { await fetch(`http://localhost:3000/brands/${id}`, { method: "DELETE" }); fetchBrands(); }};
  const handleAddPrice = async () => { await fetch("http://localhost:3000/prices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({label:newPrice.label, min:Number(newPrice.min), max:Number(newPrice.max)}) }); setNewPrice({label:"",min:"",max:""}); fetchPrices(); };
  const handleDelPrice = async (id:string) => { if(confirm("Xóa?")) { await fetch(`http://localhost:3000/prices/${id}`, { method: "DELETE" }); fetchPrices(); }};

  // Product Handlers (Giữ nguyên)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name); data.append("description", formData.description);
    data.append("price", formData.price); data.append("stock", formData.stock);
    data.append("category", formData.category || categories[0]?.slug || "");
    data.append("brand", formData.brand || brands[0]?.name || "");
    if (file) data.append("file", file);
    let url = isEditing ? `http://localhost:3000/products/${formData.id}` : "http://localhost:3000/products";
    let method = isEditing ? "PATCH" : "POST";
    const res = await fetch(url, { method, body: data });
    if (res.ok) { alert("Thành công!"); resetForm(); fetchProducts(); }
  };
  const resetForm = () => { setFormData({ name: "", description: "", price: "", stock: "", category: "", brand: "", id: "" }); setFile(null); setIsEditing(false); };
  const handleEdit = (p: any) => { setFormData({ id: p._id, name: p.name, description: p.description, price: p.price, stock: p.stock, category: p.category, brand: p.brand }); setIsEditing(true); };
  const handleDelete = async (id: string) => { if(confirm("Xóa SP?")) { await fetch(`http://localhost:3000/products/${id}`, { method: "DELETE" }); fetchProducts(); }};

  // Order Handlers (Giữ nguyên)
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
      if(!confirm(`Đổi trạng thái thành ${newStatus}?`)) return;
      try {
          const res = await fetch(`http://localhost:3000/orders/${orderId}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: newStatus })
          });
          if(res.ok) { alert("Cập nhật thành công!"); fetchOrders(); if(selectedOrder) setSelectedOrder({...selectedOrder, status: newStatus}); }
      } catch (e) { alert("Lỗi kết nối"); }
  };

  const handleDeleteOrder = async (orderId: string) => {
      if(!confirm("⚠️ Bạn có chắc muốn xóa vĩnh viễn đơn hàng này không?")) return;
      try {
          const res = await fetch(`http://localhost:3000/orders/${orderId}`, { method: "DELETE" });
          if (res.ok) {
              alert("✅ Đã xóa đơn hàng!");
              fetchOrders();
              if (selectedOrder?._id === orderId) setSelectedOrder(null);
          } else {
              alert("Lỗi khi xóa đơn hàng");
          }
      } catch (e) { alert("Lỗi kết nối server"); }
  };

  const getStatusColor = (status: string) => {
      switch (status) {
          case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200 ring-1 ring-yellow-200';
          case 'PAID': return 'bg-teal-50 text-teal-700 border-teal-200 ring-1 ring-teal-200';
          case 'APPROVED': return 'bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-200';
          case 'SHIPPING': return 'bg-purple-50 text-purple-700 border-purple-200 ring-1 ring-purple-200';
          case 'DELIVERED': return 'bg-green-50 text-green-700 border-green-200 ring-1 ring-green-200';
          case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200 ring-1 ring-red-200';
          default: return 'bg-gray-100 text-gray-800';
      }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>;

  // CSS Styles
  const inputStyle = "w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all";
  const labelStyle = "text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block";
  const cardStyle = "bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow";

  return (
    <div className="min-h-screen bg-[#f3f4f6] pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <h1 className="text-xl font-extrabold text-gray-800 flex items-center gap-2">
                <div className="p-2 bg-blue-600 rounded-lg text-white"><Settings size={20}/></div>
                Trang Quản Trị
            </h1>
            <Link href="/" className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 font-bold transition flex items-center gap-2">
                ← Về Shop
            </Link>
          </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8">
        
        {/* TAB NAVIGATION */}
        <div className="flex bg-white p-1.5 rounded-xl shadow-sm border border-gray-200 w-fit mb-8 mx-auto md:mx-0">
            <button 
                onClick={() => setActiveTab('PRODUCTS')} 
                className={`px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all duration-200 ${activeTab === 'PRODUCTS' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <Package size={18}/> Quản lý Sản Phẩm
            </button>
            <button 
                onClick={() => setActiveTab('ORDERS')} 
                className={`px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all duration-200 ${activeTab === 'ORDERS' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                <ShoppingCart size={18}/> Quản lý Đơn Hàng
            </button>
        </div>

        {/* --- TAB 1: SẢN PHẨM --- */}
        {activeTab === 'PRODUCTS' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                {/* 1. MASTER DATA GRID */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Danh mục */}
                    <div className={cardStyle}>
                        <h3 className="font-bold mb-4 text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <Layers className="text-orange-500" size={20}/> Danh Mục ({categories.length})
                        </h3>
                        <div className="flex gap-2 mb-4">
                            <input placeholder="Tên danh mục..." className={inputStyle} value={newCat.name} onChange={e=>setNewCat({...newCat, name: e.target.value})}/>
                            <input placeholder="Slug..." className={inputStyle} value={newCat.slug} onChange={e=>setNewCat({...newCat, slug: e.target.value})}/>
                            <button onClick={handleAddCat} className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg transition shadow-sm"><PlusCircle size={20}/></button>
                        </div>
                        <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {categories.map(c => (
                                <div key={c._id} className="group flex justify-between items-center bg-gray-50 p-2.5 rounded-lg text-sm border border-gray-100 hover:border-blue-200 transition">
                                    <span className="font-medium text-gray-700">{c.name}</span>
                                    <button onClick={()=>handleDelCat(c._id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Thương hiệu */}
                    <div className={cardStyle}>
                        <h3 className="font-bold mb-4 text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <Tag className="text-purple-500" size={20}/> Thương Hiệu ({brands.length})
                        </h3>
                        <div className="flex gap-2 mb-4">
                            <input placeholder="Tên hãng..." className={inputStyle} value={newBrand} onChange={e=>setNewBrand(e.target.value)}/>
                            <button onClick={handleAddBrand} className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg transition shadow-sm"><PlusCircle size={20}/></button>
                        </div>
                        <div className="max-h-40 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {brands.map(b => (
                                <div key={b._id} className="group flex justify-between items-center bg-gray-50 p-2.5 rounded-lg text-sm border border-gray-100 hover:border-blue-200 transition">
                                    <span className="font-medium text-gray-700">{b.name}</span>
                                    <button onClick={()=>handleDelBrand(b._id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 size={16}/></button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Khoảng giá */}
                    <div className={cardStyle}>
                        <h3 className="font-bold mb-4 text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-3">
                            <CreditCard className="text-green-500" size={20}/> Khoảng Giá ({prices.length})
                        </h3>
                        <div className="grid grid-cols-4 gap-2 mb-4">
                            <div className="col-span-2"><input placeholder="Nhãn" className={inputStyle} value={newPrice.label} onChange={e=>setNewPrice({...newPrice, label: e.target.value})}/></div>
                            <input placeholder="Min" type="number" className={inputStyle} value={newPrice.min} onChange={e=>setNewPrice({...newPrice, min: e.target.value})}/>
                            <input placeholder="Max" type="number" className={inputStyle} value={newPrice.max} onChange={e=>setNewPrice({...newPrice, max: e.target.value})}/>
                        </div>
                        <button onClick={handleAddPrice} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold text-sm mb-4 transition shadow-sm">Thêm Khoảng Giá</button>
                        <div className="max-h-32 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {prices.map(p => (
                                <div key={p._id} className="group flex justify-between items-center bg-gray-50 p-2.5 rounded-lg text-xs border border-gray-100 hover:border-blue-200 transition">
                                    <span className="font-medium text-gray-700">{p.label}</span>
                                    <button onClick={()=>handleDelPrice(p._id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"><Trash2 size={14}/></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. PRODUCT MANAGEMENT AREA */}
                <div className="flex gap-8 flex-col lg:flex-row items-start">
                    {/* Form Thêm/Sửa */}
                    <div className="w-full lg:w-1/3 bg-white p-6 rounded-2xl shadow-lg border border-gray-100 sticky top-24">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                            <h2 className="text-lg font-extrabold text-gray-800 flex items-center gap-2">
                                {isEditing ? <Edit3 className="text-orange-500"/> : <PlusCircle className="text-blue-500"/>} 
                                {isEditing ? "Chỉnh Sửa Sản Phẩm" : "Thêm Sản Phẩm Mới"}
                            </h2>
                            {isEditing && <button onClick={resetForm} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1 rounded-full font-bold transition">Hủy</button>}
                        </div>
                        
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div><label className={labelStyle}>Tên sản phẩm</label><input required className={inputStyle} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Nhập tên sản phẩm..."/></div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelStyle}>Danh mục</label>
                                    <div className="relative">
                                        <select className={`${inputStyle} appearance-none cursor-pointer`} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                                            <option value="">-- Chọn --</option>
                                            {categories.map(c => <option key={c._id} value={c.slug}>{c.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className={labelStyle}>Thương hiệu</label>
                                    <select className={`${inputStyle} appearance-none cursor-pointer`} value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})}>
                                        <option value="">-- Chọn --</option>
                                        {brands.map(b => <option key={b._id} value={b.name}>{b.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div><label className={labelStyle}>Giá bán (VNĐ)</label><input required type="number" className={inputStyle} value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} /></div>
                                <div><label className={labelStyle}>Kho hàng</label><input required type="number" className={inputStyle} value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} /></div>
                            </div>

                            <div><label className={labelStyle}>Mô tả chi tiết</label><textarea required rows={4} className={inputStyle} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Mô tả sản phẩm..."/></div>
                            
                            <div>
                                <label className={labelStyle}>Hình ảnh</label>
                                <input type="file" onChange={e => e.target.files && setFile(e.target.files[0])} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"/>
                            </div>

                            <button type="submit" className={`w-full py-3 text-white font-bold rounded-xl shadow-lg transition-transform transform active:scale-95 flex items-center justify-center gap-2 ${isEditing ? 'bg-gradient-to-r from-orange-500 to-red-500 shadow-orange-200' : 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-200'}`}>
                                {isEditing ? <><Edit3 size={18}/> Cập Nhật</> : <><PlusCircle size={18}/> Thêm Mới</>}
                            </button>
                        </form>
                    </div>

                    {/* Danh sách sản phẩm */}
                    <div className="flex-1 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden w-full">
                        <div className="p-5 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-bold text-gray-700 flex items-center gap-2"><Package className="text-blue-600"/> Danh sách sản phẩm ({products.length})</h3>
                            <div className="text-xs text-gray-500 italic">Hiển thị tất cả</div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white border-b border-gray-100 text-gray-500 uppercase tracking-wider text-xs">
                                    <tr>
                                        <th className="p-4 font-bold">Tên sản phẩm</th>
                                        <th className="p-4 font-bold">Hãng</th>
                                        <th className="p-4 font-bold">Giá</th>
                                        <th className="p-4 font-bold text-center">Hành động</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {products.map((p) => (
                                        <tr key={p._id} className="hover:bg-blue-50/50 transition-colors group">
                                            <td className="p-4 font-medium text-gray-800">
                                                <div className="line-clamp-1" title={p.name}>{p.name}</div>
                                                <div className="text-xs text-gray-400 font-normal mt-0.5">Kho: {p.stock}</div>
                                            </td>
                                            <td className="p-4 text-gray-600">
                                                <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold">{p.brand}</span>
                                            </td>
                                            <td className="p-4 font-bold text-green-600">{new Intl.NumberFormat('vi-VN').format(p.price)}đ</td>
                                            <td className="p-4">
                                                <div className="flex justify-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={()=>handleEdit(p)} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition" title="Sửa"><Edit3 size={16}/></button>
                                                    <button onClick={()=>handleDelete(p._id)} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition" title="Xóa"><Trash2 size={16}/></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- TAB 2: ĐƠN HÀNG --- */}
        {activeTab === 'ORDERS' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 bg-gray-50/50 flex justify-between items-center">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Truck className="text-blue-600"/> Quản Lý Đơn Hàng <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{orders.length}</span>
                        </h2>
                        <button className="text-sm text-blue-600 font-bold hover:underline flex items-center gap-1"><Filter size={14}/> Bộ lọc</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-white border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="p-5 font-bold">Mã đơn</th>
                                    <th className="p-5 font-bold">Khách hàng</th>
                                    <th className="p-5 font-bold">Tổng tiền</th>
                                    <th className="p-5 font-bold">Thanh toán</th>
                                    <th className="p-5 font-bold">Ngày đặt</th>
                                    <th className="p-5 font-bold text-center">Trạng thái</th>
                                    <th className="p-5 font-bold text-center">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {orders.map(order => (
                                    <tr key={order._id} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="p-5 font-mono font-bold text-blue-600 text-xs">#{order._id.slice(-6).toUpperCase()}</td>
                                        <td className="p-5">
                                            <div className="font-bold text-gray-800">{order.customerName || order.username}</div>
                                            <div className="text-xs text-gray-400">{order.phone}</div>
                                        </td>
                                        <td className="p-5 font-bold text-red-600 text-base">{new Intl.NumberFormat('vi-VN').format(order.totalAmount)} đ</td>
                                        <td className="p-5 text-gray-600 font-medium text-xs uppercase">{order.paymentMethod}</td>
                                        <td className="p-5 text-gray-500 text-xs">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td>
                                        <td className="p-5 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${getStatusColor(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button onClick={() => setSelectedOrder(order)} className="p-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition shadow-sm" title="Xem chi tiết">
                                                    <Eye size={16}/>
                                                </button>
                                                <button onClick={() => handleDeleteOrder(order._id)} className="p-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition shadow-sm" title="Xóa đơn hàng">
                                                    <Trash2 size={16}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}
      </main>

      {/* --- MODAL CHI TIẾT ĐƠN HÀNG --- */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden relative animate-in zoom-in-95 duration-200 flex flex-col md:flex-row h-[85vh] md:h-auto max-h-[90vh]">
                
                {/* CỘT TRÁI: ĐIỀU KHIỂN & THÔNG TIN */}
                <div className="w-full md:w-1/3 bg-gray-50 p-6 border-r border-gray-200 overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-extrabold text-gray-800 flex items-center gap-2 text-lg"><Settings className="text-blue-600"/> Xử Lý Đơn</h3>
                        <button onClick={() => setSelectedOrder(null)} className="md:hidden p-2 bg-white rounded-full shadow"><X size={20}/></button>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6">
                        <label className={labelStyle}>Cập nhật trạng thái</label>
                        <select 
                            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-800 cursor-pointer hover:bg-gray-100 transition" 
                            value={selectedOrder.status} 
                            onChange={(e) => handleUpdateStatus(selectedOrder._id, e.target.value)}
                        >
                            <option value="PENDING">🕒 Chờ xử lý</option>
                            <option value="PAID">💰 Đã thanh toán</option>
                            <option value="APPROVED">✅ Đã duyệt</option>
                            <option value="SHIPPING">🚚 Đang giao</option>
                            <option value="DELIVERED">🎁 Giao thành công</option>
                            <option value="CANCELLED">❌ Đã hủy</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-gray-700 mb-3 border-b border-gray-100 pb-2 flex items-center gap-2"><User size={16} className="text-blue-500"/> Người nhận</h4>
                            <div className="space-y-2 text-sm text-gray-600">
                                <p className="flex justify-between"><span>Họ tên:</span> <span className="font-bold text-gray-800">{selectedOrder.customerName || "---"}</span></p>
                                <p className="flex justify-between"><span>SĐT:</span> <span className="font-bold text-gray-800">{selectedOrder.phone || "---"}</span></p>
                                <p className="flex justify-between"><span>Account:</span> <span className="font-mono bg-gray-100 px-1 rounded">{selectedOrder.username}</span></p>
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-gray-700 mb-3 border-b border-gray-100 pb-2 flex items-center gap-2"><MapPin size={16} className="text-red-500"/> Địa chỉ</h4>
                            <p className="text-sm text-gray-700 leading-relaxed font-medium">{selectedOrder.address || "Chưa có địa chỉ"}</p>
                        </div>
                    </div>
                    
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <button onClick={() => handleDeleteOrder(selectedOrder._id)} className="w-full py-3 bg-white text-red-600 border border-red-200 rounded-xl font-bold hover:bg-red-50 transition flex items-center justify-center gap-2 shadow-sm">
                            <Trash2 size={18}/> Xóa Đơn Hàng Này
                        </button>
                    </div>
                </div>

                {/* CỘT PHẢI: CHI TIẾT SẢN PHẨM */}
                <div className="w-full md:w-2/3 flex flex-col h-full bg-white">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                        <div>
                            <h3 className="font-bold text-xl text-gray-800">Chi tiết đơn hàng</h3>
                            <p className="text-sm text-gray-500 font-mono mt-1">ID: #{selectedOrder._id.slice(-6).toUpperCase()}</p>
                        </div>
                        <button onClick={() => setSelectedOrder(null)} className="hidden md:flex w-8 h-8 items-center justify-center rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-500 transition"><X size={20}/></button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30 custom-scrollbar">
                        {selectedOrder.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex gap-5 items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition">
                                <div className="w-16 h-16 border border-gray-200 rounded-lg bg-white flex items-center justify-center overflow-hidden p-1">
                                    {item.image ? <img src={`http://localhost:3000${item.image}`} className="w-full h-full object-contain"/> : <Package size={24} className="text-gray-300"/>}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-gray-800 text-sm line-clamp-2 mb-1">{item.name}</p>
                                    <p className="text-xs text-gray-500 bg-gray-100 w-fit px-2 py-0.5 rounded">Đơn giá: {new Intl.NumberFormat('vi-VN').format(item.price)} đ</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-gray-500 mb-1">x{item.quantity}</p>
                                    <p className="text-sm font-extrabold text-blue-600">{new Intl.NumberFormat('vi-VN').format(item.price * item.quantity)} đ</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-6 bg-white border-t border-dashed border-gray-200">
                        <div className="flex justify-between mb-3 text-sm">
                            <span className="text-gray-500">Hình thức thanh toán:</span>
                            <span className="font-bold text-gray-800 uppercase bg-blue-50 px-2 py-0.5 rounded text-blue-700">{selectedOrder.paymentMethod}</span>
                        </div>
                        <div className="flex justify-between items-end">
                            <span className="font-bold text-gray-700 text-lg">Tổng thanh toán:</span>
                            <span className="font-extrabold text-red-600 text-3xl">{new Intl.NumberFormat('vi-VN').format(selectedOrder.totalAmount)} đ</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}