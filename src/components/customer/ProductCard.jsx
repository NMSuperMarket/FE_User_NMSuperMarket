import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';

const PRODUCT_PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80&fit=crop';

export default function ProductCard({ product }) {
  const hasSale = product.sale_price && product.sale_price < product.price;
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCartStore();
  const [pop, setPop] = useState(false);

  const existing = cartItems.find((i) => (i.product_id || i.product?.id) === product.id);
  const qty = existing ? existing.quantity : 0;

  const triggerPop = () => {
    setPop(true);
    setTimeout(() => setPop(false), 260);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product.id, 1, product);
    triggerPop();
  };

  const handleDelta = async (e, delta) => {
    e.preventDefault();
    e.stopPropagation();
    if (!existing) return;
    const next = qty + delta;
    if (next <= 0) {
      await removeFromCart(existing.id);
    } else {
      await updateQuantity(existing.id, next);
      triggerPop();
    }
  };

  const discountPct = hasSale ? Math.round((1 - product.sale_price / product.price) * 100) : 0;

  return (
    <article className="ux-card rounded-2xl overflow-hidden flex flex-col h-full group">
      <Link to={`/products/${product.id}`} className="block relative aspect-[4/3] overflow-hidden bg-[#f5f3ef]">
        {hasSale && (
          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-[#16151b]/85 backdrop-blur-sm text-white text-[11px] font-bold tracking-tight">
            -{discountPct}%
          </span>
        )}
        <img
          src={product.thumbnail || PRODUCT_PLACEHOLDER}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div className="p-3.5 flex flex-col flex-1">
        {product.origin && (
          <span className="text-[11px] font-semibold text-[#119c72] tracking-tight mb-0.5">
            {product.origin}
          </span>
        )}

        <Link to={`/products/${product.id}`}>
          <h3 className="text-[#16151b] font-semibold text-[14px] leading-snug line-clamp-2 group-hover:text-[#119c72] transition-colors min-h-[38px]">
            {product.name}
          </h3>
        </Link>

        <div className="text-xs text-[#8e8a97] mt-0.5 mb-3">{product.unit || 'Gói'}</div>

        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="leading-tight">
            {hasSale && (
              <div className="text-[11px] text-[#8e8a97] line-through tabular-nums">
                {product.price.toLocaleString('vi-VN')}đ
              </div>
            )}
            <div className="text-[16px] font-extrabold text-[#16151b] tabular-nums">
              {(hasSale ? product.sale_price : product.price).toLocaleString('vi-VN')}đ
            </div>
          </div>

          {/* Morphing Add-to-Cart -> Spring Stepper Pill */}
          <div
            className={`relative h-9 rounded-full overflow-hidden flex items-center justify-center transition-all duration-400 ${
              qty > 0
                ? 'w-[96px] bg-[#119c72] text-white'
                : 'w-[80px] bg-[#16151b] text-white hover:bg-[#119c72]'
            }`}
            style={{ transitionTimingFunction: 'cubic-bezier(0.34, 1.45, 0.64, 1)' }}
          >
            {qty === 0 ? (
              <button
                type="button"
                onClick={handleAdd}
                className="ux-press w-full h-full text-xs font-bold flex items-center justify-center gap-1"
              >
                <Plus size={14} strokeWidth={2.5} />
                Thêm
              </button>
            ) : (
              <div className="w-full h-full flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={(e) => handleDelta(e, -1)}
                  className="ux-press w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 grid place-items-center"
                  aria-label="Giảm số lượng"
                >
                  <Minus size={13} strokeWidth={2.5} />
                </button>
                <span className={`text-xs font-extrabold tabular-nums transition-transform duration-200 ${pop ? 'scale-125' : ''}`}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleDelta(e, 1)}
                  className="ux-press w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 grid place-items-center"
                  aria-label="Tăng số lượng"
                >
                  <Plus size={13} strokeWidth={2.5} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
