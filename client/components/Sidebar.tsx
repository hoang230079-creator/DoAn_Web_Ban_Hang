"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  Grid, ChevronRight, Menu, Filter, Tag, Layers, CheckSquare 
} from "lucide-react"; // Import icon Layers để dùng chung

// Định nghĩa kiểu dữ liệu
interface Category { _id: string; name: string; slug: string; }
interface Brand { _id: string; name: string; }
interface PriceOption { _id: string; label: string; min: number; max: number; }

export default function Sidebar() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [priceOptions, setPriceOptions] = useState<PriceOption[]>([]);
  
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const currentCategory = searchParams.get("category");
  const currentBrand = searchParams.get("brand") || "";
  const currentMin = searchParams.get("min");
  const currentMax = searchParams.get("max");

  // 1. TẢI DỮ LIỆU TỪ API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Tải danh mục
        const resCat = await fetch("http://localhost:3000/categories");
        if (resCat.ok) setCategories(await resCat.json());

        // Tải thương hiệu
        const resBrand = await fetch("http://localhost:3000/brands");
        if (resBrand.ok) setBrands(await resBrand.json());

        // Tải khoảng giá (Gọi đúng API /prices như trong Admin)
        const resPrice = await fetch("http://localhost:3000/prices"); 
        if (resPrice.ok) {
            setPriceOptions(await resPrice.json());
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu Sidebar:", error);
      }
    };
    fetchData();
  }, []);

  // Xử lý chọn thương hiệu
  const handleBrandChange = (brandName: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (brandName === currentBrand) params.delete("brand");
    else params.set("brand", brandName);
    router.push(`/?${params.toString()}`);
  };

  // Xử lý chọn khoảng giá
  const handlePriceChange = (min: number, max: number) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (currentMin === min.toString() && currentMax === max.toString()) {
        params.delete("min");
        params.delete("max");
    } else {
        params.set("min", min.toString());
        params.set("max", max.toString());
    }
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="w-full space-y-6">
      
      {/* 1. KHỐI DANH MỤC */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center gap-2">
            <Menu size={20} />
            <h3 className="font-bold text-sm uppercase tracking-wide">Danh Mục</h3>
        </div>
        <ul className="flex flex-col p-2">
          {/* Mục Tất Cả */}
          <li>
            <Link href="/" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition font-medium ${!currentCategory ? "bg-blue-50 text-blue-700 font-bold" : "text-gray-600 hover:bg-gray-50"}`}>
              <Grid size={18} /> <span>Tất cả sản phẩm</span>
            </Link>
          </li>

          {/* Danh sách danh mục động */}
          {categories.map((cat) => (
            <li key={cat._id}>
              <Link href={`/?category=${cat.slug}`} className={`flex items-center justify-between px-4 py-3 rounded-lg transition font-medium ${currentCategory === cat.slug ? "bg-blue-50 text-blue-700 font-bold" : "text-gray-600 hover:bg-gray-50"}`}>
                <div className="flex items-center gap-3">
                    {/* SỬA: Dùng 1 icon Layers duy nhất cho tất cả danh mục */}
                    <Layers size={18} className={currentCategory === cat.slug ? "text-blue-600" : "text-gray-400"} /> 
                    <span>{cat.name}</span>
                </div>
                {currentCategory === cat.slug && <ChevronRight size={16}/>}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* 2. KHỐI THƯƠNG HIỆU */}
      {brands.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm uppercase">
                <Filter size={16} className="text-blue-600"/> Thương Hiệu
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {brands.map((brand) => (
                    <label key={brand._id} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition">
                        <input 
                            type="checkbox" 
                            checked={currentBrand === brand.name}
                            onChange={() => handleBrandChange(brand.name)}
                            className="w-4 h-4 accent-blue-600 rounded"
                        />
                        <span className={`text-sm ${currentBrand === brand.name ? 'font-bold text-blue-600' : 'text-gray-600'}`}>
                            {brand.name}
                        </span>
                    </label>
                ))}
            </div>
        </div>
      )}

      {/* 3. KHỐI MỨC GIÁ */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm uppercase">
            <Tag size={16} className="text-blue-600"/> Mức Giá
        </h3>
        
        {priceOptions.length > 0 ? (
            <div className="space-y-2">
                {priceOptions.map((range) => {
                    const isChecked = currentMin === range.min.toString() && currentMax === range.max.toString();
                    return (
                        <label key={range._id} className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition">
                            <input 
                                type="radio" 
                                name="price_filter" 
                                checked={isChecked}
                                onClick={() => handlePriceChange(range.min, range.max)}
                                readOnly
                                className="w-4 h-4 accent-blue-600 cursor-pointer"
                            />
                            <span className={`text-sm ${isChecked ? 'font-bold text-blue-600' : 'text-gray-600'}`}>
                                {range.label}
                            </span>
                        </label>
                    )
                })}
            </div>
        ) : (
            <div className="text-center text-gray-400 text-xs py-2 italic">
                Chưa có dữ liệu khoảng giá
            </div>
        )}
      </div>

    </div>
  );
}