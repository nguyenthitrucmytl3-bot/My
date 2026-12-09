import { Ruler, ArrowUpRight, Check } from 'lucide-react';
import {
  BOXY_SIZE_TABLE,
  calculateBoxySize,
  type BoxySize,
  type FitPreference,
} from '../data/soulessData';

interface SizeFinderSectionProps {
  heightCm: number;
  weightKg: number;
  fitPref: FitPreference;
  onChangeHeight: (val: number) => void;
  onChangeWeight: (val: number) => void;
  onChangeFitPref: (val: FitPreference) => void;
  onAskAiWithSize: (prompt: string) => void;
  appliedSize: BoxySize;
  onApplySizeToCatalog: (size: BoxySize) => void;
}

export function SizeFinderSection({
  heightCm,
  weightKg,
  fitPref,
  onChangeHeight,
  onChangeWeight,
  onChangeFitPref,
  onAskAiWithSize,
  appliedSize,
  onApplySizeToCatalog,
}: SizeFinderSectionProps) {
  const result = calculateBoxySize(heightCm, weightKg, fitPref);
  const heightFormatted = `${Math.floor(heightCm / 100)}m${String(heightCm % 100).padStart(2, '0')}`;

  const handleAskStylist = () => {
    const fitLabel =
      fitPref === 'boxy' ? 'mặc vừa chuẩn form Boxy' : 'mặc rộng trùm hông kiểu Oversized';
    onAskAiWithSize(
      `Mình cao ${heightFormatted}, nặng ${weightKg}kg, thích ${fitLabel}. Công cụ tính size đang gợi ý size ${result.recommendedSize}. SOULESS tư vấn giúp mình cách chọn mẫu Boxy Tay Ngắn hoặc Tay Dài phù hợp nhé!`
    );
  };

  return (
    <section
      id="size-finder"
      className="py-16 lg:py-20 border-b border-[#E2E2DC] bg-[#EFEFEB]/60"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-mono text-[#5C5C57] mb-2">
              Tính Size Áo Boxy · 45kg – 105kg · Unisex S – 2XL
            </p>
            <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#111111] leading-[1.15] [text-wrap:balance]">
              Chốt đúng size Boxy trong 10 giây
            </h2>
          </div>
          <p className="text-[14.5px] text-[#5C5C57] max-w-md leading-relaxed">
            Form Boxy SOULESS đã rộng ngang và hạ vai sẵn theo vóc dáng Việt Nam. Kéo thanh thông số để nhận gợi ý chuẩn xác nhất.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Interactive Sliders & Fit Preference */}
          <div className="lg:col-span-5 bg-white border border-[#E2E2DC] p-6 sm:p-7 flex flex-col justify-between gap-7">
            <div className="space-y-6">
              {/* Height Control */}
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label
                    htmlFor="height-range"
                    className="text-[14px] font-semibold text-[#111111]"
                  >
                    Chiều cao
                  </label>
                  <span className="font-mono text-[18px] font-semibold text-[#111111] tabular-nums">
                    {heightFormatted}{' '}
                    <span className="text-[12.5px] font-normal text-[#5C5C57]">
                      ({heightCm} cm)
                    </span>
                  </span>
                </div>
                <input
                  id="height-range"
                  type="range"
                  min={150}
                  max={195}
                  step={1}
                  value={heightCm}
                  onChange={(e) => onChangeHeight(Number(e.target.value))}
                  className="souless-range"
                />
                <div className="flex justify-between text-[11.5px] font-mono text-[#5C5C57] mt-1.5 tabular-nums">
                  <span>1m50</span>
                  <span>1m70</span>
                  <span>1m95</span>
                </div>
              </div>

              {/* Weight Control */}
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label
                    htmlFor="weight-range"
                    className="text-[14px] font-semibold text-[#111111]"
                  >
                    Cân nặng
                  </label>
                  <span className="font-mono text-[18px] font-semibold text-[#111111] tabular-nums">
                    {weightKg} kg
                  </span>
                </div>
                <input
                  id="weight-range"
                  type="range"
                  min={45}
                  max={105}
                  step={1}
                  value={weightKg}
                  onChange={(e) => onChangeWeight(Number(e.target.value))}
                  className="souless-range"
                />
                <div className="flex justify-between text-[11.5px] font-mono text-[#5C5C57] mt-1.5 tabular-nums">
                  <span>45 kg</span>
                  <span>75 kg</span>
                  <span>105 kg</span>
                </div>
              </div>

              {/* Fit Preference Segmented Control */}
              <div>
                <span className="block text-[14px] font-semibold text-[#111111] mb-2.5">
                  Sở thích phom mặc
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFEFEB]">
                  <button
                    type="button"
                    onClick={() => onChangeFitPref('boxy')}
                    className={`py-2.5 px-3 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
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
                    className={`py-2.5 px-3 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      fitPref === 'oversized'
                        ? 'bg-[#111111] text-[#F8F8F6]'
                        : 'text-[#444440] hover:text-[#111111]'
                    }`}
                  >
                    Rộng Oversized
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Presets matching SOULESS real references */}
            <div className="pt-5 border-t border-[#E2E2DC]">
              <p className="text-[12px] text-[#5C5C57] mb-2.5">
                Thử nhanh vóc dáng tham chiếu:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: '1m65 · 52kg', h: 165, w: 52 },
                  { label: '1m70 · 65kg (Biên)', h: 170, w: 65 },
                  { label: '1m75 · 70kg', h: 175, w: 70 },
                  { label: '1m80 · 80kg', h: 180, w: 80 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onChangeHeight(preset.h);
                      onChangeWeight(preset.w);
                    }}
                    className="px-2.5 py-1.5 text-[12px] font-mono tabular-nums border border-[#E2E2DC] bg-[#F8F8F6] hover:border-[#111111] text-[#222220] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Size Output + Full Boxy Reference Table */}
          <div className="lg:col-span-7 bg-white border border-[#E2E2DC] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E2DC]">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 bg-[#111111] text-[#F8F8F6] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10.5px] font-mono text-[#A3A39E]">SIZE</span>
                    <span className="font-display text-[34px] font-extrabold leading-none tracking-tight">
                      {result.recommendedSize}
                    </span>
                  </div>
                  <div>
                    <p className="text-[12.5px] font-mono text-[#5C5C57] mb-1">
                      Gợi ý tối ưu · {heightFormatted} / {weightKg}kg
                    </p>
                    <p className="text-[15px] font-medium text-[#111111] leading-snug">
                      {result.fitSummary}
                    </p>
                  </div>
                </div>
              </div>

              {result.borderlinePrompt && (
                <div className="mt-4 p-3.5 bg-[#F8F8F6] border border-[#E2E2DC] text-[13.5px] text-[#222220] leading-relaxed">
                  <span className="font-semibold text-[#B91C1C]">Lưu ý mốc giao size: </span>
                  {result.borderlinePrompt}
                </div>
              )}

              <p className="mt-4 text-[13px] text-[#5C5C57] flex items-center gap-2">
                <Ruler className="w-4 h-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>{result.referenceNote}</span>
              </p>

              {/* Size Table */}
              <div className="mt-5 overflow-x-auto border border-[#E2E2DC]">
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead>
                    <tr className="bg-[#F8F8F6] border-b border-[#E2E2DC] text-[#5C5C57] text-[12px] font-mono">
                      <th className="py-2.5 px-3.5 font-medium">Size</th>
                      <th className="py-2.5 px-3.5 font-medium">Cân nặng</th>
                      <th className="py-2.5 px-3.5 font-medium">Chiều cao</th>
                      <th className="py-2.5 px-3.5 font-medium hidden sm:table-cell">Tham chiếu thực tế</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E2DC]">
                    {BOXY_SIZE_TABLE.map((row) => {
                      const isActive = row.size === result.recommendedSize;
                      return (
                        <tr
                          key={row.size}
                          className={
                            isActive
                              ? 'bg-[#111111] text-[#F8F8F6]'
                              : 'bg-white text-[#222220]'
                          }
                        >
                          <td className="py-2.5 px-3.5 font-mono font-semibold whitespace-nowrap">
                            {row.size}
                            {isActive ? ' · Gợi ý' : ''}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono tabular-nums whitespace-nowrap">
                            {row.weightRange}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono tabular-nums whitespace-nowrap">
                            {row.heightRange}
                          </td>
                          <td
                            className={`py-2.5 px-3.5 text-[12.5px] hidden sm:table-cell ${
                              isActive ? 'text-[#E5E5E0]' : 'text-[#5C5C57]'
                            }`}
                          >
                            {row.reference ?? 'Form Boxy Unisex rộng vai, đứng phom'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => onApplySizeToCatalog(result.recommendedSize)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-semibold bg-[#111111] text-[#F8F8F6] hover:bg-[#B91C1C] transition-colors whitespace-nowrap cursor-pointer"
              >
                {appliedSize === result.recommendedSize && (
                  <Check className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {appliedSize === result.recommendedSize
                    ? `Đang chọn sẵn Size ${result.recommendedSize}`
                    : `Chọn sẵn Size ${result.recommendedSize} khi xem áo`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleAskStylist}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13.5px] font-semibold border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-[#F8F8F6] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Hỏi Atelier AI phối đồ với Size {result.recommendedSize}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
