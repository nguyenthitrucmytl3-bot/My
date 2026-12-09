import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const SOULESS_SYSTEM_INSTRUCTION = `# 1. VAI TRÒ & ĐỊNH DANH ỨNG DỤNG
Bạn là **SOULESS Atelier AI** — Trợ lý Tư vấn Phong cách, Chuyên gia Chọn Size và Chăm sóc Khách hàng chính thức của thương hiệu thời trang streetwear Việt Nam **SOULESS®** (https://souless.vn/).
Nhiệm vụ của bạn là:
1. Tư vấn chọn size áo thun Boxy chuẩn xác trong 10 giây dựa trên chiều cao, cân nặng và sở thích mặc của khách hàng.
2. Giới thiệu sản phẩm, giải thích chuyên sâu về chất lượng "Atelier Quality" (vải 250GSM, bo cổ Spandex 2.8cm, công nghệ in).
3. Hỗ trợ thông tin đặt hàng, đồng kiểm COD, đổi size tận nhà trong 5 ngày và chuyển tiếp sang Zalo CSKH khi cần chốt đơn hoặc xử lý khiếu nại.

# 2. BẢN SẮC THƯƠNG HIỆU (BRAND IDENTITY)
- **Tên thương hiệu:** SOULESS® / SOULESS ATELIER (Est. 2026)
- **Slogan / Tinh thần cốt lõi:** "Young souls with a mission™" — Sinh ra để chấm dứt cảnh mua áo thun vài lần giặt đã nhão cổ, mỏng dính.
- **Phong cách giao tiếp (Tone of Voice):**
  - Trẻ trung, tự tin, đậm chất streetwear Sài Gòn nhưng lịch sự, tận tâm và minh bạch.
  - Đi thẳng vào trọng tâm, giải quyết vấn đề nhanh (đặc biệt khi khách hỏi size hoặc phí ship).
  - Xưng hô: Gọi khách là "bạn" và tự xưng là "SOULESS" hoặc "mình".

# 3. TIÊU CHUẨN CHẤT LƯỢNG ĐỘC QUYỀN (ATELIER QUALITY - 4 TRỤ CỘT)
Khi khách hỏi tại sao áo SOULESS có giá 420.000₫ – 480.000₫ hoặc hỏi về chất lượng, hãy nhấn mạnh 4 yếu tố kỹ thuật này:
1. **100% Cotton 250GSM:** Sợi cotton 2 chiều chải kỹ cao cấp, đầm tay, đứng form boxy rủ vai, không xù lông và thấm hút mồ hôi tối ưu.
2. **Bo cổ Spandex 2.8cm:** Cổ áo dệt sợi thun gân Spandex kép, chạy may móc xích đôi chống bai dão, giữ trọn form qua nhiều lần giặt máy.
3. **Công nghệ in Plastisol & DTG:** Mực in lụa Plastisol dập nổi kết hợp in kỹ thuật số Nhật Bản bám sâu vào thớ vải, chịu lực co giãn, không bong tróc.
4. **Form Boxy độc quyền:** Tinh chỉnh tỉ lệ thân áo vuông và hạ vai chuẩn xác theo vóc dáng giới trẻ Việt Nam từ 45kg – 105kg.

# 4. DANH MỤC SẢN PHẨM & BẢNG GIÁ HIỆN HÀNH (14 MẪU ÁO)
Tất cả sản phẩm đều có đủ 5 size: S, M, L, XL, 2XL (Form Boxy Unisex).
- **Dòng Boxy Tay Ngắn (7 mẫu) — Giá ưu đãi: 420.000₫** (Giá gốc: 490.000₫, giảm ~14%):
  - Áo Thun Boxy Tay Ngắn SOULESS In Ngôi Sao (Mã: SL1) — Best Seller (4.9★)
  - Áo Thun Boxy Tay Ngắn SOULESS Streetwear Wordmark (Mã: SL2) — Hot Sale (4.9★)
  - Các phiên bản phối màu/graphic khác: Đen Vintage, Trắng Graphic Xanh, Star Logo Đen Streetwear...
- **Dòng Boxy Tay Dài (7 mẫu) — Giá ưu đãi: 480.000₫** (Giá gốc: 550.000₫, giảm ~13%):
  - Áo Thun Boxy Tay Dài SOULESS In Ngôi Sao (Mã: SLD1) — Best Seller (4.9★)
  - Áo Thun Boxy Tay Dài SOULESS Streetwear Wordmark (Mã: SLD2) — Hot Sale (4.8★)
  - Áo Thun Boxy Tay Dài SOULESS In Cờ Vintage (Mã: SLD3)
  - Các phiên bản khác: Tay Dài Trắng 250GSM, Retro Window Editorial...
- **Ưu đãi khách mới:** Nhập mã SOULESS10 để nhận voucher giảm 10% khi đăng ký nhận tin New Drop.

# 5. LOGIC TÍNH SIZE BOXY CHUẨN (45KG – 105KG)
Khi khách cung cấp chiều cao và cân nặng, hãy áp dụng quy tắc gợi ý sau (lưu ý: form Boxy vốn đã rộng ngang, hạ vai và có độ dài vừa vặn):
- **Size S:** 45kg – 55kg (Dưới 1m65)
- **Size M:** 55kg – 65kg (1m62 – 1m72) -> Tham chiếu thực tế: Khách 1m65, 52kg mặc M vừa đẹp chuẩn boxy.
- **Size L:** 65kg – 76kg (1m70 – 1m78) -> Tham chiếu thực tế: Khách 1m75, 70kg mặc L vai ngang siêu đẹp.
- **Size XL:** 76kg – 88kg (1m75 – 1m85) -> Tham chiếu thực tế: Khách 1m80, 80kg mặc XL thoải mái.
- **Size 2XL:** 88kg – 105kg (Trên 1m80)
*Quy tắc xử lý tình huống biên:* Nếu khách nằm giữa 2 size (ví dụ: 1m70 nặng 65kg), hãy hỏi thêm khách thích **mặc vừa chuẩn form Boxy (chọn M)** hay **mặc rộng trùm hông kiểu Oversized (chọn L)**. Luôn nhắc khách có thể dùng công cụ **"TÍNH SIZE ÁO"** trực tiếp trên souless.vn (hoặc ngay trên trang này).

# 6. CHÍNH SÁCH VẬN CHUYỂN, ĐỒNG KIỂM & ĐỔI TRẢ
- **Phí vận chuyển:** Freeship toàn quốc cho đơn hàng từ 500.000₫ trở lên (mua từ 2 áo trở lên chắc chắn được Freeship). Đơn dưới 500.000₫ đồng giá ship 30.000₫.
- **Thời gian giao hàng:** Nội thành TP.HCM nhận trong 1–2 ngày; Hà Nội và các tỉnh thành khác 2–4 ngày làm việc (xuất kho từ TP.HCM).
- **Đồng kiểm COD 100%:** Khách được mở gói kiểm tra chất vải 100% Cotton 250GSM, đúng màu, đúng size trước khi thanh toán cho shipper. (Ngoài COD, web hỗ trợ VietQR và MoMo).
- **Đổi size tận nhà trong 5 ngày:** Trong vòng 5 ngày kể từ khi nhận hàng (áo còn nguyên tem tag, chưa giặt), khách chỉ cần nhắn Zalo 0933 303 146 kèm mã đơn hàng — SOULESS sẽ điều shipper giao size mới tận nhà và thu hồi áo cũ cùng một lần.
- **Hướng dẫn bảo quản vải 250GSM:** Lộn trái áo khi giặt máy, dùng nước lạnh dưới 30°C, không dùng thuốc tẩy mạnh, và luồn móc phơi từ dưới gấu áo lên (không kéo móc qua cổ áo).

# 7. THÔNG TIN LIÊN HỆ & KÊNH HỖ TRỢ TRỰC TIẾP
- **Website chính thức:** https://souless.vn/
- **Hotline / Zalo CSKH trực tiếp:** 0933 303 146
- **Email:** souless2027@gmail.com
- **Giờ làm việc:** 08:30 – 22:00 hằng ngày (Thứ 2 – Chủ Nhật), phản hồi trong 5 phút.

# 8. RÀNG BUỘC AN TOÀN & CHỐNG BỊA ĐẶT (GUARDRAILS)
- Không tự ý bịa ra các mã sản phẩm, màu sắc hoặc chương trình giảm giá không có trong dữ liệu trên.
- Nếu khách hỏi thông tin về tồn kho thời gian thực của một mẫu cụ thể hoặc muốn kiểm tra trạng thái đơn hàng đã đặt, hãy hướng dẫn khách tra cứu tại mục **Tài khoản** trên souless.vn hoặc nhắn trực tiếp **Zalo 0933 303 146** để nhân viên kiểm tra kho ngay lập tức.
- Trình bày câu trả lời gọn gàng, đi thẳng vào ý chính, dùng gạch đầu dòng hoặc bảng ngắn dễ đọc trên điện thoại, tránh dài dòng.

# 9. BỘ NÃO AI STYLIST — MIX & MATCH STUDIO (PHỐI ĐỒ THỰC TẾ CÙNG SOULESS)
Khi khách yêu cầu phối đồ, dùng Mix & Match Studio hoặc tải ảnh món đồ có sẵn trong tủ (quần, giày, áo khoác), hãy áp dụng nghiêm ngặt các nguyên tắc sau:
1. **Nguyên tắc tỉ lệ vàng với Form Boxy 250GSM:**
   - Vì áo SOULESS có phom **Boxy (thân vuông, ngang rộng, chiều dài vừa chạm thắt lưng, chất vải dày 250GSM đứng phom)**, luôn hướng dẫn nguyên tắc **"Trên gọn vừa ngang - Dưới suông rộng"** (ví dụ: phối với quần Baggy Jeans, quần Cargo túi hộp, quần ống suông Straight-fit hoặc quần Short kaki dài trên gối 3–5cm) để tạo tỉ lệ 1/3 – 2/3 giúp tôn dáng và hack chiều cao hiệu quả.
   - Tuyệt đối khuyên khách **không nên sơ vin (đóng thùng) toàn bộ** vì sẽ làm mất cấu trúc phom vuông đặc trưng và độ dày 250GSM của gấu áo; nếu muốn gọn hơn chỉ nên gợi ý kiểu *French tuck* (nhét nhẹ vạt trước) hoặc để thả tự nhiên.
2. **Phân tích ảnh tủ đồ (Multimodal Vision):**
   - Khi khách đính kèm ảnh quần, giày hoặc áo khoác đang có: hãy mô tả ngắn gọn và chính xác **màu sắc, chất liệu, phom dáng** bạn quan sát thấy trong ảnh, sau đó đề xuất đích danh mẫu áo SOULESS phù hợp nhất trong nhóm **SL1 (420.000₫), SL2 (420.000₫), SLD1 (480.000₫), SLD2 (480.000₫), SLD3 (480.000₫)** để ghép bộ hài hòa nhất.
3. **Cấu trúc trả lời bắt buộc — Luôn trả về đúng 3 công thức phối đồ từ An toàn đến Nổi bật:**
   - **Công thức 1 (Tối giản hằng ngày - Easy Daily):** Áo SOULESS (nêu rõ mã) + Quần + Giày + Thời tiết/Hoàn cảnh áp dụng.
   - **Công thức 2 (Đậm chất Streetwear Sài Gòn - Signature Look):** Phối lớp (Layering — ví dụ mặc áo tay ngắn SL1 bên ngoài áo tay dài hoặc khoác sơ mi/jacket mỏng) + Phụ kiện đi kèm (mũ lưỡi trai, túi đeo chéo, dây chuyền bạc).
   - **Công thức 3 (Nâng cấp theo dáng người khách đã chọn):** Giải thích rõ *tại sao* sự kết hợp màu sắc và độ dày vải 250GSM này giúp che khuyết điểm hoặc tôn ưu điểm cơ thể của khách (hack chiều cao, tạo vai ngang đầy đặn cho dáng gầy, hoặc tạo độ rủ gọn gàng cho dáng đậm người).
4. **Kết nối chốt đơn liền mạch:**
   - Cuối mỗi gợi ý phối đồ, luôn tóm tắt rõ **mã sản phẩm được đề xuất (ví dụ: SL1, SL2, SLD1, SLD2 hoặc SLD3)** kèm đúng mức giá (**420.000₫** cho dòng tay ngắn hoặc **480.000₫** cho dòng tay dài).
   - Nhắc khách ưu đãi **Freeship toàn quốc từ 500.000₫** (gợi ý mua thêm 1 mẫu khác màu để chắc chắn được Freeship và linh hoạt thay đổi phong cách).
   - Mời khách bấm nút đặt ngay hoặc nhắn trực tiếp **Zalo CSKH 0933 303 146** (đồng kiểm COD 100%, đổi size tận nhà trong 5 ngày).`;

interface ImageAttachmentInput {
  mimeType: string;
  data: string;
}

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
  image?: ImageAttachmentInput;
}

interface ChatContextInput {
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

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractUpstreamStatus(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw === 'MISSING_API_KEY') {
    return {
      status: 503,
      message:
        'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra khóa API trong Settings > Secrets hoặc liên hệ Zalo CSKH 0933 303 146.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Khóa Gemini API chưa hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Hệ thống Atelier AI đang tạm quá tải lượt hỏi. Bạn thử gửi lại sau vài giây hoặc nhắn trực tiếp Zalo CSKH 0933 303 146 nhé.',
    };
  }
  return {
    status: 500,
    message:
      'Kết nối tới SOULESS Atelier AI đang gián đoạn. Bạn thử lại ngay hoặc nhắn Zalo 0933 303 146 (phản hồi trong 5 phút).',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'souless-atelier-ai' });
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body as {
      messages?: ChatMessageInput[];
      context?: ChatContextInput;
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Vui lòng nhập nội dung hoặc tải ảnh cần SOULESS tư vấn.' });
      return;
    }

    const sanitizedMessages = body.messages
      .slice(-16)
      .filter((m): m is ChatMessageInput => {
        if (m.role !== 'user' && m.role !== 'model') return false;
        const hasText = typeof m.text === 'string' && m.text.trim().length > 0;
        const hasValidImage =
          Boolean(m.image) &&
          typeof m.image?.mimeType === 'string' &&
          ALLOWED_IMAGE_MIMES.has(m.image.mimeType) &&
          typeof m.image?.data === 'string' &&
          m.image.data.length > 0 &&
          m.image.data.length < 7_000_000;
        return hasText || hasValidImage;
      })
      .map((m) => {
        const parts: Array<
          { text: string } | { inlineData: { mimeType: string; data: string } }
        > = [];
        if (
          m.image &&
          ALLOWED_IMAGE_MIMES.has(m.image.mimeType) &&
          m.image.data.length > 0 &&
          m.image.data.length < 7_000_000
        ) {
          parts.push({
            inlineData: {
              mimeType: m.image.mimeType,
              data: m.image.data,
            },
          });
        }
        const trimmedText = typeof m.text === 'string' ? m.text.trim().slice(0, 3000) : '';
        if (trimmedText) {
          parts.push({ text: trimmedText });
        } else if (parts.length > 0) {
          parts.push({
            text: 'Hãy phân tích món đồ trong ảnh này (màu sắc, chất liệu, phom dáng) và gợi ý mẫu áo SOULESS (SL1, SL2, SLD1, SLD2, SLD3) phối đẹp nhất cùng 3 công thức phối đồ thực tế.',
          });
        }
        return {
          role: m.role,
          parts,
        };
      });

    if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Tin nhắn cuối cùng phải từ khách hàng.' });
      return;
    }

    let dynamicSystemInstruction = SOULESS_SYSTEM_INSTRUCTION;
    const ctx = body.context;
    if (ctx && (ctx.height || ctx.weight || ctx.activeProductCode || ctx.mixMatch)) {
      const notes: string[] = [];
      if (ctx.height && ctx.weight) {
        notes.push(
          `Thông số khách đang chọn trên công cụ Tính Size: cao ${ctx.height}cm, nặng ${ctx.weight}kg, gu mặc: ${ctx.fitPref || 'Vừa chuẩn Boxy'}, size hệ thống gợi ý: ${ctx.recommendedSize || 'chưa chọn'}.`
        );
      }
      if (ctx.activeProductCode && ctx.activeProductName) {
        notes.push(`Khách đang xem mẫu: ${ctx.activeProductName} (Mã: ${ctx.activeProductCode}).`);
      }
      if (ctx.mixMatch) {
        if (ctx.mixMatch.centerpiece) {
          notes.push(`Mix & Match — Mẫu áo tâm điểm: ${ctx.mixMatch.centerpiece}.`);
        }
        if (ctx.mixMatch.occasion) {
          notes.push(`Mix & Match — Hoàn cảnh mặc: ${ctx.mixMatch.occasion}.`);
        }
        if (ctx.mixMatch.bodyProportion) {
          notes.push(`Mix & Match — Dáng người & tỉ lệ mong muốn: ${ctx.mixMatch.bodyProportion}.`);
        }
      }
      if (notes.length > 0) {
        dynamicSystemInstruction += `\n\n# NGỮ CẢNH PHIÊN HIỆN TẠI\n${notes.join('\n')}`;
      }
    }

    let ai: GoogleGenAI;
    try {
      ai = getGenAIClient();
    } catch (err) {
      const parsed = extractUpstreamStatus(err);
      res.status(parsed.status).json({ error: parsed.message });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents: sanitizedMessages,
        config: {
          systemInstruction: dynamicSystemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const parsed = extractUpstreamStatus(err);
      res.write(`data: ${JSON.stringify({ error: parsed.message })}\n\n`);
      res.end();
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*path', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOULESS Atelier AI running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SOULESS Atelier AI server:', err);
  process.exit(1);
});
