export type SleeveCategory = 'short' | 'long';
export type BoxySize = 'S' | 'M' | 'L' | 'XL' | '2XL';
export type FitPreference = 'boxy' | 'oversized';

export interface SoulessProduct {
  id: string;
  code?: string;
  name: string;
  category: SleeveCategory;
  categoryLabel: string;
  price: number;
  originalPrice: number;
  discountLabel: string;
  rating?: string;
  highlight?: string;
  colorway: string;
  swatchHex: string;
  inkHex: string;
  graphicType: 'star' | 'wordmark' | 'vintage' | 'flag' | 'window' | 'minimal';
  image?: string;
  description: string;
  printTech: string;
}

export const HERO_CAMPAIGN_IMAGE =
  '/src/assets/images/hero_souless_atelier_1796803232130.jpg';

export const BOXY_SIZES: BoxySize[] = ['S', 'M', 'L', 'XL', '2XL'];

export const BRAND_CONTACT = {
  website: 'https://souless.vn/',
  zaloDisplay: '0933 303 146',
  zaloLink: 'https://zalo.me/0933303146',
  email: 'souless2027@gmail.com',
  hours: '08:30 – 22:00 hằng ngày (Thứ 2 – Chủ Nhật)',
  responseTime: 'Phản hồi trong 5 phút',
  voucherCode: 'SOULESS10',
  freeshipThreshold: 500000,
  flatShippingFee: 30000,
} as const;

export const SOULESS_PRODUCTS: SoulessProduct[] = [
  // DÒNG BOXY TAY NGẮN — 420.000₫ (Giá gốc 490.000₫, giảm ~14%)
  {
    id: 'sl1-star-short',
    code: 'SL1',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS In Ngôi Sao',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    rating: '4.9★',
    highlight: 'Best Seller',
    colorway: 'Đen Obsidian',
    swatchHex: '#171717',
    inkHex: '#F5F5F4',
    graphicType: 'star',
    image: '/src/assets/images/tee_sl1_star_black_1796803231895.jpg',
    description:
      'Mẫu Best Seller chủ lực với form Boxy hạ vai chuẩn 250GSM, bo cổ Spandex 2.8cm đứng form và hình in ngôi sao Plastisol sắc nét.',
    printTech: 'In lụa Plastisol dập nổi chịu lực co giãn',
  },
  {
    id: 'sl2-wordmark-short',
    code: 'SL2',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS Streetwear Wordmark',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    rating: '4.9★',
    highlight: 'Hot Sale',
    colorway: 'Trắng Chalk',
    swatchHex: '#F2F1EC',
    inkHex: '#141414',
    graphicType: 'wordmark',
    image: '/src/assets/images/tee_sl2_wordmark_chalk_1796803233232.jpg',
    description:
      'Bản phối Streetwear Wordmark tối giản, dễ phối cargo hay denim ống rộng. Vải 100% Cotton 250GSM dày dặn, không lộ nội y.',
    printTech: 'In lụa Plastisol mật độ cao bám sâu thớ vải',
  },
  {
    id: 'short-vintage-black',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS Đen Vintage',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    colorway: 'Đen Vintage Wash',
    swatchHex: '#2B2B2D',
    inkHex: '#60A5FA',
    graphicType: 'vintage',
    image: '/src/assets/images/tee_sl3_vintage_charcoal_1796803233296.jpg',
    description:
      'Tông Đen Vintage trầm lì đậm chất Sài Gòn streetwear, chất cotton 2 chiều chải kỹ mềm mịn, không xù lông sau nhiều lần giặt.',
    printTech: 'Kỹ thuật in DTG Nhật Bản kết hợp mực Plastisol',
  },
  {
    id: 'short-white-blue-graphic',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS Trắng Graphic Xanh',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    colorway: 'Trắng · Graphic Xanh',
    swatchHex: '#F7F7F5',
    inkHex: '#1D4ED8',
    graphicType: 'wordmark',
    description:
      'Phối màu Trắng 250GSM điểm nhấn Graphic Xanh nổi bật nhưng sạch mắt, giữ phom vuông boxy gọn gàng từ 45kg đến 105kg.',
    printTech: 'In kỹ thuật số DTG Nhật Bản sắc nét không bong tróc',
  },
  {
    id: 'short-star-logo-streetwear',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS Star Logo Đen Streetwear',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    colorway: 'Đen Streetwear',
    swatchHex: '#141414',
    inkHex: '#E5E5E5',
    graphicType: 'star',
    description:
      'Biến thể Star Logo Đen Streetwear dành cho người thích bố cục graphic táo bạo cùng bo cổ 2.8cm chạy móc xích đôi chống bai dão.',
    printTech: 'In lụa Plastisol dập nổi Atelier',
  },
  {
    id: 'short-atelier-obsidian',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS Wordmark Đen 250GSM',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    colorway: 'Đen 250GSM',
    swatchHex: '#1B1B1D',
    inkHex: '#FAFAF9',
    graphicType: 'wordmark',
    description:
      'Phiên bản Wordmark nền đen dễ mặc hằng ngày, thân áo vuông rủ vai giúp cân đối tỉ lệ cơ thể cả nam lẫn nữ.',
    printTech: 'In lụa Plastisol chống nứt gãy',
  },
  {
    id: 'short-atelier-essential-chalk',
    name: 'Áo Thun Boxy Tay Ngắn SOULESS Trắng 250GSM Essential',
    category: 'short',
    categoryLabel: 'Boxy Tay Ngắn',
    price: 420000,
    originalPrice: 490000,
    discountLabel: '-14%',
    colorway: 'Trắng 250GSM',
    swatchHex: '#F3F2EE',
    inkHex: '#18181B',
    graphicType: 'minimal',
    description:
      'Thiết kế tối giản tập trung trọn vẹn vào độ đầm tay của 100% Cotton 250GSM và đường bo cổ Spandex 2.8cm nguyên bản.',
    printTech: 'Chi tiết nhận diện Atelier in Plastisol tinh gọn',
  },

  // DÒNG BOXY TAY DÀI — 480.000₫ (Giá gốc 550.000₫, giảm ~13%)
  {
    id: 'sld1-star-long',
    code: 'SLD1',
    name: 'Áo Thun Boxy Tay Dài SOULESS In Ngôi Sao',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    rating: '4.9★',
    highlight: 'Best Seller',
    colorway: 'Đen Obsidian',
    swatchHex: '#161618',
    inkHex: '#F5F5F4',
    graphicType: 'star',
    image: '/src/assets/images/longsleeve_sld1_star_black_1796803235214.jpg',
    description:
      'Bản tay dài Best Seller với phần vai hạ chuẩn boxy, bo tay ôm gọn và chất liệu 250GSM đầm tay mặc cực đẹp trong thời tiết mát hoặc phòng máy lạnh.',
    printTech: 'In lụa Plastisol dập nổi chịu lực co giãn',
  },
  {
    id: 'sld2-wordmark-long',
    code: 'SLD2',
    name: 'Áo Thun Boxy Tay Dài SOULESS Streetwear Wordmark',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    rating: '4.8★',
    highlight: 'Hot Sale',
    colorway: 'Đen Streetwear',
    swatchHex: '#1C1C1E',
    inkHex: '#F4F4F0',
    graphicType: 'wordmark',
    description:
      'Áo thun Boxy Tay Dài mang dấu ấn Wordmark sắc nét, phom áo rộng ngang rủ vai tạo dáng streetwear rõ khối mà không bị thùng thình.',
    printTech: 'In lụa Plastisol & DTG Nhật Bản bền màu',
  },
  {
    id: 'sld3-vintage-flag-long',
    code: 'SLD3',
    name: 'Áo Thun Boxy Tay Dài SOULESS In Cờ Vintage',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    highlight: 'Editorial',
    colorway: 'Trắng Chalk · Graphic Đỏ Đen',
    swatchHex: '#F6F5F1',
    inkHex: '#B91C1C',
    graphicType: 'flag',
    image: '/src/assets/images/longsleeve_sld3_flag_white_1796803234752.jpg',
    description:
      'Họa tiết In Cờ Vintage giàu tính editorial trên nền cotton 250GSM dày dặn, bo cổ 2.8cm chắc chắn giúp giữ cổ áo phẳng phiu suốt ngày dài.',
    printTech: 'In kỹ thuật số DTG Nhật Bản kết hợp mực Plastisol',
  },
  {
    id: 'long-white-250gsm',
    name: 'Áo Thun Boxy Tay Dài SOULESS Tay Dài Trắng 250GSM',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    colorway: 'Trắng 250GSM',
    swatchHex: '#F4F4F0',
    inkHex: '#18181B',
    graphicType: 'minimal',
    description:
      'Phiên bản Tay Dài Trắng 250GSM sạch sẽ, dễ layering cùng áo khoác hoặc mặc độc lập khoe trọn đường cắt Boxy Unisex.',
    printTech: 'Mực Plastisol dập nổi tinh tế',
  },
  {
    id: 'long-retro-window',
    name: 'Áo Thun Boxy Tay Dài SOULESS Retro Window Editorial',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    colorway: 'Trắng Ngà Editorial',
    swatchHex: '#EEEDE7',
    inkHex: '#111111',
    graphicType: 'window',
    description:
      'Bố cục graphic Retro Window Editorial lấy cảm hứng từ nhiếp ảnh đường phố, in DTG bám sâu vào từng sợi cotton chải kỹ.',
    printTech: 'In DTG Nhật Bản tái hiện chi tiết halftone sắc nét',
  },
  {
    id: 'long-vintage-charcoal',
    name: 'Áo Thun Boxy Tay Dài SOULESS Đen Vintage Wash',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    colorway: 'Đen Vintage',
    swatchHex: '#2C2C2E',
    inkHex: '#E4E4E7',
    graphicType: 'vintage',
    description:
      'Bản tay dài Đen Vintage mang sắc độ wash nhẹ tự nhiên, thấm hút mồ hôi tốt và đứng phom vai ngang đặc trưng của SOULESS®.',
    printTech: 'In Plastisol & DTG chống nứt rạn',
  },
  {
    id: 'long-star-chalk',
    name: 'Áo Thun Boxy Tay Dài SOULESS Star Graphic Trắng',
    category: 'long',
    categoryLabel: 'Boxy Tay Dài',
    price: 480000,
    originalPrice: 550000,
    discountLabel: '-13%',
    colorway: 'Trắng · Star Đen',
    swatchHex: '#F5F4F0',
    inkHex: '#141414',
    graphicType: 'star',
    description:
      'Biểu tượng ngôi sao đặc trưng của SOULESS® trên nền vải trắng 250GSM, bo cổ Spandex 2.8cm chạy may móc xích đôi bền bỉ.',
    printTech: 'In lụa Plastisol đen tuyền độ bám cao',
  },
];

export interface SizeChartRow {
  size: BoxySize;
  weightRange: string;
  heightRange: string;
  reference?: string;
}

export const BOXY_SIZE_TABLE: SizeChartRow[] = [
  {
    size: 'S',
    weightRange: '45kg – 55kg',
    heightRange: 'Dưới 1m65',
  },
  {
    size: 'M',
    weightRange: '55kg – 65kg',
    heightRange: '1m62 – 1m72',
    reference: 'Khách 1m65 · 52kg mặc M vừa đẹp chuẩn boxy',
  },
  {
    size: 'L',
    weightRange: '65kg – 76kg',
    heightRange: '1m70 – 1m78',
    reference: 'Khách 1m75 · 70kg mặc L vai ngang siêu đẹp',
  },
  {
    size: 'XL',
    weightRange: '76kg – 88kg',
    heightRange: '1m75 – 1m85',
    reference: 'Khách 1m80 · 80kg mặc XL thoải mái',
  },
  {
    size: '2XL',
    weightRange: '88kg – 105kg',
    heightRange: 'Trên 1m80',
  },
];

export interface SizeCalculationResult {
  recommendedSize: BoxySize;
  alternateSize?: BoxySize;
  isBorderline: boolean;
  fitSummary: string;
  borderlinePrompt?: string;
  referenceNote: string;
}

function getWeightSizeIndex(weightKg: number): number {
  if (weightKg < 55) return 0; // S
  if (weightKg < 65) return 1; // M
  if (weightKg < 76) return 2; // L
  if (weightKg < 88) return 3; // XL
  return 4; // 2XL
}

function getHeightSizeIndex(heightCm: number): number {
  if (heightCm < 163) return 0; // S
  if (heightCm <= 171) return 1; // M
  if (heightCm <= 177) return 2; // L
  if (heightCm <= 184) return 3; // XL
  return 4; // 2XL
}

export function calculateBoxySize(
  heightCm: number,
  weightKg: number,
  fitPref: FitPreference
): SizeCalculationResult {
  const wIdx = getWeightSizeIndex(weightKg);
  const hIdx = getHeightSizeIndex(heightCm);

  // Check exact weight boundary thresholds (55, 65, 76, 88) within +-1.5kg
  const boundaries = [
    { threshold: 55, low: 0, high: 1 },
    { threshold: 65, low: 1, high: 2 },
    { threshold: 76, low: 2, high: 3 },
    { threshold: 88, low: 3, high: 4 },
  ];

  const nearBoundary = boundaries.find((b) => Math.abs(weightKg - b.threshold) <= 1.5);

  let lowIdx: number;
  let highIdx: number;
  let isBorderline = false;

  if (nearBoundary) {
    lowIdx = nearBoundary.low;
    highIdx = nearBoundary.high;
    isBorderline = true;
  } else if (Math.abs(wIdx - hIdx) >= 1) {
    lowIdx = Math.min(wIdx, hIdx);
    highIdx = Math.min(4, lowIdx + 1);
    isBorderline = true;
  } else {
    lowIdx = wIdx;
    highIdx = Math.min(4, wIdx + 1);
  }

  let finalIdx = lowIdx;
  let altIdx: number | undefined;

  if (isBorderline) {
    if (fitPref === 'oversized') {
      finalIdx = highIdx;
      altIdx = lowIdx;
    } else {
      finalIdx = lowIdx;
      altIdx = highIdx;
    }
  } else {
    if (fitPref === 'oversized' && wIdx < 4) {
      finalIdx = wIdx + 1;
      altIdx = wIdx;
    } else {
      finalIdx = wIdx;
    }
  }

  const recommendedSize = BOXY_SIZES[finalIdx];
  const alternateSize = altIdx !== undefined ? BOXY_SIZES[altIdx] : undefined;

  const heightMeters = `${Math.floor(heightCm / 100)}m${String(heightCm % 100).padStart(2, '0')}`;

  const referenceBySize: Record<BoxySize, string> = {
    S: 'Form Boxy vốn đã rộng ngang & hạ vai sẵn; khách 1m65 · 52kg thích thoải mái hơn có thể lên M.',
    M: 'Tham chiếu thực tế SOULESS: Khách 1m65, 52kg mặc M vừa đẹp chuẩn boxy.',
    L: 'Tham chiếu thực tế SOULESS: Khách 1m75, 70kg mặc L vai ngang siêu đẹp.',
    XL: 'Tham chiếu thực tế SOULESS: Khách 1m80, 80kg mặc XL thoải mái.',
    '2XL': 'Thiết kế tối ưu cho vóc dáng 88kg – 105kg (trên 1m80), rộng vai và đứng phom 250GSM.',
  };

  let fitSummary: string;
  let borderlinePrompt: string | undefined;

  if (isBorderline && alternateSize) {
    const boxyChoice = BOXY_SIZES[lowIdx];
    const oversizedChoice = BOXY_SIZES[highIdx];
    borderlinePrompt = `Thông số ${heightMeters} · ${weightKg}kg nằm giữa 2 size ${boxyChoice} và ${oversizedChoice}: mặc vừa chuẩn form Boxy chọn ${boxyChoice}, thích rộng trùm hông kiểu Oversized chọn ${oversizedChoice}.`;
    fitSummary =
      fitPref === 'boxy'
        ? `Với gu mặc vừa chuẩn form Boxy, size ${recommendedSize} sẽ cho tỉ lệ thân áo vuông gọn và hạ vai cân đối nhất.`
        : `Với gu mặc rộng trùm hông kiểu Oversized, size ${recommendedSize} tạo độ rủ vai phóng khoáng đậm chất streetwear.`;
  } else {
    fitSummary =
      fitPref === 'boxy'
        ? `Thông số ${heightMeters} · ${weightKg}kg khớp gọn size ${recommendedSize} — lên dáng Boxy vuông vức, không thừa dài.`
        : `Lên 1 cỡ sang size ${recommendedSize} để đạt độ rộng trùm hông kiểu Oversized, vẫn giữ vai áo đứng nhờ vải 250GSM.`;
  }

  return {
    recommendedSize,
    alternateSize,
    isBorderline,
    fitSummary,
    borderlinePrompt,
    referenceNote: referenceBySize[recommendedSize],
  };
}

export const ATELIER_PILLARS = [
  {
    index: '01',
    title: '100% Cotton 250GSM',
    spec: '250GSM · Cotton 2 chiều chải kỹ',
    detail:
      'Sợi cotton chải kỹ mật độ cao cho cảm giác đầm tay ngay khi chạm vào, đứng phom boxy rủ vai rõ nét, không xù lông và thấm hút mồ hôi tối ưu trong khí hậu nóng ẩm.',
  },
  {
    index: '02',
    title: 'Bo cổ Spandex 2.8cm',
    spec: '2.8cm · May móc xích đôi',
    detail:
      'Cổ áo dệt sợi thun gân Spandex kép dày 2.8cm kết hợp đường may móc xích đôi giúp khóa phom cổ, chấm dứt tình trạng bai dão, nhão cổ sau vài lần giặt máy.',
  },
  {
    index: '03',
    title: 'Công nghệ in Plastisol & DTG',
    spec: 'Plastisol nổi · DTG Nhật Bản',
    detail:
      'Mực in lụa Plastisol dập nổi kết hợp công nghệ in kỹ thuật số Nhật Bản bám sâu vào thớ vải, chịu lực co giãn tốt và giữ bề mặt hình in bền sắc không bong tróc.',
  },
  {
    index: '04',
    title: 'Form Boxy độc quyền',
    spec: 'Unisex S – 2XL · 45kg – 105kg',
    detail:
      'Tỉ lệ thân áo vuông, rộng ngang và điểm hạ vai được tinh chỉnh riêng theo vóc dáng giới trẻ Việt Nam từ 45kg đến 105kg, tôn vai rộng mà không bị nuốt dáng.',
  },
] as const;

export const POLICY_ITEMS = [
  {
    title: 'Freeship từ 500.000₫',
    summary: 'Mua từ 2 áo trở lên chắc chắn được miễn phí vận chuyển toàn quốc.',
    detail: 'Đơn dưới 500.000₫ đồng giá ship 30.000₫. Nội thành TP.HCM giao 1–2 ngày; Hà Nội và các tỉnh khác 2–4 ngày làm việc (xuất kho từ TP.HCM).',
  },
  {
    title: 'Đồng kiểm COD 100%',
    summary: 'Mở gói sờ trực tiếp vải 100% Cotton 250GSM trước khi thanh toán.',
    detail: 'Kiểm tra đúng màu, đúng size rồi mới trả tiền cho shipper. Website cũng hỗ trợ thanh toán nhanh qua VietQR và MoMo.',
  },
  {
    title: 'Đổi size tận nhà trong 5 ngày',
    summary: 'Không cần ra bưu cục — shipper giao size mới và thu áo cũ trong 1 lần.',
    detail: 'Áp dụng trong 5 ngày kể từ khi nhận hàng (áo còn nguyên tem tag, chưa giặt). Chỉ cần nhắn Zalo 0933 303 146 kèm mã đơn hàng.',
  },
  {
    title: 'Bảo quản vải 250GSM bền phom',
    summary: '4 thói quen nhỏ giữ cổ áo 2.8cm và hình in bền đẹp nhiều năm.',
    detail: 'Lộn trái áo khi giặt máy, dùng nước lạnh dưới 30°C, tránh thuốc tẩy mạnh và luôn luồn móc phơi từ dưới gấu áo lên (không kéo móc qua cổ áo).',
  },
] as const;

export const QUICK_PROMPTS = [
  '1m70 nặng 65kg mặc size nào chuẩn Boxy?',
  'Phối đồ với áo SL1 đi cà phê Sài Gòn',
  'Áo 420k của SOULESS khác gì áo thun thường?',
  'Phí ship, đồng kiểm COD và đổi size 5 ngày ra sao?',
] as const;

export interface MixMatchCenterpiece {
  code: 'SL1' | 'SL2' | 'SLD1' | 'SLD2' | 'SLD3';
  productId: string;
  label: string;
  colorOptions: string;
  price: number;
}

export const MIX_MATCH_CENTERPIECES: MixMatchCenterpiece[] = [
  {
    code: 'SL1',
    productId: 'sl1-star-short',
    label: 'SL1 — Boxy Tay Ngắn In Ngôi Sao',
    colorOptions: 'Đen Vintage / Trắng',
    price: 420000,
  },
  {
    code: 'SL2',
    productId: 'sl2-wordmark-short',
    label: 'SL2 — Boxy Tay Ngắn Streetwear Wordmark',
    colorOptions: 'Đen / Trắng Graphic Xanh',
    price: 420000,
  },
  {
    code: 'SLD1',
    productId: 'sld1-star-long',
    label: 'SLD1 — Boxy Tay Dài In Ngôi Sao',
    colorOptions: 'Trắng / Đen',
    price: 480000,
  },
  {
    code: 'SLD2',
    productId: 'sld2-wordmark-long',
    label: 'SLD2 — Boxy Tay Dài Streetwear Wordmark',
    colorOptions: 'Đen Streetwear',
    price: 480000,
  },
  {
    code: 'SLD3',
    productId: 'sld3-vintage-flag-long',
    label: 'SLD3 — Boxy Tay Dài In Cờ Vintage',
    colorOptions: 'Trắng Chalk · Graphic Đỏ Đen',
    price: 480000,
  },
];

export interface MixMatchOption {
  id: string;
  title: string;
  subtitle: string;
  fullLabel: string;
}

export const MIX_MATCH_OCCASIONS: MixMatchOption[] = [
  {
    id: 'casual-smart',
    title: 'Đi học / Đi làm môi trường sáng tạo',
    subtitle: 'Casual Smart Streetwear',
    fullLabel: 'Đi học / Đi làm môi trường sáng tạo (Casual Smart Streetwear)',
  },
  {
    id: 'saigon-coffee',
    title: 'Cà phê cuối tuần / Dạo phố Sài Gòn',
    subtitle: 'Effortless Street',
    fullLabel: 'Cà phê cuối tuần / Dạo phố Sài Gòn (Effortless Street)',
  },
  {
    id: 'concert-lookbook',
    title: 'Đi concert / Sự kiện đêm / Chụp Lookbook',
    subtitle: 'Bold Statement',
    fullLabel: 'Đi concert / Sự kiện đêm / Chụp ảnh Lookbook (Bold Statement)',
  },
  {
    id: 'minimal-date',
    title: 'Hẹn hò tối giản, tinh tế',
    subtitle: 'Clean Minimalist',
    fullLabel: 'Hẹn hò tối giản, tinh tế (Clean Minimalist)',
  },
];

export const MIX_MATCH_PROPORTIONS: MixMatchOption[] = [
  {
    id: 'hack-height',
    title: 'Hack chiều cao / Tỉ lệ chân dài',
    subtitle: 'Tận dụng độ dài crop nhẹ của form Boxy',
    fullLabel:
      'Muốn hack chiều cao / Tỉ lệ chân dài (Tận dụng độ dài crop nhẹ của form Boxy)',
  },
  {
    id: 'slim-broad-shoulder',
    title: 'Dáng gầy, muốn đầy đặn & vai ngang hơn',
    subtitle: 'Tận dụng vải 250GSM đứng form & hạ vai',
    fullLabel:
      'Dáng gầy, muốn trông đầy đặn và vai ngang hơn (Tận dụng vải 250GSM đứng form & hạ vai)',
  },
  {
    id: 'broad-clean-drape',
    title: 'Dáng đậm người / Vai rộng, gọn gàng thoải mái',
    subtitle: 'Tận dụng độ rủ tự nhiên của Cotton 250GSM',
    fullLabel:
      'Dáng đậm người / Vai rộng, muốn gọn gàng thoải mái (Tận dụng độ rủ tự nhiên của Cotton 250GSM)',
  },
];

export function extractMentionedFeaturedProducts(text: string): SoulessProduct[] {
  const matches = text.match(/\b(SLD1|SLD2|SLD3|SL1|SL2)\b/g);
  if (!matches || matches.length === 0) return [];
  const uniqueCodes = Array.from(new Set(matches));
  return uniqueCodes
    .map((code) => SOULESS_PRODUCTS.find((p) => p.code === code))
    .filter((p): p is SoulessProduct => Boolean(p))
    .slice(0, 2);
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}₫`;
}
