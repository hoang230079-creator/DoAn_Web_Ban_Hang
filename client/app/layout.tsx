import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LMH Store - Cửa hàng công nghệ",
  description: "Mua sắm thiết bị công nghệ chính hãng",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // THÊM: suppressHydrationWarning={true} vào thẻ html
    <html lang="vi" suppressHydrationWarning={true}>
      <body className={`${inter.className} animated-bg min-h-screen text-gray-800 flex flex-col`}>
        <CartProvider>
          {children}
        </CartProvider>
        
        <Footer />
      </body>
    </html>
  );
}