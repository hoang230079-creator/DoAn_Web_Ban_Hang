"use client";

import Link from "next/link";
import { MapPin, Phone, Mail, Facebook } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1a1a1a] text-white pt-10 pb-6 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="flex flex-col md:flex-row gap-8 mb-10">
          {/* CỘT TRÁI: VỊ TRÍ HIỆN TẠI (MAP) */}
          <div className="w-full md:w-1/2">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <MapPin className="text-red-500" /> Vị trí hiện tại
            </h3>
            <div className="w-full h-64 bg-gray-200 rounded-lg overflow-hidden border-2 border-yellow-500">
               {/* Iframe Google Map theo yêu cầu */}
               <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3898.4493694712464!2d109.17766661080884!3d12.285495829498595!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31705d51622b8f61%3A0x2ddd5a52f6471a6d!2zNzkgxJDGsOG7nW5nIE1haSBUaOG7iyBEw7VuZywgVsSpbmggTmfhu41jLCBOaGEgVHJhbmcsIEtow6FuaCBIw7JhLCBWaeG7h3QgTmFt!5e0!3m2!1svi!2s!4v1767348235048!5m2!1svi!2s" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
               ></iframe>
            </div>
          </div>

          {/* CỘT PHẢI: THÔNG TIN LIÊN HỆ */}
          <div className="w-full md:w-1/2">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="text-green-500">☎</span> Thông tin Liên hệ
            </h3>

            <div className="space-y-4 text-sm md:text-base text-gray-300">
              {/* Địa chỉ */}
              <div className="flex items-start gap-3">
                <MapPin className="text-yellow-500 shrink-0" size={20} />
                <p>
                  <span className="font-bold text-white">Địa chỉ:</span> 79 đường Mai Thị Dõng, phường Tây Nha Trang, Khánh Hòa
                </p>
              </div>

              {/* Số điện thoại */}
              <div className="flex items-center gap-3">
                <Phone className="text-yellow-500 shrink-0" size={20} />
                <p>
                  <span className="font-bold text-white">Số điện thoại:</span> +84 365 922 569
                </p>
              </div>

              {/* Email */}
              <div className="flex items-center gap-3">
                <Mail className="text-yellow-500 shrink-0" size={20} />
                <p>
                  <span className="font-bold text-white">Email:</span> minhhoangle360@gmail.com
                </p>
              </div>
            </div>

            {/* KẾT NỐI */}
            <div className="mt-8">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-400">
                🔗 Kết nối
              </h4>
              <div className="flex gap-3">
                {/* Nút Facebook */}
                <a 
                  href="https://www.facebook.com/share/17UNJZQSE4/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded font-bold flex items-center gap-2 transition"
                >
                  <Facebook size={18} /> Facebook
                </a>

                {/* Nút Email */}
                <a 
                  href="mailto:minhhoangle360@gmail.com"
                  className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded font-bold flex items-center gap-2 transition"
                >
                  <Mail size={18} /> Email
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* CHÂN TRANG */}
        <div className="border-t border-gray-700 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            © 2026 - Được thiết kế bởi Lê Minh Hoàng.
          </p>
        </div>
      </div>
    </footer>
  );
}