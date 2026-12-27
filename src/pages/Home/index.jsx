import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/customer/ProductCard';
import { useProductStore } from '@/store/productStore';

const FILTER_TABS = [
  { key: 'all', label: 'Tất cả sản phẩm' },
  { key: 'rau-cu-huu-co', label: 'Rau củ hữu cơ' },
  { key: 'thit-tuoi-song', label: 'Thịt tươi sống' },
  { key: 'hai-san-tuoi', label: 'Hải sản' },
  { key: 'trai-cay-nhap-khau', label: 'Trái cây' },
  { key: 'sua-va-trung', label: 'Sữa & Trứng' },
];

export default function Home() {
  const { products, categories, fetchProducts, fetchCategories } = useProductStore();
  const [activeTab, setActiveTab] = useState('all');
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [voucherTorn, setVoucherTorn] = useState(false);
  const [secsLeft, setSecsLeft] = useState(5382);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  useEffect(() => {
    const id = setInterval(() => setSecsLeft((s) => (s > 0 ? s - 1 : 5382)), 1000);
    return () => clearInterval(id);
  }, []);

  const hh = String(Math.floor(secsLeft / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secsLeft % 3600) / 60)).padStart(2, '0');
  const ss = String(secsLeft % 60).padStart(2, '0');

  const flashSaleProducts = products.filter((p) => p.sale_price && p.sale_price < p.price);
  const filteredProducts =
    activeTab === 'all'
      ? products
      : products.filter((p) => p.category_slug === activeTab);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f2ee] text-[#16151b]">
      <Header />

      {/* Dynamic Island Live Status Bar (#459 inspired) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 w-full flex justify-center">
        <button
          type="button"
          onClick={() => setIslandExpanded((v) => !v)}
          className={`bg-[#16151b] text-white rounded-full shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)] overflow-hidden transition-all duration-500 ${
            islandExpanded ? 'w-full max-w-md px-5 py-3.5 rounded-3xl' : 'px-4 py-2'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.34, 1.35, 0.64, 1)' }}
        >
          <div className="flex items-center justify-between gap-4 text-xs font-semibold">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#34d399] animate-pulse" />
              Giao lạnh 2 giờ tại Đà Nẵng
            </span>
            <span className="text-[#34d399] tabular-nums">
              Flash Sale {hh}:{mm}:{ss}
            </span>
          </div>
          {islandExpanded && (
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-left text-xs text-white/75">
              <span>Miễn phí vận chuyển cho đơn từ 300.000đ. Đổi trả trong 24 giờ nếu chưa tươi.</span>
              <span className="ml-3 shrink-0 px-2.5 py-1 rounded-full bg-white/10 text-white font-semibold">Thu gọn</span>
            </div>
          )}
        </button>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-14">
        {/* Clean Editorial Hero */}
        <section className="ux-in grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 shadow-[0_0_0_1px_rgba(22,21,27,0.08),0_20px_40px_-28px_rgba(22,21,27,0.22)] flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#119c72]/10 text-[#119c72] text-xs font-bold tracking-tight mb-5">
                Nông sản chuẩn VietGAP & Hữu cơ
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#16151b] mb-4">
                Thực phẩm tươi sạch, giao tận bếp trong 2 giờ.
              </h1>
              <p className="text-[15px] text-[#57535f] max-w-lg leading-relaxed mb-7">
                Tuyển chọn trực tiếp mỗi sáng từ nông trại Đà Lạt và nhà cung cấp đạt chuẩn. Bảo quản lạnh chuyên biệt từ kho đến tận cửa.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#catalog"
                  className="ux-press inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#16151b] text-white text-sm font-semibold hover:bg-[#119c72]"
                >
                  Mua sắm ngay
                  <ArrowRight size={15} />
                </a>
                <Link
                  to="/products"
                  className="ux-press inline-flex items-center h-11 px-5 rounded-full bg-[#f5f3ef] text-[#16151b] text-sm font-semibold hover:bg-[#eae7e1]"
                >
                  Xem toàn bộ gian hàng
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-7 mt-8 border-t border-black/[0.07]">
              <div>
                <div className="text-xl font-extrabold text-[#16151b] tabular-nums">100%</div>
                <div className="text-xs text-[#8e8a97]">Truy xuất nguồn gốc</div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#16151b] tabular-nums">2 Giờ</div>
                <div className="text-xs text-[#8e8a97]">Giao lạnh giữ tươi</div>
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#16151b] tabular-nums">300K</div>
                <div className="text-xs text-[#8e8a97]">Miễn phí giao hàng</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative rounded-3xl overflow-hidden min-h-[320px] shadow-[0_20px_40px_-24px_rgba(22,21,27,0.28)]">
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&q=85&fit=crop"
              alt="NMSuperMarket Fresh Produce"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 bg-white/92 backdrop-blur-md rounded-2xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#119c72]">Thu hoạch sáng nay · 05:00</div>
                <div className="text-sm font-bold text-[#16151b]">Rau củ hữu cơ & Hải sản tươi sống</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#16151b] text-white text-xs font-bold shrink-0">
                4°C Fresh
              </span>
            </div>
          </div>
        </section>

        {/* Categories Grid */}
        <section>
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#16151b]">Danh mục sản phẩm</h2>
              <p className="text-sm text-[#8e8a97] mt-0.5">Chọn nhanh theo nhóm hàng thiết yếu mỗi ngày</p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-[#119c72] hover:underline">
              Xem tất cả
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/categories/${cat.slug}`}
                className="ux-card rounded-2xl p-2.5 text-center group block"
              >
                <div className="aspect-square rounded-xl overflow-hidden bg-[#f5f3ef] mb-2.5">
                  <img
                    src={cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80&fit=crop'}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                  />
                </div>
                <div className="text-xs font-bold text-[#16151b] group-hover:text-[#119c72] transition-colors line-clamp-1">
                  {cat.name}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Flash Sale */}
        {flashSaleProducts.length > 0 && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_0_0_1px_rgba(22,21,27,0.08),0_20px_40px_-28px_rgba(22,21,27,0.18)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#d95d24]" />
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#16151b]">
                    Ưu đãi Flash Sale hôm nay
                  </h2>
                </div>
                <p className="text-sm text-[#8e8a97] mt-0.5">Giá tốt trong ngày cho thực phẩm tươi sống & nhập khẩu</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
                <span className="text-[#8e8a97] mr-1">Kết thúc sau</span>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#16151b] text-white">{hh}</span>
                <span>:</span>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#16151b] text-white">{mm}</span>
                <span>:</span>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#d95d24] text-white">{ss}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {flashSaleProducts.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Interactive Tear-Off Voucher Band (#461 inspired) */}
        <section className="bg-[#16151b] text-white rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-lg">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#34d399] text-xs font-bold mb-3">
              Ưu đãi thành viên mới
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Giảm ngay 50.000đ cho đơn đầu tiên từ 250.000đ.
            </h2>
            <p className="text-sm text-white/70">
              Bấm vào cuống vé bên phải để xé và lưu mã khuyến mãi tự động vào tài khoản của bạn.
            </p>
          </div>

          <div className="flex items-stretch select-none">
            <div className="bg-white text-[#16151b] rounded-l-2xl px-6 py-4 min-w-[200px] border-r-2 border-dashed border-black/15">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8e8a97]">Voucher NMSuperMarket</div>
              <div className="text-2xl font-extrabold text-[#16151b] mt-1">GIẢM 50K</div>
              <div className="text-xs text-[#57535f] mt-1">Áp dụng rau củ, thịt, hải sản</div>
            </div>
            <button
              type="button"
              onClick={() => setVoucherTorn((v) => !v)}
              className={`ux-press rounded-r-2xl px-5 py-4 min-w-[116px] flex flex-col items-center justify-center font-extrabold transition-all duration-500 ${
                voucherTorn
                  ? 'bg-[#119c72] text-white translate-x-3 translate-y-2 -rotate-3 shadow-xl'
                  : 'bg-[#e6f5ef] text-[#119c72] hover:-rotate-2'
              }`}
              style={{ transitionTimingFunction: 'cubic-bezier(0.34, 1.45, 0.64, 1)' }}
            >
              {voucherTorn ? (
                <>
                  <Check size={20} strokeWidth={2.8} />
                  <span className="text-xs mt-1">Đã lưu NM50</span>
                </>
              ) : (
                <>
                  <span className="text-base tracking-wide">NM50</span>
                  <span className="text-[11px] font-semibold mt-0.5">Bấm để xé</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Full Catalog with Elastic Category Filter Pills */}
        <section id="catalog">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#16151b]">
                Tất cả sản phẩm nổi bật
              </h2>
              <p className="text-sm text-[#8e8a97] mt-0.5">
                Hiển thị {filteredProducts.length} mặt hàng tươi mới sẵn sàng giao ngay
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap bg-[#eae7e1] p-1 rounded-full w-fit">
              {FILTER_TABS.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`ux-press px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-[#16151b] shadow-sm'
                        : 'text-[#57535f] hover:text-[#16151b]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
