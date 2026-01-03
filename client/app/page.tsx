import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import Sidebar from "../components/Sidebar";
import { Sparkles, ShoppingBag } from "lucide-react"; // Import thêm icon trang trí

// 1. Định nghĩa kiểu dữ liệu cho Sản phẩm
interface Product {
  _id: string;
  name: string;
  price: number;
  image?: string;
  stock?: number;
}

// 2. Hàm lấy sản phẩm từ API
async function getProducts(query?: string, category?: string, brand?: string, min?: string, max?: string) {
  let url = 'http://localhost:3000/products';
  const params = new URLSearchParams();
  
  if (query) params.append('q', query);
  if (category) params.append('category', category);
  if (brand) params.append('brand', brand);
  if (min) params.append('min', min);
  if (max) params.append('max', max);

  if (params.toString()) url += `?${params.toString()}`;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    return [];
  }
}

// 3. Hàm lấy danh mục từ API
async function getCategories() {
  try {
    const res = await fetch('http://localhost:3000/categories', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) { return []; }
}

export default async function Home(props: {
  searchParams?: Promise<{ q?: string; category?: string; brand?: string; min?: string; max?: string }>;
}) {
  const searchParams = await props.searchParams;
  
  const query = searchParams?.q || "";
  const categorySlug = searchParams?.category || "";
  const brand = searchParams?.brand || "";
  const min = searchParams?.min || "";
  const max = searchParams?.max || "";
  
  // Gọi API song song
  const [productsData, categoriesData] = await Promise.all([
    getProducts(query, categorySlug, brand, min, max),
    getCategories()
  ]);

  // Ép kiểu dữ liệu rõ ràng
  const products = productsData as Product[]; 
  const categories = categoriesData as any[]; 

  // Tìm tên danh mục hiện tại để hiển thị
  const currentCategoryName = categories.find((cat: any) => cat.slug === categorySlug)?.name || categorySlug;

  return (
    <main className="min-h-screen pb-10">
      <Header />

      {/* --- BANNER TRANG TRÍ (MỚI THÊM) --- */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white py-12 mb-8 shadow-lg relative overflow-hidden">
         {/* Họa tiết nền mờ */}
         <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-10 right-10 w-60 h-60 bg-pink-500 rounded-full blur-3xl"></div>
         </div>
         
         <div className="max-w-7xl mx-auto px-4 relative z-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between">
            <div>
                <h1 className="text-3xl md:text-5xl font-extrabold mb-2 tracking-tight flex items-center gap-3 justify-center md:justify-start">
                   <Sparkles className="text-yellow-300 animate-pulse"/> Welcome to my shop
                </h1>
                <p className="text-blue-100 text-lg">Nâng cấp trải nghiệm mua sắm của bạn với giá tốt nhất hôm nay</p>
            </div>
            <div className="hidden md:block">
                <ShoppingBag size={80} className="text-white/20 rotate-12"/>
            </div>
         </div>
      </div>
      {/* ----------------------------------- */}

      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-8 flex-col md:flex-row">
            {/* Sidebar */}
            <div className="md:w-64 shrink-0">
                <Sidebar />
            </div>

            {/* Danh sách sản phẩm */}
            <div className="flex-1">
                {/* Form tìm kiếm */}
                <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                      <form action="/" method="GET" className="flex w-full">
                        <input type="hidden" name="category" value={categorySlug} />
                        <input type="hidden" name="brand" value={brand} />
                        <input
                          type="text" name="q" defaultValue={query}
                          placeholder="Tìm kiếm sản phẩm..."
                          className="flex-1 p-3 border border-gray-200 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black transition"
                        />
                        <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-r-lg hover:bg-blue-700 font-bold transition shadow-md">
                          Tìm kiếm
                        </button>
                      </form>
                </div>
                
                {/* Breadcrumb / Tiêu đề */}
                <div className="flex justify-between items-end mb-6 border-b pb-2">
                    <h2 className="text-2xl font-bold text-gray-800 uppercase flex items-center gap-2">
                        {categorySlug ? (
                            <><span className="text-blue-600">#</span> {currentCategoryName}</>
                        ) : (
                            <><span className="text-blue-600">⚡</span> Tất cả sản phẩm</>
                        )}
                    </h2>
                    <span className="text-sm text-gray-500 font-medium bg-gray-100 px-3 py-1 rounded-full">
                        {products.length} sản phẩm
                    </span>
                </div>

                {/* Grid Sản Phẩm (Thêm animation animate-fade-in-up) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                  {products.length > 0 ? (
                    products.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))
                  ) : (
                    <div className="col-span-full bg-white p-12 text-center rounded-xl shadow-sm border border-dashed border-gray-300">
                        <div className="text-6xl mb-4">🔍</div>
                        <p className="text-gray-500 text-lg font-medium">Không tìm thấy sản phẩm phù hợp.</p>
                        <p className="text-sm text-gray-400 mt-2">Vui lòng thử từ khóa khác hoặc bỏ bớt bộ lọc.</p>
                    </div>
                  )}
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}