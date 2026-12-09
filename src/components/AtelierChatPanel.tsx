import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  RotateCcw,
  PhoneCall,
  AlertCircle,
  ImagePlus,
  X,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import { AtelierMarkdown } from './AtelierMarkdown';
import {
  BRAND_CONTACT,
  QUICK_PROMPTS,
  extractMentionedFeaturedProducts,
  formatVnd,
  type BoxySize,
  type SoulessProduct,
} from '../data/soulessData';
import {
  processWardrobeImageFile,
  type UploadedWardrobeImage,
} from '../utils/imageUpload';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: UploadedWardrobeImage;
}

export interface ChatContextPayload {
  height?: number;
  weight?: number;
  fitPref?: string;
  recommendedSize?: string;
  activeProductCode?: string;
  activeProductName?: string;
  mixMatch?: {
    centerpiece?: string;
    occasion?: string;
    bodyProportion?: string;
  };
}

export interface ExternalChatTrigger {
  id: number;
  text: string;
  image?: UploadedWardrobeImage;
  context?: ChatContextPayload;
}

interface AtelierChatPanelProps {
  externalPrompt: ExternalChatTrigger | null;
  currentContext: ChatContextPayload;
  recommendedSize: BoxySize;
  onAddToCart: (product: SoulessProduct, size: BoxySize) => void;
  onSelectProduct: (product: SoulessProduct) => void;
}

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome-souless',
  role: 'model',
  text: `Chào bạn, mình là **SOULESS Atelier AI** — Trợ lý Phong cách, Chuyên gia Chọn Size Boxy và Stylist phối đồ chính thức của **SOULESS®**.

Bạn có thể bắt đầu ngay theo 3 cách:
- **Mix & Match Studio (cột trái):** Chọn mẫu áo, hoàn cảnh & dáng người rồi bấm **"Tạo 3 Công Thức Phối Đồ Thực Tế"**.
- **Phối với đồ có sẵn trong tủ:** Bấm nút tải ảnh quần / giày / áo khoác ngay dưới khung chat để mình phân tích màu sắc, chất liệu và gợi ý mẫu áo SOULESS khớp nhất.
- **Tính size Boxy trong 10 giây:** Nhắn chiều cao + cân nặng (45kg – 105kg) để chốt chuẩn size S–2XL.`,
};

export function AtelierChatPanel({
  externalPrompt,
  currentContext,
  recommendedSize,
  onAddToCart,
  onSelectProduct,
}: AtelierChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] =
    useState<UploadedWardrobeImage | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastHandledPromptId = useRef<number>(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const sendMessage = async (
    rawText: string,
    options?: {
      image?: UploadedWardrobeImage;
      context?: ChatContextPayload;
    }
  ) => {
    const trimmed = rawText.trim();
    const attachedImage = options?.image ?? pendingImage ?? undefined;

    if ((!trimmed && !attachedImage) || isStreaming) return;

    const effectiveText =
      trimmed ||
      'Mình vừa tải ảnh món đồ đang có trong tủ. SOULESS nhận diện màu sắc, chất liệu, phom dáng và đề xuất mẫu áo SOULESS (SL1, SL2, SLD1, SLD2, SLD3) phối đẹp nhất kèm 3 công thức phối đồ thực tế nhé!';

    setErrorMessage(null);
    setUploadError(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: effectiveText,
      image: attachedImage,
    };
    const modelMsgId = `m-${Date.now() + 1}`;
    const placeholderModelMsg: ChatMessage = {
      id: modelMsgId,
      role: 'model',
      text: '',
    };

    const historyForApi = [
      ...messages.filter((m) => m.id !== 'welcome-souless'),
      userMsg,
    ].map((m) => ({
      role: m.role,
      text: m.text,
      ...(m.image
        ? {
            image: {
              mimeType: m.image.mimeType,
              data: m.image.base64,
            },
          }
        : {}),
    }));

    setMessages((prev) => [...prev, userMsg, placeholderModelMsg]);
    setInput('');
    if (!options?.image) {
      setPendingImage(null);
    }
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          context: options?.context ?? currentContext,
        }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errBody?.error ||
            'Không thể kết nối SOULESS Atelier AI lúc này. Bạn thử lại sau vài giây nhé.'
        );
      }

      if (!response.body) {
        throw new Error('Luồng phản hồi từ máy chủ bị gián đoạn.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const event of events) {
          const dataLine = event
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!dataLine) continue;

          const payloadStr = dataLine.slice(6);
          const payload = JSON.parse(payloadStr) as {
            chunk?: string;
            done?: boolean;
            error?: string;
          };

          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.chunk) {
            accumulated += payload.chunk;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === modelMsgId ? { ...m, text: accumulated } : m
              )
            );
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error(
          'Mình chưa nhận được phản hồi đầy đủ. Bạn thử gửi lại câu hỏi nhé.'
        );
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Kết nối tạm gián đoạn. Bạn thử lại hoặc nhắn Zalo CSKH 0933 303 146.';
      setErrorMessage(message);
      setMessages((prev) =>
        prev.filter((m) => m.id !== modelMsgId || m.text.trim().length > 0)
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (
      externalPrompt &&
      externalPrompt.id !== lastHandledPromptId.current &&
      (externalPrompt.text.trim() || externalPrompt.image)
    ) {
      lastHandledPromptId.current = externalPrompt.id;
      void sendMessage(externalPrompt.text, {
        image: externalPrompt.image,
        context: externalPrompt.context,
      });
    }
  }, [externalPrompt]);

  const handleChatFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const processed = await processWardrobeImageFile(file);
      setPendingImage(processed);
      inputRef.current?.focus();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể đọc tệp hình ảnh.'
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    if (isStreaming) return;
    setMessages([INITIAL_WELCOME]);
    setPendingImage(null);
    setErrorMessage(null);
    setUploadError(null);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col bg-white border border-[#E2E2DC] h-[600px] lg:h-[680px]">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E2E2DC] bg-[#F8F8F6] shrink-0">
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-bold tracking-tight text-[#111111] truncate">
            SOULESS Stylist & Atelier AI
          </h2>
          <p className="text-[12px] text-[#5C5C57] truncate">
            Phối đồ thực tế · Phân tích ảnh tủ đồ · Tính Size Boxy 10 giây
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={BRAND_CONTACT.zaloLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#111111] hover:text-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
          >
            <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Zalo {BRAND_CONTACT.zaloDisplay}</span>
          </a>
          <button
            type="button"
            onClick={handleReset}
            disabled={isStreaming}
            aria-label="Làm mới cuộc trò chuyện"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium text-[#5C5C57] hover:text-[#111111] border border-[#E2E2DC] bg-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mới</span>
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-white"
        aria-live="polite"
      >
        {messages.map((msg, msgIndex) => {
          const isUser = msg.role === 'user';
          const isLastStreaming =
            isStreaming && msgIndex === messages.length - 1 && !isUser;
          const mentionedProducts =
            !isUser &&
            msg.id !== 'welcome-souless' &&
            !isLastStreaming &&
            msg.text.trim().length > 0
              ? extractMentionedFeaturedProducts(msg.text)
              : [];

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <span className="text-[11px] font-mono text-[#5C5C57] mb-1">
                {isUser ? 'Bạn' : 'SOULESS Stylist AI'}
              </span>

              <div
                className={
                  isUser
                    ? 'max-w-[88%] bg-[#111111] text-[#F8F8F6] px-4 py-3 text-[14px] leading-relaxed space-y-2.5'
                    : 'max-w-[95%] bg-[#F8F8F6] border border-[#E2E2DC] text-[#111111] px-4 py-3.5 space-y-4'
                }
              >
                {msg.image && (
                  <div className="overflow-hidden border border-white/20 max-w-[240px]">
                    <img
                      src={msg.image.dataUrl}
                      alt="Món đồ trong tủ khách hàng tải lên"
                      className="w-full max-h-[190px] object-cover block"
                    />
                  </div>
                )}

                {isUser ? (
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                ) : msg.text ? (
                  <AtelierMarkdown content={msg.text} />
                ) : (
                  <p className="text-[13.5px] text-[#5C5C57] font-mono">
                    Đang phân tích dáng người, phối đồ & kiểm tra thông số 250GSM...
                  </p>
                )}

                {/* Seamless Order Conversion Cards for Recommended SKUs */}
                {mentionedProducts.length > 0 && (
                  <div className="pt-3 border-t border-[#E2E2DC] space-y-2.5">
                    <p className="text-[11.5px] font-mono text-[#5C5C57]">
                      Mẫu SOULESS được đề xuất · Freeship toàn quốc từ 500.000₫ (mua thêm 1 mẫu khác màu để Freeship)
                    </p>
                    <div className="space-y-2">
                      {mentionedProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-white border border-[#E2E2DC] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {prod.image && (
                              <img
                                src={prod.image}
                                alt={prod.name}
                                referrerPolicy="no-referrer"
                                className="w-14 h-12 object-cover bg-[#E7E6E1] border border-[#E2E2DC] shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectProduct(prod)}
                                className="text-left text-[13.5px] font-semibold text-[#111111] hover:text-[#B91C1C] leading-snug block truncate cursor-pointer"
                              >
                                {prod.code} — {prod.name}
                              </button>
                              <p className="text-[12px] font-mono text-[#111111] mt-0.5 tabular-nums">
                                <strong>{formatVnd(prod.price)}</strong>{' '}
                                <span className="text-[#7A7A73] line-through ml-1">
                                  {formatVnd(prod.originalPrice)}
                                </span>{' '}
                                <span className="text-[#5C5C57] ml-1">
                                  · Size gợi ý: {recommendedSize}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onAddToCart(prod, recommendedSize)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-[#F8F8F6] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <ShoppingBag
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>+ Giỏ</span>
                            </button>
                            <a
                              href={BRAND_CONTACT.zaloLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-semibold bg-[#111111] text-[#F8F8F6] hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                            >
                              <span>Đặt ngay qua Zalo ({BRAND_CONTACT.zaloDisplay})</span>
                              <ExternalLink
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 border border-[#B91C1C]/30 bg-[#FEF2F2] text-[13.5px] text-[#991B1B]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">Không thể phản hồi ngay lúc này</p>
              <p className="text-[#7F1D1D]">{errorMessage}</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="px-5 py-2.5 border-t border-[#E2E2DC] bg-[#F8F8F6] overflow-x-auto shrink-0">
        <div className="flex items-center gap-2 min-w-max">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isStreaming}
              onClick={() => void sendMessage(prompt)}
              className="px-3 py-1.5 text-[12px] text-[#222220] bg-white border border-[#E2E2DC] hover:border-[#111111] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Pending Wardrobe Photo Bar (when attached in chat) */}
      {(pendingImage || uploadError) && (
        <div className="px-4 py-2.5 border-t border-[#E2E2DC] bg-[#EFEFEB] flex items-center justify-between gap-3 shrink-0">
          {pendingImage ? (
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={pendingImage.dataUrl}
                alt="Ảnh chuẩn bị gửi"
                className="w-11 h-11 object-cover border border-[#111111] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-[#111111] truncate">
                  {pendingImage.fileName}
                </p>
                <p className="text-[11.5px] text-[#5C5C57]">
                  Gemini Vision sẽ phân tích ảnh món đồ này khi bạn bấm Gửi
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[12.5px] text-[#B91C1C]" role="alert">
              {uploadError}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setPendingImage(null);
              setUploadError(null);
            }}
            aria-label="Hủy ảnh đính kèm"
            className="p-1 text-[#5C5C57] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Composer with Multimodal Image Upload */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 p-3.5 border-t border-[#E2E2DC] bg-white shrink-0"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => void handleChatFileChange(e)}
          className="hidden"
        />
        <button
          type="button"
          disabled={isStreaming}
          onClick={() => fileInputRef.current?.click()}
          title="Tải ảnh quần / giày / áo khoác bạn đang có"
          aria-label="Tải ảnh quần / giày / áo khoác bạn đang có"
          className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-[#E2E2DC] bg-[#F8F8F6] text-[#111111] hover:border-[#111111] text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
        >
          <ImagePlus className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ảnh tủ đồ</span>
        </button>

        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isStreaming}
          placeholder="Nhập chiều cao/cân nặng, hỏi phối đồ hoặc tải ảnh quần/giày..."
          className="flex-1 min-w-0 px-3.5 py-2.5 text-[14px] bg-[#F8F8F6] border border-[#E2E2DC] text-[#111111] placeholder:text-[#7A7A73] focus:outline-none focus:border-[#111111] transition-colors"
        />
        <button
          type="submit"
          disabled={isStreaming || (!input.trim() && !pendingImage)}
          aria-label="Gửi tin nhắn"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#111111] text-[#F8F8F6] text-[13.5px] font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 cursor-pointer"
        >
          <span>Gửi</span>
          <ArrowUp className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
