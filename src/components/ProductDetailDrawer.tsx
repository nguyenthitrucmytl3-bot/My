import { useEffect, useState } from 'react';
import { X, ShoppingBag, ArrowUpRight, Check } from 'lucide-react';
import { GarmentVisual } from './GarmentVisual';
import {
  BOXY_SIZES,
  BRAND_CONTACT,
  formatVnd,
  type BoxySize,
  type SoulessProduct,
} from '../data/soulessData';

interface ProductDetailDrawerProps {
  product: SoulessProduct | null;
  recommendedSize: BoxySize;
  onClose: () => void;
  onAddToCart: (product: SoulessProduct, size: BoxySize) => void;
  onAskAiAboutProduct: (product: SoulessProduct, size: BoxySize) => void;
}

export function ProductDetailDrawer({
  product,
  recommendedSize,
  onClose,
  onAddToCart,
  onAskAiAboutProduct,
}: ProductDetailDrawerProps) {
  const [selectedSize, setSelectedSize] = useState<BoxySize>(recommendedSize);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedSize(recommendedSize);
    setJustAdded(false);
  }, [product?.id, recommendedSize]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111111]/45"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] bg-white h-full overflow-y-auto flex flex-col border-l border-[#E2E2DC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E2E2DC] sticky top-0 bg-white z-10">
          <div className="text-[12.5px] font-mono text-[#5C5C57] truncate">
            {product.code ? `${product.code} · ` : ''}
            {product.categoryLabel}
            {product.highlight ? ` · ${product.highlight}` : ''}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết sản phẩm"
            className="p-2 text-[#5C5C57] hover:text-[#111111] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Product Image & Contiguous Purchase Module */}
        <div className="p-6 space-y-6 flex-1">
          <GarmentVisual product={product} />

          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#5C5C57] mb-1.5">
              <span>{product.colorway}</span>
              {product.rating && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#111111]">{product.rating}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>Form Boxy Unisex</span>
            </div>

            <h3 className="font-display text-[22px] font-bold tracking-tight text-[#111111] leading-snug">
              {product.name}
            </h3>

            <div className="flex items-baseline gap-3 mt-3 font-mono tabular-nums">
              <span className="text-[22px] font-bold text-[#111111]">
                {formatVnd(product.price)}
              </span>
              <span className="text-[14px] text-[#7A7A73] line-through">
                {formatVnd(product.originalPrice)}
              </span>
              <span className="text-[13px] font-semibold text-[#B91C1C]">
                {product.discountLabel}
              </span>
            </div>
          </div>

          <p className="text-[14.5px] text-[#3A3A36] leading-relaxed">
            {product.description}
          </p>

          {/* Size Selector */}
          <div className="pt-4 border-t border-[#E2E2DC]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13.5px] font-semibold text-[#111111]">
                Chọn size Boxy
              </span>
              <span className="text-[12.5px] text-[#5C5C57] font-mono">
                Size gợi ý của bạn: <strong className="text-[#111111]">{recommendedSize}</strong>
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {BOXY_SIZES.map((size) => {
                const isSelected = selectedSize === size;
                const isRec = recommendedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 text-[14px] font-mono font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                        : 'bg-white text-[#111111] border-[#E2E2DC] hover:border-[#111111]'
                    }`}
                  >
                    {size}
                    {isRec && !isSelected ? '*' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Technical Spec List */}
          <div className="pt-4 border-t border-[#E2E2DC] space-y-2 text-[13.5px]">
            <div className="flex justify-between gap-4">
              <span className="text-[#5C5C57]">Chất liệu</span>
              <span className="text-[#111111] font-medium text-right">100% Cotton 250GSM (2 chiều chải kỹ)</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5C5C57]">Bo cổ</span>
              <span className="text-[#111111] font-medium text-right">Spandex kép 2.8cm · May móc xích đôi</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5C5C57]">Công nghệ in</span>
              <span className="text-[#111111] font-medium text-right">{product.printTech}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5C5C57]">Vận chuyển & COD</span>
              <span className="text-[#111111] font-medium text-right">Đồng kiểm COD · Freeship từ 500.000₫</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#5C5C57]">Ưu đãi khách mới</span>
              <span className="font-mono text-[#B91C1C] font-semibold text-right">
                Mã {BRAND_CONTACT.voucherCode} (-10%)
              </span>
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-5 border-t border-[#E2E2DC] bg-[#F8F8F6] sticky bottom-0 space-y-2.5">
          <button
            type="button"
            onClick={handleAdd}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-5 bg-[#111111] text-[#F8F8F6] text-[14px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Đã thêm Size {selectedSize} vào giỏ hàng</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>
                  Thêm vào giỏ · Size {selectedSize} — {formatVnd(product.price)}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onAskAiAboutProduct(product, selectedSize)}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-white border border-[#E2E2DC] hover:border-[#111111] text-[13.5px] font-medium text-[#111111] transition-colors cursor-pointer"
          >
            <span>Hỏi SOULESS Atelier AI về mẫu này</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
