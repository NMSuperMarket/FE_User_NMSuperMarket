import React, { useEffect, useState } from 'react';
import { ShoppingBag, Search, User, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useProductStore } from '@/store/productStore';
import client from '@/api/client';

export default function Header() {
  const { user, token, logout } = useAuthStore();
  const { totalItems, fetchCart } = useCartStore();
  const { products } = useProductStore();
  const navigate = useNavigate();

  const [cmdOpen, setCmdOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [kbdHit, setKbdHit] = useState(false);
  const [cartBump, setCartBump] = useState(false);

  useEffect(() => {
    if (token) fetchCart();
  }, [token, fetchCart]);

  useEffect(() => {
    if (totalItems > 0) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 500);
      return () => clearTimeout(t);
    }
  }, [totalItems]);

  // Mechanical Ctrl+K / Cmd+K shortcut (#471)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setKbdHit(true);
        setTimeout(() => setKbdHit(false), 260);
        setCmdOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    try {
      await client.post('/logout');
    } catch {
      // ignore
    }
    logout();
    navigate('/login');
  };

  const results = query.trim()
    ? products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : products.slice(0, 5);

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#f4f2ee]/88 backdrop-blur-xl border-b border-black/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Minimalist Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-lg bg-[#16151b] text-white font-extrabold text-sm grid place-items-center transition-transform duration-300 group-hover:scale-105">
              NM
            </span>
            <span className="text-[17px] font-extrabold tracking-tight text-[#16151b]">
              NMSuperMarket
            </span>
          </Link>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium text-[#57535f]">
            <Link to="/products" className="px-3.5 py-2 rounded-full hover:bg-black/[0.04] hover:text-[#16151b] transition-colors">
              Sản phẩm
            </Link>
            <Link to="/about" className="px-3.5 py-2 rounded-full hover:bg-black/[0.04] hover:text-[#16151b] transition-colors">
              Giới thiệu
            </Link>
            <Link to="/careers" className="px-3.5 py-2 rounded-full hover:bg-black/[0.04] hover:text-[#16151b] transition-colors">
              Tuyển dụng
            </Link>
            <Link to="/terms" className="px-3.5 py-2 rounded-full hover:bg-black/[0.04] hover:text-[#16151b] transition-colors">
              Chính sách
            </Link>
          </nav>

          {/* Right: Mechanical Ctrl+K Search + Account + Cart */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className={`ux-press hidden sm:flex items-center gap-2.5 h-10 px-3.5 rounded-xl bg-white text-[#57535f] hover:text-[#16151b] text-sm shadow-[0_0_0_1px_rgba(22,21,27,0.1),0_6px_16px_-10px_rgba(22,21,27,0.2)] ${kbdHit ? 'ux-kbd-hit' : ''}`}
            >
              <Search size={15} className="opacity-70" />
              <span className="pr-3 text-[13px] font-medium">Tìm sản phẩm...</span>
              <span className="flex items-center gap-1">
                <kbd className="ux-kbd !min-w-[32px]"><span>Ctrl</span></kbd>
                <kbd className="ux-kbd"><span>K</span></kbd>
              </span>
            </button>

            {token && user ? (
              <div className="group relative">
                <div className="flex items-center gap-2 cursor-pointer py-1.5 px-2.5 rounded-full hover:bg-black/[0.04] transition-colors">
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=119c72&color=fff`}
                    alt="Avatar"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span className="hidden sm:inline text-sm font-semibold text-[#16151b]">{user.name}</span>
                </div>
                <div className="absolute right-0 mt-1.5 w-48 bg-white text-[#16151b] rounded-2xl shadow-xl py-1.5 hidden group-hover:block z-50 border border-black/[0.08]">
                  <Link to="/profile" className="block px-4 py-2 hover:bg-[#f5f3ef] text-sm font-medium">Thông tin tài khoản</Link>
                  <Link to="/orders" className="block px-4 py-2 hover:bg-[#f5f3ef] text-sm font-medium">Đơn hàng của tôi</Link>
                  <div className="border-t border-black/[0.06] my-1" />
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 font-semibold text-sm">
                    Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="ux-press flex items-center gap-1.5 h-10 px-3.5 rounded-xl text-sm font-semibold text-[#16151b] hover:bg-black/[0.05]"
              >
                <User size={16} />
                <span className="hidden sm:inline">Đăng nhập</span>
              </Link>
            )}

            <Link
              to="/checkout"
              className={`ux-press flex items-center gap-2 h-10 px-4 rounded-xl bg-[#16151b] text-white text-sm font-semibold shadow-sm hover:opacity-92 ${cartBump ? 'ux-bump' : ''}`}
            >
              <ShoppingBag size={16} />
              <span className="hidden sm:inline">Giỏ hàng</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#119c72] text-white text-xs font-bold grid place-items-center tabular-nums">
                {totalItems}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Command Search Modal */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/35 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="ux-in w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-black/[0.08] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 h-14 border-b border-black/[0.07]">
              <Search size={17} className="text-[#8e8a97]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm rau củ Đà Lạt, cá hồi, thịt tươi, trái cây..."
                className="flex-1 text-sm outline-none bg-transparent text-[#16151b]"
              />
              <button onClick={() => setCmdOpen(false)} className="p-1.5 rounded-lg hover:bg-black/[0.05] text-[#8e8a97]">
                <X size={16} />
              </button>
            </div>
            <div className="p-2 max-h-80 overflow-y-auto">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8e8a97]">
                {query ? 'Kết quả phù hợp' : 'Gợi ý nổi bật'}
              </div>
              {results.length === 0 ? (
                <div className="px-3 py-8 text-center text-sm text-[#8e8a97]">Không tìm thấy sản phẩm phù hợp</div>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      navigate(`/products/${item.id}`);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#f5f3ef] text-left transition-colors"
                  >
                    <img src={item.thumbnail} alt={item.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#16151b] truncate">{item.name}</div>
                      <div className="text-xs text-[#8e8a97]">{item.unit}</div>
                    </div>
                    <div className="text-sm font-bold text-[#119c72] tabular-nums">
                      {(item.sale_price || item.price).toLocaleString('vi-VN')}đ
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
