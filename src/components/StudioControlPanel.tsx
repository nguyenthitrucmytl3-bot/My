import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  X,
  ArrowUpRight,
  Check,
  Copy,
  ShoppingBag,
} from 'lucide-react';
import {
  ATELIER_PILLARS,
  BRAND_CONTACT,
  HERO_CAMPAIGN_IMAGE,
  MIX_MATCH_CENTERPIECES,
  MIX_MATCH_OCCASIONS,
  MIX_MATCH_PROPORTIONS,
  SOULESS_PRODUCTS,
  calculateBoxySize,
  formatVnd,
  type BoxySize,
  type FitPreference,
  type SoulessProduct,
} from '../data/soulessData';
import {
  processWardrobeImageFile,
  type UploadedWardrobeImage,
} from '../utils/imageUpload';
import type { ChatContextPayload } from './AtelierChatPanel';

export type StudioTabId = 'size' | 'catalog' | 'quality' | 'stylist';

interface StudioControlPanelProps {
  activeTab: StudioTabId;
  onChangeTab: (tab: StudioTabId) => void;
  heightCm: number;
  weightKg: number;
  fitPref: FitPreference;
  appliedSize: BoxySize;
  onChangeHeight: (val: number) => void;
  onChangeWeight: (val: number) => void;
  onChangeFitPref: (val: FitPreference) => void;
  onApplySize: (size: BoxySize) => void;
  onSelectProduct: (product: SoulessProduct) => void;
  onQuickAdd: (product: SoulessProduct, size: BoxySize) => void;
  onSubmitToAi: (
    prompt: string,
    options?: {
      image?: UploadedWardrobeImage;
      context?: ChatContextPayload;
    }
  ) => void;
}

const TABS: Array<{ id: StudioTabId; label: string }> = [
  { id: 'size', label: '1. Tính Size' },
  { id: 'catalog', label: '2. Mẫu Áo' },
  { id: 'quality', label: '3. Chất Liệu' },
  { id: 'stylist', label: '4. Phối Đồ' },
];

export function StudioControlPanel({
  activeTab,
  onChangeTab,
  heightCm,
  weightKg,
  fitPref,
  appliedSize,
  onChangeHeight,
  onChangeWeight,
  onChangeFitPref,
  onApplySize,
  onSelectProduct,
  onQuickAdd,
  onSubmitToAi,
}: StudioControlPanelProps) {
  // Tab 4: Mix & Match Studio state
  const [selectedCenterpiece, setSelectedCenterpiece] = useState<string>('SL1');
  const [selectedOccasionId, setSelectedOccasionId] = useState<string>(
    MIX_MATCH_OCCASIONS[1].id
  );
  const [selectedProportionId, setSelectedProportionId] = useState<string>(
    MIX_MATCH_PROPORTIONS[0].id
  );
  const [wardrobeImage, setWardrobeImage] =
    useState<UploadedWardrobeImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessingImg, setIsProcessingImg] = useState(false);

  // Tab 3 voucher copy state
  const [voucherCopied, setVoucherCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizeCalc = calculateBoxySize(heightCm, weightKg, fitPref);
  const heightFormatted = `${Math.floor(heightCm / 100)}m${String(heightCm % 100).padStart(2, '0')}`;

  const flagshipProducts = SOULESS_PRODUCTS.filter((p) => Boolean(p.code));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsProcessingImg(true);
    try {
      const processed = await processWardrobeImageFile(file);
      setWardrobeImage(processed);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể xử lý ảnh này.'
      );
    } finally {
      setIsProcessingImg(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleGenerateOutfits = () => {
    const centerpieceObj = MIX_MATCH_CENTERPIECES.find(
      (c) => c.code === selectedCenterpiece
    );
    const occasionObj =
      MIX_MATCH_OCCASIONS.find((o) => o.id === selectedOccasionId) ??
      MIX_MATCH_OCCASIONS[0];
    const proportionObj =
      MIX_MATCH_PROPORTIONS.find((p) => p.id === selectedProportionId) ??
      MIX_MATCH_PROPORTIONS[0];

    const centerpieceLabel =
      selectedCenterpiece === 'AUTO_VISION'
        ? 'Nhờ SOULESS Stylist AI tự chọn mẫu phù hợp nhất (SL1, SL2, SLD1, SLD2, SLD3) theo ảnh món đồ mình tải lên'
        : `${centerpieceObj?.label} (${centerpieceObj?.colorOptions}) — ${formatVnd(centerpieceObj?.price ?? 420000)}`;

    const promptLines = [
      `Hãy tạo giúp mình **3 công thức phối đồ thực tế** từ Mix & Match Studio:`,
      `- **Mẫu áo tâm điểm:** ${centerpieceLabel}`,
      `- **Hoàn cảnh mặc:** ${occasionObj.fullLabel}`,
      `- **Dáng người & tỉ lệ mong muốn:** ${proportionObj.fullLabel}`,
      `- **Thông số hiện tại:** Cao ${heightFormatted}, nặng ${weightKg}kg (gợi ý Size ${sizeCalc.recommendedSize})`,
    ];

    if (wardrobeImage) {
      promptLines.push(
        `- **Đồ có sẵn trong tủ:** Mình đã đính kèm ảnh món đồ đang có. Hãy nhận diện màu sắc, chất liệu, phom dáng của món đồ trong ảnh và ghép bộ chính xác với mẫu áo SOULESS phù hợp nhất.`
      );
    }

    onSubmitToAi(promptLines.join('\n'), {
      image: wardrobeImage ?? undefined,
      context: {
        height: heightCm,
        weight: weightKg,
        fitPref:
          fitPref === 'boxy' ? 'Vừa chuẩn form Boxy' : 'Rộng trùm hông Oversized',
        recommendedSize: sizeCalc.recommendedSize,
        mixMatch: {
          centerpiece: centerpieceLabel,
          occasion: occasionObj.fullLabel,
          bodyProportion: proportionObj.fullLabel,
        },
      },
    });
  };

  const handleCopyVoucher = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_CONTACT.voucherCode);
      setVoucherCopied(true);
      window.setTimeout(() => setVoucherCopied(false), 1800);
    } catch {
      setVoucherCopied(false);
    }
  };

  return (
    <div className="flex flex-col bg-white border border-[#E2E2DC] lg:h-[680px]">
      {/* 4-Tab Control Header */}
      <div
        role="tablist"
        aria-label="Bảng điều khiển SOULESS Atelier"
        className="grid grid-cols-4 border-b border-[#E2E2DC] bg-[#F8F8F6] shrink-0"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(tab.id)}
              className={`py-3.5 px-2 text-[12px] sm:text-[12.5px] font-semibold transition-colors whitespace-nowrap truncate border-b-2 cursor-pointer ${
                isActive
                  ? 'bg-white text-[#111111] border-[#111111]'
                  : 'text-[#5C5C57] border-transparent hover:text-[#111111]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 4: MIX & MATCH STUDIO — PHỐI ĐỒ THỰC TẾ (STYLIST) */}
      {activeTab === 'stylist' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div>
              <p className="text-[11.5px] font-mono text-[#B91C1C] font-semibold mb-1">
                MIX & MATCH STUDIO · PHỐI ĐỒ TRONG 5 GIÂY
              </p>
              <h2 className="font-display text-[19px] font-bold text-[#111111] leading-snug">
                Phối Đồ Thực Tế Cùng SOULESS
              </h2>
              <p className="text-[13px] text-[#5C5C57] mt-1 leading-relaxed">
                Chọn mẫu áo tâm điểm, bối cảnh mặc hoặc tải ảnh quần/giày/áo khoác có sẵn để AI tạo 3 công thức chuẩn tỉ lệ Boxy 250GSM.
              </p>
            </div>

            {/* 1. Centerpiece Tee */}
            <div className="space-y-2">
              <label className="block text-[12.5px] font-semibold text-[#111111]">
                1. Chọn mẫu áo SOULESS làm tâm điểm
              </label>
              <div className="space-y-1.5">
                {MIX_MATCH_CENTERPIECES.map((item) => {
                  const isSelected = selectedCenterpiece === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setSelectedCenterpiece(item.code)}
                      className={`w-full text-left px-3 py-2.5 border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                          : 'bg-[#F8F8F6] text-[#111111] border-[#E2E2DC] hover:border-[#111111]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold truncate">
                          {item.label}
                        </p>
                        <p
                          className={`text-[11.5px] truncate ${
                            isSelected ? 'text-[#D4D4CE]' : 'text-[#5C5C57]'
                          }`}
                        >
                          {item.colorOptions}
                        </p>
                      </div>
                      <span className="font-mono text-[12.5px] font-semibold tabular-nums whitespace-nowrap shrink-0">
                        {formatVnd(item.price)}
                      </span>
                    </button>
                  );
                })}

                {wardrobeImage && (
                  <button
                    type="button"
                    onClick={() => setSelectedCenterpiece('AUTO_VISION')}
                    className={`w-full text-left px-3 py-2 border transition-colors text-[12.5px] font-medium cursor-pointer ${
                      selectedCenterpiece === 'AUTO_VISION'
                        ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                        : 'bg-white text-[#111111] border-[#E2E2DC] hover:border-[#111111]'
                    }`}
                  >
                    Để AI tự đề xuất mẫu SL1–SLD3 hợp nhất với ảnh tủ đồ
                  </button>
                )}
              </div>
            </div>

            {/* 2. Occasion */}
            <div className="space-y-2">
              <label className="block text-[12.5px] font-semibold text-[#111111]">
                2. Hoàn cảnh & bối cảnh mặc thực tế
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {MIX_MATCH_OCCASIONS.map((occ) => {
                  const isSelected = selectedOccasionId === occ.id;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => setSelectedOccasionId(occ.id)}
                      className={`text-left p-2.5 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#E2E2DC] hover:border-[#111111]'
                      }`}
                    >
                      <p className="text-[12.5px] font-semibold leading-snug">
                        {occ.title}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          isSelected ? 'text-[#D4D4CE]' : 'text-[#5C5C57]'
                        }`}
                      >
                        {occ.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Body Proportion */}
            <div className="space-y-2">
              <label className="block text-[12.5px] font-semibold text-[#111111]">
                3. Dáng người & tỉ lệ mong muốn
              </label>
              <div className="space-y-1.5">
                {MIX_MATCH_PROPORTIONS.map((prop) => {
                  const isSelected = selectedProportionId === prop.id;
                  return (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => setSelectedProportionId(prop.id)}
                      className={`w-full text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#E2E2DC] hover:border-[#111111]'
                      }`}
                    >
                      <p className="text-[12.5px] font-semibold leading-snug">
                        {prop.title}
                      </p>
                      <p
                        className={`text-[11.5px] mt-0.5 ${
                          isSelected ? 'text-[#D4D4CE]' : 'text-[#5C5C57]'
                        }`}
                      >
                        {prop.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Wardrobe Image Upload (Multimodal Vision) */}
            <div className="space-y-2 pt-1">
              <label className="block text-[12.5px] font-semibold text-[#111111]">
                4. Phối với đồ có sẵn trong tủ (Tùy chọn · Vision AI)
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleFileChange(e)}
                className="hidden"
              />

              {wardrobeImage ? (
                <div className="flex items-center gap-3 p-2.5 bg-[#F8F8F6] border border-[#111111]">
                  <img
                    src={wardrobeImage.dataUrl}
                    alt="Ảnh món đồ trong tủ đã tải lên"
                    className="w-14 h-14 object-cover border border-[#E2E2DC] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold text-[#111111] truncate">
                      {wardrobeImage.fileName}
                    </p>
                    <p className="text-[11.5px] text-[#5C5C57]">
                      Sẵn sàng phân tích màu sắc, chất liệu & phom dáng
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setWardrobeImage(null);
                      if (selectedCenterpiece === 'AUTO_VISION') {
                        setSelectedCenterpiece('SL1');
                      }
                    }}
                    aria-label="Xóa ảnh đã tải"
                    className="p-1.5 text-[#5C5C57] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isProcessingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-3 px-3.5 border border-dashed border-[#A3A39E] bg-[#F8F8F6] hover:border-[#111111] hover:bg-[#EFEFEB] text-[13px] font-medium text-[#111111] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isProcessingImg
                      ? 'Đang xử lý ảnh...'
                      : 'Tải ảnh quần / giày / áo khoác bạn đang có'}
                  </span>
                </button>
              )}

              {uploadError && (
                <p className="text-[12px] text-[#B91C1C]" role="alert">
                  {uploadError}
                </p>
              )}
            </div>
          </div>

          {/* Primary Action Footer */}
          <div className="p-4 border-t border-[#E2E2DC] bg-[#F8F8F6] shrink-0">
            <button
              type="button"
              onClick={handleGenerateOutfits}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-[#111111] text-[#F8F8F6] text-[13.5px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              <span>Tạo 3 Công Thức Phối Đồ Thực Tế</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: TÍNH SIZE NHANH */}
      {activeTab === 'size' && (
        <div className="flex-1 flex flex-col justify-between p-5 overflow-y-auto gap-5">
          <div className="space-y-5">
            <div>
              <p className="text-[11.5px] font-mono text-[#5C5C57] mb-1">
                BOXY SIZE FINDER · 45KG – 105KG
              </p>
              <h2 className="font-display text-[19px] font-bold text-[#111111]">
                Tính Size Áo Trong 10 Giây
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[13px] mb-2">
                  <span className="font-semibold text-[#111111]">Chiều cao</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {heightFormatted} ({heightCm} cm)
                  </span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={195}
                  value={heightCm}
                  onChange={(e) => onChangeHeight(Number(e.target.value))}
                  className="souless-range"
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] mb-2">
                  <span className="font-semibold text-[#111111]">Cân nặng</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {weightKg} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={105}
                  value={weightKg}
                  onChange={(e) => onChangeWeight(Number(e.target.value))}
                  className="souless-range"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFEFEB]">
                <button
                  type="button"
                  onClick={() => onChangeFitPref('boxy')}
                  className={`py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    fitPref === 'boxy'
                      ? 'bg-[#111111] text-[#F8F8F6]'
                      : 'text-[#444440] hover:text-[#111111]'
                  }`}
                >
                  Vừa chuẩn Boxy
                </button>
                <button
                  type="button"
                  onClick={() => onChangeFitPref('oversized')}
                  className={`py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    fitPref === 'oversized'
                      ? 'bg-[#111111] text-[#F8F8F6]'
                      : 'text-[#444440] hover:text-[#111111]'
                  }`}
                >
                  Rộng Oversized
                </button>
              </div>
            </div>

            <div className="p-4 bg-[#F8F8F6] border border-[#E2E2DC] space-y-2.5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-[#111111] text-[#F8F8F6] flex flex-col items-center justify-center shrink-0">
                  <span className="text-[9.5px] font-mono text-[#A3A39E]">SIZE</span>
                  <span className="font-display text-[24px] font-extrabold leading-none">
                    {sizeCalc.recommendedSize}
                  </span>
                </div>
                <p className="text-[13.5px] text-[#111111] leading-snug font-medium">
                  {sizeCalc.fitSummary}
                </p>
              </div>
              {sizeCalc.borderlinePrompt && (
                <p className="text-[12.5px] text-[#B91C1C] leading-relaxed">
                  {sizeCalc.borderlinePrompt}
                </p>
              )}
              <p className="text-[12px] text-[#5C5C57]">{sizeCalc.referenceNote}</p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E2E2DC]">
            <button
              type="button"
              onClick={() => {
                onApplySize(sizeCalc.recommendedSize);
                onChangeTab('stylist');
              }}
              className="w-full py-3 px-4 bg-[#111111] text-[#F8F8F6] text-[13.5px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Chốt Size {sizeCalc.recommendedSize} & Sang Tab Phối Đồ
            </button>
            <button
              type="button"
              onClick={() =>
                onSubmitToAi(
                  `Mình cao ${heightFormatted}, nặng ${weightKg}kg, thích ${fitPref === 'boxy' ? 'vừa chuẩn Boxy' : 'rộng Oversized'}. SOULESS kiểm tra lại giúp mình mặc Size ${sizeCalc.recommendedSize} đã đẹp chưa nhé?`
                )
              }
              className="w-full py-2.5 px-4 border border-[#111111] text-[#111111] text-[13px] font-semibold hover:bg-[#F8F8F6] transition-colors cursor-pointer"
            >
              Nhờ Atelier AI kiểm tra lại size này
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: MẪU ÁO CHỦ LỰC */}
      {activeTab === 'catalog' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            <div className="mb-2">
              <p className="text-[11.5px] font-mono text-[#5C5C57] mb-1">
                5 MẪU CHỦ LỰC · ĐỦ SIZE S – 2XL
              </p>
              <h2 className="font-display text-[19px] font-bold text-[#111111]">
                Danh Mục Best Seller & Hot Sale
              </h2>
            </div>

            {flagshipProducts.map((product) => (
              <div
                key={product.id}
                className="p-3 border border-[#E2E2DC] bg-[#F8F8F6] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-mono text-[#5C5C57]">
                      <strong className="text-[#111111]">{product.code}</strong> ·{' '}
                      {product.categoryLabel}
                      {product.rating ? ` · ${product.rating}` : ''}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-left text-[13.5px] font-semibold text-[#111111] hover:text-[#B91C1C] leading-snug mt-0.5 cursor-pointer"
                    >
                      {product.name}
                    </button>
                  </div>
                  <span className="font-mono text-[13.5px] font-bold text-[#111111] tabular-nums shrink-0">
                    {formatVnd(product.price)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onQuickAdd(product, appliedSize)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111111] text-[#F8F8F6] text-[12px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>+ Size {appliedSize}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (product.code) setSelectedCenterpiece(product.code);
                      onChangeTab('stylist');
                    }}
                    className="px-3 py-1.5 border border-[#E2E2DC] bg-white text-[12px] font-medium text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
                  >
                    Phối đồ mẫu này
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-[#E2E2DC] bg-[#F8F8F6] shrink-0">
            <a
              href="#collection"
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 border border-[#111111] text-[#111111] text-[13px] font-semibold hover:bg-[#111111] hover:text-[#F8F8F6] transition-colors"
            >
              <span>Xem đủ 14 mẫu Boxy Drop bên dưới</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* TAB 3: CHẤT LIỆU ATELIER QUALITY */}
      {activeTab === 'quality' && (
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="relative h-44 overflow-hidden border border-[#E2E2DC] bg-[#18181B]">
            <img
              src={HERO_CAMPAIGN_IMAGE}
              alt="Chiến dịch SOULESS® Streetwear Sài Gòn"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5 text-[#F8F8F6]">
              <p className="text-[11px] font-mono text-[#E5E5E0]">
                SOULESS ATELIER · EST. 2026
              </p>
              <p className="font-display text-[15px] font-bold leading-snug">
                Chấm dứt cảnh áo thun vài lần giặt đã nhão cổ, mỏng dính.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {ATELIER_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="p-3 bg-[#F8F8F6] border border-[#E2E2DC]"
              >
                <p className="text-[11px] font-mono text-[#5C5C57]">
                  {pillar.index}. {pillar.spec}
                </p>
                <p className="text-[13.5px] font-bold text-[#111111] mt-0.5">
                  {pillar.title}
                </p>
                <p className="text-[12.5px] text-[#3A3A36] mt-1 leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void handleCopyVoucher()}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#111111] text-[#F8F8F6] text-[12.5px] font-mono font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
          >
            {voucherCopied ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {voucherCopied
                ? 'Đã sao chép mã SOULESS10'
                : 'Sao chép mã khách mới: SOULESS10 (-10%)'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
