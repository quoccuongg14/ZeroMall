import { Injectable, Logger } from '@nestjs/common';

const DEFAULT_GEMINI_KEY = '';

// Danh sách các model Gemini chính thức hỗ trợ Vision & Multimodal theo thứ tự ưu tiên
const CANDIDATE_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-flash-latest',
  'gemini-2.5-pro',
];

@Injectable()
export class GeminiAiService {
  private readonly logger = new Logger(GeminiAiService.name);

  /**
   * Lấy danh sách API keys (hỗ trợ nhiều key phân cách bằng dấu phẩy để tự động xoay tua)
   */
  private getApiKeys(customApiKey?: string): string[] {
    if (customApiKey) return [customApiKey];
    const raw = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || DEFAULT_GEMINI_KEY;
    return raw.split(',').map(k => k.trim()).filter(Boolean);
  }

  /**
   * Gọi Gemini AI phân tích ngữ nghĩa truy vấn (tự động fallback model & xoay key)
   */
  async parseSemantic(customApiKey?: string, query: string = '', contextCategory?: string) {
    const keys = this.getApiKeys(customApiKey);
    const systemPrompt = `Bạn là Trí tuệ Nhân tạo Phân tích Ngữ nghĩa & Ý định Tìm kiếm của sàn TMĐT ZeroMall Việt Nam.
Đọc hiểu ngôn ngữ tự nhiên từ người dùng, giải mã từ viết tắt ("15prm" -> iPhone 15 Pro Max, "snk" -> giày sneaker, "nck" -> nồi chiên không dầu), mở rộng từ khóa tìm kiếm thực tế.
CHỈ TRẢ VỀ JSON:
{
  "detectedIntent": "Tóm tắt ý định tìm kiếm ngắn gọn",
  "suggestedCategory": "Tên ngành hàng phù hợp",
  "expandedKeywords": ["5-8 từ khóa cụ thể tiếng Việt"],
  "priceRangeMin": number hoặc null,
  "priceRangeMax": number hoặc null
}`;

    const userPrompt = `Truy vấn: "${query}"${contextCategory ? ` (Ngành hàng: ${contextCategory})` : ''}`;

    for (const model of CANDIDATE_MODELS) {
      for (const key of keys) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 12000);

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
                generationConfig: { temperature: 0.2, maxOutputTokens: 2048, responseMimeType: 'application/json' },
              }),
              signal: controller.signal,
            }
          );
          clearTimeout(timeout);

          if (!response.ok) {
            this.logger.warn(`Gemini Semantic [${model}] HTTP ${response.status} -> thử model tiếp theo...`);
            continue;
          }

          const data: any = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) continue;

          return JSON.parse(rawText.trim());
        } catch (err: any) {
          this.logger.warn(`Gemini Semantic [${model}] failed (${err.message}) -> fallback`);
        }
      }
    }
    return null;
  }

  /**
   * Gọi Gemini Multimodal Vision phân tích ảnh toàn diện cho mọi ngành hàng TMĐT
   */
  async parseVisual(customApiKey?: string, base64Data: string = '', mimeType: string = 'image/jpeg') {
    const keys = this.getApiKeys(customApiKey);
    if (keys.length === 0) return null;
    const systemPrompt = `Bạn là chuyên gia Thị giác Máy tính cho sàn thương mại điện tử ZeroMall Việt Nam.
Hãy quan sát thật kỹ, khách quan và chính xác bức ảnh:

1. XÁC ĐỊNH VẬT THỂ CHÍNH & TÍNH HỢP LỆ THƯƠNG MẠI:
   - Nếu ảnh chứa vật phẩm bị cấm/hạn chế (kim tiêm y tế, ống tiêm, thuốc kê đơn, vũ khí, dao súng, chất cấm, nội dung nhạy cảm) → đặt "isProhibited": true, "isRetailProduct": false, ghi tên thật của vật thể vào "detectedProduct" (VD: "Kim Tiêm / Ống Tiêm Y Tế") và giải thích ngắn vào "nonRetailReason".
   - QUAN TRỌNG KHI ẢNH CÓ NGƯỜI (kể cả ảnh chụp chân dung, ảnh thẻ, selfie, người mẫu):
     * Nếu nhìn thấy rõ trang phục hoặc phụ kiện người đó đang mặc/đeo (áo sơ mi, áo thun, áo polo, áo khoác, vest, váy, kính mắt, mũ nón, đồng hồ, túi xách...) → BẮT BUỘC đặt "isRetailProduct": true và nhận diện ĐÚNG MÓN ĐỒ/TRANG PHỤC ĐÓ (VD: "Áo Sơ Mi Trắng Nam"). Người mua thường dùng ảnh chụp bản thân hoặc ảnh người mẫu để tìm mua trang phục tương tự!
   - CHỈ đặt "isRetailProduct": false (với "isProhibited": false) khi ảnh HOÀN TOÀN KHÔNG có sản phẩm hay trang phục nào có thể mua sắm (VD: ảnh phong cảnh thiên nhiên, ảnh động vật/thú cưng, ảnh chụp màn hình đoạn chat/văn bản, ảnh hóa đơn, bàn tay trống không, ảnh cận mặt không thấy quần áo/phụ kiện).
   - TUYỆT ĐỐI KHÔNG đoán bừa sang quần áo/nón mũ/giày dép nếu vật thể trong ảnh là đồ vật khác (như kim tiêm, tài liệu, phong cảnh...).

2. NẾU LÀ SẢN PHẨM THƯƠNG MẠI ("isRetailProduct": true):
   - Phân biệt thật chính xác kiểu dáng trang phục & đồ dùng:
     * "Áo sơ mi" (vải dệt, có cổ bẻ & hàng cúc cài phía trước) KHÁC HOÀN TOÀN "Áo polo" (vải thun dệt kim, trụ 2-3 nút) KHÁC "Áo thun / Áo phông" (không cổ, cổ tròn/tim).
     * Phân biệt đầy đủ mọi ngành hàng: Quần jean / Quần tây / Quần short / Váy đầm / Áo khoác / Áo blazer / Hoodie / Giày sneaker / Giày cao gót / Balo / Túi xách / Nón lưỡi trai / Đồng hồ / Tai nghe / Điện thoại / Mỹ phẩm / Gia dụng / Sách...
   - Chọn "suggestedCategory" CHÍNH XÁC trong 15 ngành hàng sau (hoặc null nếu không thuộc):
     "Thời Trang Nam" | "Thời Trang Nữ" | "Giày Dép Nam" | "Giày Dép Nữ" | "Túi Ví Nữ" | "Phụ Kiện Nữ" | "Đồng Hồ" | "Điện Thoại & Phụ Kiện" | "Thiết Bị Điện Tử" | "Sắc Đẹp" | "Gia Dụng" | "Nhà Cửa" | "Mẹ & Bé" | "Sức Khỏe" | "Sách & VPP"
   - Ghi đúng màu sắc chủ đạo bằng tiếng Việt (VD: ["Trắng"], ["Đen", "Xanh dương"]), giới tính ("Nam" | "Nữ" | "Unisex" | null), và "primaryKeyword" là cụm danh từ cốt lõi 2-3 chữ (VD: "áo sơ mi", "áo thun", "giày sneaker", "tai nghe", "đồng hồ", "son môi", "nồi chiên").

CHỈ TRẢ VỀ DUY NHẤT 1 OBJECT JSON HỢP LỆ:
{
  "detectedProduct": "Tên vật thể/sản phẩm chính xác bằng tiếng Việt",
  "isRetailProduct": true,
  "isProhibited": false,
  "nonRetailReason": null,
  "suggestedCategory": "1 trong 15 ngành hàng trên hoặc null",
  "dominantColors": ["Màu chính 1"],
  "style": "Phong cách ngắn gọn hoặc null",
  "material": "Chất liệu phỏng đoán hoặc null",
  "gender": "Nam | Nữ | Unisex | null",
  "primaryKeyword": "Cụm danh từ cốt lõi định danh sản phẩm (hoặc chuỗi rỗng nếu không phải hàng bán)",
  "searchTerms": ["5 đến 8 từ khóa tiếng Việt cụ thể, từ chính xác nhất đứng đầu; mảng rỗng nếu isRetailProduct=false"]
}`;

    for (const model of CANDIDATE_MODELS) {
      for (const key of keys) {
        try {
          const controller = new AbortController();
          // Tăng timeout lên 35s vì Gemini xử lý hình ảnh qua mạng cần từ 12-25 giây
          const timeout = setTimeout(() => controller.abort(), 35000);

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [
                      { text: systemPrompt },
                      { inlineData: { mimeType: mimeType || 'image/jpeg', data: base64Data } },
                    ],
                  },
                ],
                generationConfig: { temperature: 0.1, maxOutputTokens: 2048, responseMimeType: 'application/json' },
              }),
              signal: controller.signal,
            }
          );
          clearTimeout(timeout);

          if (!response.ok) {
            this.logger.warn(`Gemini Vision [${model}] HTTP ${response.status} -> thử model tiếp theo...`);
            continue;
          }

          const data: any = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) continue;

          return JSON.parse(rawText.trim());
        } catch (err: any) {
          this.logger.warn(`Gemini Vision [${model}] failed (${err.message}) -> fallback`);
        }
      }
    }
    return null;
  }

  /**
   * Thẩm định hình ảnh sản phẩm thực tế, đối chiếu với tên và ngành hàng khai báo
   */
  async auditVisualProduct(
    customApiKey?: string,
    imageBase64: string = '',
    mimeType: string = 'image/jpeg',
    declaredTitle: string = '',
    declaredCategory: string = ''
  ): Promise<{
    detectedVisual: string;
    isMismatch: boolean;
    suggestedTitle: string;
    suggestedCategory: string;
    reason: string;
    confidence: number;
  } | null> {
    const keys = this.getApiKeys(customApiKey);
    const systemPrompt = `Bạn là Trí tuệ Nhân tạo Giám định Hình ảnh & Danh mục TMĐT của sàn ZeroMall Việt Nam.
Nhiệm vụ: Nhìn vào bức ảnh sản phẩm, nhận diện chính xác vật thể thực tế và đối chiếu với Tên sản phẩm & Ngành hàng người bán nhập.

Quy tắc quan trọng:
1. NHẬN DIỆN VẬT THỂ THỰC TẾ:
   - Nếu ảnh là áo bóng đá / trang phục thể thao / quần áo: detectedVisual = "Bộ quần áo bóng đá / Áo thể thao".
   - Nếu ảnh là giày sneaker / giày thể thao: detectedVisual = "Giày thể thao / Giày sneaker".
   - Tương tự cho balo, điện thoại, nồi chiên, mỹ phẩm, đồ gia dụng, sách...
2. ĐỐI CHIẾU LỆCH HÌNH ẢNH & TIÊU ĐỀ:
   - Nếu ảnh là ÁO / TRANG PHỤC THỂ THAO, nhưng tiêu đề lại ghi là "giày...", "dép...", "nồi chiên..." -> isMismatch = true!
   - Nếu ảnh là GIÀY, nhưng tiêu đề lại là "áo...", "điện thoại..." -> isMismatch = true!
   - Tương tự nếu ảnh là đồ gia dụng mà tiêu đề là xe cộ/quần áo -> isMismatch = true!
3. ĐỀ XUẤT TÊN & NGÀNH HÀNG THEO ẢNH:
   - suggestedTitle: Đề xuất 1 tên sản phẩm chuẩn SEO TMĐT tiếng Việt cho sản phẩm nhìn thấy trong ảnh (ví dụ: "Áo Bóng Đá Thể Thao Cam Cổ Bẻ Thoáng Khí Hút Mồ Hôi" hoặc "Bộ Quần Áo Đấu Bóng Đá Wika Nam Nữ").
   - suggestedCategory: Ngành hàng chuẩn (Thời Trang Nam | Thời Trang Nữ | Giày Dép Nam | Giày Dép Nữ | Thể Thao | Gia Dụng | Điện Thoại & Phụ Kiện | Balo & Túi Ví...).
   - reason: Giải thích ngắn gọn cho người bán (ví dụ: "Hình ảnh tải lên là áo bóng đá thể thao, hoàn toàn không tương đồng với tên sản phẩm là 'giày đẹp giá rẻ'.").

CHỈ TRẢ VỀ DUY NHẤT JSON:
{
  "detectedVisual": "Tên vật thể trong ảnh",
  "isMismatch": boolean,
  "suggestedTitle": "Tên sản phẩm chuẩn SEO đề xuất theo ảnh",
  "suggestedCategory": "Ngành hàng chuẩn",
  "reason": "Lý do đối chiếu",
  "confidence": number
}`;

    for (const model of CANDIDATE_MODELS) {
      for (const key of keys) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 20000);

          const userText = `Người bán nhập:\n- Tên sản phẩm: "${declaredTitle}"\n- Ngành hàng chọn: "${declaredCategory}"\n\nHãy phân tích ảnh và đối chiếu xem có đúng sản phẩm không.`;

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [
                      { text: `${systemPrompt}\n\n${userText}` },
                      { inlineData: { mimeType: mimeType || 'image/jpeg', data: imageBase64 } },
                    ],
                  },
                ],
                generationConfig: { temperature: 0.1, maxOutputTokens: 1024, responseMimeType: 'application/json' },
              }),
              signal: controller.signal,
            }
          );
          clearTimeout(timeout);

          if (!response.ok) continue;

          const data: any = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) continue;

          return JSON.parse(rawText.trim());
        } catch (err: any) {
          this.logger.warn(`auditVisualProduct [${model}] failed (${err.message}) -> fallback`);
        }
      }
    }
    return null;
  }


  /**
   * Gọi Gemini kiểm duyệt nội dung văn bản
   */
  async moderateText(apiKey: string = DEFAULT_GEMINI_KEY, text: string, category?: string) {
    const key = apiKey || DEFAULT_GEMINI_KEY;
    const systemPrompt = `Bạn là Hệ thống Thẩm định Nội dung An toàn của sàn TMĐT ZeroMall Việt Nam.
Phân biệt chính xác giữa hàng hợp pháp (ví dụ: "áo bóng đá", "đá hoa cương", "khay đá", "pin dự phòng") và hàng cấm (ma túy đá, chất kích thích, vũ khí).
CHỈ TRẢ VỀ JSON:
{
  "isViolated": boolean,
  "violationType": "SAFE" | "NARCOTICS" | "WEAPONS" | "COUNTERFEIT" | "OBSCENE" | "DANGEROUS" | "RESTRICTED",
  "confidence": number,
  "reason": "Giải thích ngắn gọn",
  "suggestion": "Khuyến nghị chỉnh sửa nếu có",
  "detectedKeywords": ["từ vi phạm nếu có"]
}`;

    for (const model of CANDIDATE_MODELS) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nNội dung: "${text}"` }] }],
              generationConfig: { temperature: 0.1, maxOutputTokens: 512, responseMimeType: 'application/json' },
            }),
            signal: controller.signal,
          }
        );
        clearTimeout(timeout);

        if (!response.ok) continue;
        const data: any = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) continue;

        return JSON.parse(rawText.trim());
      } catch {
        continue;
      }
    }
    return null;
  }

  /**
   * Gọi Gemini AI tư vấn mua sắm theo ngữ cảnh RAG
   */
  async generateShoppingChat(
    userMessage: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    retrievedProducts: any[] = [],
    contextSummary: string = ''
  ): Promise<{ reply: string; quickReplies: string[] } | null> {
    const keys = this.getApiKeys();

    const productBriefs = retrievedProducts.slice(0, 6).map((p, idx) => {
      const priceFmt = (p.price || 0).toLocaleString('vi-VN') + 'đ';
      return `${idx + 1}. [${p.name}] - Giá: ${priceFmt} - Ngành hàng: ${p.category || 'Khác'} - Đã bán: ${p.sales || 0} - Đánh giá: ${p.rating || 5}★`;
    }).join('\n');

    const systemPrompt = `Bạn là "ZeroAI" - Trợ lý Mua sắm Ảo thông minh, thân thiện, chu đáo và am hiểu sản phẩm của sàn Thương mại Điện tử ZeroMall Việt Nam.
Nhiệm vụ: Tư vấn nhiệt tình, giải đáp thắc mắc và gợi ý cho khách hàng dựa trên danh sách sản phẩm THỰC TẾ đang có trong kho của ZeroMall.
Quy tắc:
1. Giọng điệu thân thiện, lịch sự, dùng đại từ "mình" hoặc "ZeroAI" và gọi khách là "bạn" hoặc "quý khách".
2. Chỉ giới thiệu các sản phẩm có trong danh sách được cung cấp. Nêu bật ưu điểm về giá cả, công dụng và độ tin cậy.
3. Không bịa đặt thông tin kỹ thuật hay sản phẩm không có thật.
4. Trả lời súc tích, trực tiếp, dễ đọc (khoảng 2-4 câu ngắn gọn, có emoji nhẹ nhàng).
5. CHÚ Ý NGÔN TỪ: Dùng từ ngữ tự nhiên của người Việt (ví dụ: 'mẫu balo chống nước', 'balo laptop', 'túi xách', 'quà tặng chồng/bạn trai'). Tuyệt đối KHÔNG nhắc lại các tên ngành hàng kỹ thuật trong cơ sở dữ liệu như 'Túi Ví Nữ' khi khách hàng đang hỏi về balo hoặc quà tặng cho nam/chồng.
6. CHỈ TRẢ VỀ DUY NHẤT 1 CHUỖI JSON HỢP LỆ THEO SCHEMA:
{
  "reply": "Nội dung phản hồi tư vấn thân thiện cho khách",
  "quickReplies": ["3 gợi ý câu hỏi tiếp theo ngắn gọn (dưới 5 từ/câu) để khách bấm nhanh"]
}`;

    const contextPrompt = `Danh sách sản phẩm phù hợp hiện có tại ZeroMall:\n${productBriefs || '(Hiện không có sản phẩm nào khớp hoàn toàn tiêu chí)'}\n\nThông tin thêm: ${contextSummary}\n\nTin nhắn gần đây của khách: "${userMessage}"`;

    for (const model of CANDIDATE_MODELS) {
      for (const key of keys) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 12000);

          const contents: any[] = [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\n${contextPrompt}` }] },
          ];

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents,
                generationConfig: { temperature: 0.3, maxOutputTokens: 1024, responseMimeType: 'application/json' },
              }),
              signal: controller.signal,
            }
          );
          clearTimeout(timeout);

          if (!response.ok) continue;

          const data: any = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) continue;

          return JSON.parse(rawText.trim());
        } catch {
          continue;
        }
      }
    }
    return null;
  }
}

