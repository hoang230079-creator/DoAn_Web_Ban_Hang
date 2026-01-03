"use client";
import Link from "next/link";
import { useState } from "react";
import { ShoppingCart } from "lucide-react"; 

interface Product {
  _id: string;
  name: string;
  price: number;
  image?: string;
  stock?: number;
  sold?: number; 
}

export default function ProductCard({ product }: { product: Product }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = product.image ? `http://localhost:3000${product.image}` : null;

  return (
    <Link href={`/products/${product._id}`} className="group block h-full">
      
      <div className="bg-white border border-gray-300 rounded-xl p-3 h-full flex flex-col relative transition-all duration-300 hover:shadow-xl hover:shadow-blue-100 hover:-translate-y-1 hover:border-blue-500">
        
        {/* ẢNH SẢN PHẨM */}
        <div className="w-full h-48 relative mb-3 flex items-center justify-center overflow-hidden rounded-lg bg-white">
          {!imageError && imageUrl ? (
            <img 
              src={imageUrl} 
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="text-gray-300 flex flex-col items-center">
                <span className="text-4xl">📷</span>
            </div>
          )}
        </div>

        {/* THÔNG TIN */}
        <div className="flex flex-col flex-1">
            <h2 className="text-sm font-semibold text-gray-700 line-clamp-2 min-h-[40px] mb-2 group-hover:text-blue-600 transition-colors" title={product.name}>
                {product.name}
            </h2>
            
            <div className="mt-auto">
                <div className="flex justify-between items-center text-[11px] text-gray-500 mb-2 font-medium">
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">Đã bán: {product.sold || 0}</span>
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">Kho: {product.stock || 0}</span>
                </div>

                <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-2">
                    <span className="text-red-600 font-bold text-lg">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                    </span>
                    
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                        <ShoppingCart size={18}/>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </Link>
  );
}