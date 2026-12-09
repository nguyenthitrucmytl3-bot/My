import { useEffect, useState } from 'react';
import { ShoppingBag, ExternalLink } from 'lucide-react';
import {
  AtelierChatPanel,
  type ChatContextPayload,
  type ExternalChatTrigger,
} from './components/AtelierChatPanel';
import {
  StudioControlPanel,
  type StudioTabId,
} from './components/StudioControlPanel';
import { SizeFinderSection } from './components/SizeFinderSection';
import { GarmentVisual } from './components/GarmentVisual';
import { ProductDetailDrawer } from './components/ProductDetailDrawer';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import {
  ATELIER_PILLARS,
  BRAND_CONTACT,
  POLICY_ITEMS,
  SOULESS_PRODUCTS,
  calculateBoxySize,
  formatVnd,
  type BoxySize,
  type FitPreference,
  type SleeveCategory,
  type SoulessProduct,
} from './data/soulessData';
import type { UploadedWardrobeImage } from './utils/imageUpload';

const CART_STORAGE_KEY = 'souless_atelier_cart_v1';

type CollectionFilter = 'all' | SleeveCategory;

export default function App() {
  // Studio left panel active tab — defaults to Tab 4: Phối Đồ (Mix & Match Studio)
  const [studioTab, setStudioTab] = useState<StudioTabId>('stylist');

  // Size Finder state (default 1m70 · 65kg — iconic borderline demo case)
  const [heightCm, setHeightCm] = useState<number>(170);
  const [weightKg, setWeightKg] = useState<number>(65);
  const [fitPref, setFitPref] = useState<FitPreference>('boxy');
  const [appliedSize, setAppliedSize] = useState<BoxySize>('M');

  // Collection filter & PDP drawer
  const [collectionFilter, setCollectionFilter] =
    useState<CollectionFilter>('all');
  const [selectedProduct, setSelectedProduct] =
    useState<SoulessProduct | null>(null);

  // Cart state persisted in localStorage
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Array<{
        productId: string;
        size: BoxySize;
        quantity: number;
      }>;
      return parsed
        .map((entry) => {
          const product = SOULESS_PRODUCTS.find(
            (p) => p.id === entry.productId
          );
          if (!product) return null;
          return {
            product,
            size: entry.size,
            quantity: Math.max(1, entry.quantity),
          };
        })
        .filter((x): x is CartItem => x !== null);
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  // External AI prompt bridge (from Mix & Match Studio, Size Finder, or Product Detail)
  const [externalPrompt, setExternalPrompt] =
    useState<ExternalChatTrigger | null>(null);

  useEffect(() => {
    try {
      const serializable = cartItems.map((it) => ({
        productId: it.product.id,
        size: it.size,
        quantity: it.quantity,
      }));
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(serializable)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [cartItems]);

  const sizeCalc = calculateBoxySize(heightCm, weightKg, fitPref);
  const totalCartCount = cartItems.reduce((sum, it) => sum + it.quantity, 0);

  const currentAiContext: ChatContextPayload = {
    height: heightCm,
    weight: weightKg,
    fitPref:
      fitPref === 'boxy' ? 'Vừa chuẩn form Boxy' : 'Rộng trùm hông Oversized',
    recommendedSize: sizeCalc.recommendedSize,
    activeProductCode: selectedProduct?.code,
    activeProductName: selectedProduct?.name,
  };

  const filteredProducts =
    collectionFilter === 'all'
      ? SOULESS_PRODUCTS
      : SOULESS_PRODUCTS.filter((p) => p.category === collectionFilter);

  const handleAddToCart = (product: SoulessProduct, size: BoxySize) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (it) => it.product.id === product.id && it.size === size
      );
      if (idx >= 0) {
        return prev.map((it, i) =>
          i === idx ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  };

  const handleUpdateQty = (
    productId: string,
    size: BoxySize,
    delta: number
  ) => {
    setCartItems((prev) =>
      prev
        .map((it) =>
          it.product.id === productId && it.size === size
            ? { ...it, quantity: it.quantity + delta }
            : it
        )
        .filter((it) => it.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: BoxySize) => {
    setCartItems((prev) =>
      prev.filter((it) => !(it.product.id === productId && it.size === size))
    );
  };

  const triggerAiPrompt = (
    text: string,
    options?: {
      image?: UploadedWardrobeImage;
      context?: ChatContextPayload;
    }
  ) => {
    setSelectedProduct(null);
    setExternalPrompt({
      id: Date.now(),
      text,
      image: options?.image,
      context: options?.context ?? currentAiContext,
    });
    const targetId = window.innerWidth < 1024 ? 'atelier-chat' : 'atelier-ai';
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#111111]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E2E2DC]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#atelier-ai"
            className="font-display text-[20px] font-extrabold tracking-tight text-[#111111] whitespace-nowrap shrink-0"
          >
            SOULESS®
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#5C5C57]"
          >
            <a
              href="#atelier-ai"
              onClick={() => setStudioTab('stylist')}
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
            >
              Mix & Match
            </a>
            <a
              href="#size-finder"
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
            >
              Tính Size
            </a>
            <a
              href="#collection"
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
            >
              Bộ Sưu Tập
            </a>
            <a
              href="#atelier-quality"
              className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
            >
              Chất Liệu
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#111111] text-[#F8F8F6] text-[13.5px] font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Giỏ hàng ({totalCartCount})</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* SECTION 1: FLAGSHIP ATELIER STUDIO — 4-TAB MIX & MATCH CONTROL (LEFT) + MULTIMODAL STYLIST AI (RIGHT) */}
        <section
          id="atelier-ai"
          className="border-b border-[#E2E2DC] py-8 lg:py-12"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            {/* Editorial Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
              <div className="max-w-2xl">
                <p className="text-[12.5px] font-mono text-[#5C5C57] mb-2">
                  SOULESS ATELIER · Est. 2026 · Young souls with a mission™
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-extrabold tracking-tight text-[#111111] leading-[1.08] [text-wrap:balance]">
                  Mix & Match Studio & Tư Vấn Size Boxy 250GSM
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#5C5C57]">
                <span>100% Cotton 250GSM</span>
                <span aria-hidden="true">·</span>
                <span>Bo cổ Spandex 2.8cm</span>
                <span aria-hidden="true">·</span>
                <span>Đồng kiểm COD</span>
                <span aria-hidden="true">·</span>
                <span>Đổi size tận nhà 5 ngày</span>
              </div>
            </div>

            {/* 2-Column Balanced Studio Split (items-stretch) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Column: 4-Tab Studio Control Panel (Tab 4 = Mix & Match Studio) */}
              <div className="lg:col-span-5 flex flex-col">
                <StudioControlPanel
                  activeTab={studioTab}
                  onChangeTab={setStudioTab}
                  heightCm={heightCm}
                  weightKg={weightKg}
                  fitPref={fitPref}
                  appliedSize={appliedSize}
                  onChangeHeight={setHeightCm}
                  onChangeWeight={setWeightKg}
                  onChangeFitPref={setFitPref}
                  onApplySize={setAppliedSize}
                  onSelectProduct={setSelectedProduct}
                  onQuickAdd={(product, size) => {
                    handleAddToCart(product, size);
                    setCartOpen(true);
                  }}
                  onSubmitToAi={(prompt, opts) => triggerAiPrompt(prompt, opts)}
                />
              </div>

              {/* Right Column: Multimodal SOULESS Atelier & Stylist AI Chat */}
              <div className="lg:col-span-7 flex flex-col">
                <AtelierChatPanel
                  externalPrompt={externalPrompt}
                  currentContext={currentAiContext}
                  recommendedSize={sizeCalc.recommendedSize}
                  onAddToCart={(product, size) => {
                    handleAddToCart(product, size);
                    setCartOpen(true);
                  }}
                  onSelectProduct={setSelectedProduct}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: FULL 10-SECOND BOXY SIZE FINDER & MEASUREMENT CHART */}
        <SizeFinderSection
          heightCm={heightCm}
          weightKg={weightKg}
          fitPref={fitPref}
          onChangeHeight={setHeightCm}
          onChangeWeight={setWeightKg}
          onChangeFitPref={setFitPref}
          appliedSize={appliedSize}
          onApplySizeToCatalog={(size) => {
            setAppliedSize(size);
            const colEl = document.getElementById('collection');
            colEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onAskAiWithSize={(prompt) =>
            triggerAiPrompt(prompt, { context: currentAiContext })
          }
        />

        {/* SECTION 3: 14-ITEM BOXY DROP COLLECTION */}
        <section
          id="collection"
          className="py-16 lg:py-20 border-b border-[#E2E2DC]"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-[12.5px] font-mono text-[#5C5C57] mb-2">
                  Danh mục hiện hành · Đủ 5 size S, M, L, XL, 2XL
                </p>
                <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#111111] leading-[1.15]">
                  Bộ Sưu Tập Boxy Drop (14 Mẫu)
                </h2>
              </div>

              {/* Interactive Segmented Category Filter */}
              <div
                role="tablist"
                aria-label="Lọc theo kiểu tay áo"
                className="inline-flex items-center gap-1 p-1 bg-[#EFEFEB] self-start md:self-auto"
              >
                {[
                  { id: 'all' as const, label: 'Tất cả (14)' },
                  { id: 'short' as const, label: 'Boxy Tay Ngắn · 420K (7)' },
                  { id: 'long' as const, label: 'Boxy Tay Dài · 480K (7)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={collectionFilter === tab.id}
                    onClick={() => setCollectionFilter(tab.id)}
                    className={`px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      collectionFilter === tab.id
                        ? 'bg-[#111111] text-[#F8F8F6]'
                        : 'text-[#4A4A46] hover:text-[#111111]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Uniform 3-Column Streetwear Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group bg-white border border-[#E2E2DC] flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="text-left focus-visible:outline-2 focus-visible:outline-[#111111] cursor-pointer"
                  >
                    <GarmentVisual product={product} />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[12px] text-[#5C5C57] mb-1.5">
                        {product.code && (
                          <>
                            <span className="font-mono font-semibold text-[#111111]">
                              {product.code}
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{product.categoryLabel}</span>
                        {product.highlight && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#B91C1C]">
                              {product.highlight}
                            </span>
                          </>
                        )}
                        {product.rating && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[#111111]">
                              {product.rating}
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-left font-semibold text-[16px] text-[#111111] leading-snug hover:text-[#B91C1C] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>

                      <p className="text-[13px] text-[#5C5C57] mt-1">
                        {product.colorway}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E2E2DC]">
                      <div className="flex items-baseline gap-2 font-mono tabular-nums">
                        <span className="text-[16px] font-bold text-[#111111]">
                          {formatVnd(product.price)}
                        </span>
                        <span className="text-[12.5px] text-[#7A7A73] line-through">
                          {formatVnd(product.originalPrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="px-3 py-1.5 text-[12.5px] font-medium border border-[#E2E2DC] text-[#111111] hover:border-[#111111] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleAddToCart(product, appliedSize);
                            setCartOpen(true);
                          }}
                          className="px-3 py-1.5 text-[12.5px] font-semibold bg-[#111111] text-[#F8F8F6] hover:bg-[#B91C1C] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          + Size {appliedSize}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: ATELIER QUALITY 4 PILLARS & POLICIES */}
        <section id="atelier-quality" className="py-16 lg:py-20">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-16">
            <div>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div className="max-w-2xl">
                  <p className="text-[12.5px] font-mono text-[#5C5C57] mb-2">
                    Tiêu chuẩn độc quyền · 420.000₫ – 480.000₫
                  </p>
                  <h2 className="font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#111111] leading-[1.15] [text-wrap:balance]">
                    4 trụ cột tạo nên chuẩn Atelier Quality
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    triggerAiPrompt(
                      'Giải thích chi tiết giúp mình 4 tiêu chuẩn Atelier Quality và cách bảo quản vải 250GSM bền cổ nhất nhé!'
                    )
                  }
                  className="text-[13.5px] font-semibold text-[#111111] underline underline-offset-4 hover:text-[#B91C1C] transition-colors self-start md:self-auto whitespace-nowrap cursor-pointer"
                >
                  Hỏi sâu hơn với Atelier AI
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {ATELIER_PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="bg-white border border-[#E2E2DC] p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-[12px] text-[#5C5C57] mb-3">
                        {pillar.index}. {pillar.spec}
                      </p>
                      <h3 className="font-display text-[19px] font-bold text-[#111111] mb-2.5">
                        {pillar.title}
                      </h3>
                      <p className="text-[14px] text-[#3A3A36] leading-relaxed">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-12 border-t border-[#E2E2DC]">
              <div className="mb-8">
                <p className="text-[12.5px] font-mono text-[#5C5C57] mb-2">
                  Minh bạch từ lúc đặt hàng đến khi mặc
                </p>
                <h2 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#111111]">
                  Vận chuyển, Đồng kiểm COD & Đổi size tận nhà
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {POLICY_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="bg-white border border-[#E2E2DC] p-6 space-y-2"
                  >
                    <h3 className="font-display text-[17px] font-bold text-[#111111]">
                      {item.title}
                    </h3>
                    <p className="text-[14.5px] font-medium text-[#111111]">
                      {item.summary}
                    </p>
                    <p className="text-[13.5px] text-[#5C5C57] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E2E2DC] bg-white py-12">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row justify-between gap-8">
          <div className="space-y-2 max-w-sm">
            <p className="font-display text-[20px] font-extrabold tracking-tight text-[#111111]">
              SOULESS®
            </p>
            <p className="text-[13.5px] text-[#5C5C57] leading-relaxed">
              SOULESS ATELIER (Est. 2026) — Young souls with a mission™. Thương hiệu thời trang streetwear Việt Nam với tiêu chuẩn 100% Cotton 250GSM.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-[13.5px]">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#111111]">Kênh hỗ trợ trực tiếp</p>
              <p className="text-[#5C5C57]">
                Hotline / Zalo CSKH:{' '}
                <a
                  href={BRAND_CONTACT.zaloLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-semibold text-[#111111] hover:text-[#B91C1C]"
                >
                  {BRAND_CONTACT.zaloDisplay}
                </a>
              </p>
              <p className="text-[#5C5C57]">
                Email:{' '}
                <a
                  href={`mailto:${BRAND_CONTACT.email}`}
                  className="text-[#111111] hover:text-[#B91C1C]"
                >
                  {BRAND_CONTACT.email}
                </a>
              </p>
              <p className="text-[#5C5C57]">
                {BRAND_CONTACT.hours} · {BRAND_CONTACT.responseTime}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-[#111111]">Website chính thức</p>
              <a
                href={BRAND_CONTACT.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#111111] hover:text-[#B91C1C] font-medium"
              >
                <span>https://souless.vn/</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <p className="text-[#5C5C57]">
                Kiểm tra trạng thái đơn hàng tại mục Tài khoản trên souless.vn hoặc nhắn Zalo CSKH.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Product Detail Slide-Over Drawer */}
      <ProductDetailDrawer
        product={selectedProduct}
        recommendedSize={appliedSize}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onAskAiAboutProduct={(product, size) =>
          triggerAiPrompt(
            `Tạo 3 công thức phối đồ thực tế với mẫu ${product.name}${product.code ? ` (Mã: ${product.code})` : ''} — size ${size}, theo đúng tỉ lệ vàng form Boxy 250GSM nhé!`,
            {
              context: {
                ...currentAiContext,
                activeProductCode: product.code,
                activeProductName: product.name,
              },
            }
          )
        }
      />

      {/* Shopping Bag & COD Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
