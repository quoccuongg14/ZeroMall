import { Injectable, Logger } from '@nestjs/common';

export interface LocalParsedIntent {
  normalizedQuery: string;
  expandedKeywords: string[];
  detectedIntent: string;
  suggestedCategory: string;
  priceRangeMin?: number;
  priceRangeMax?: number;
}

// Bảng viết tắt & thuật ngữ TMĐT tiếng Việt có sẵn (0ms)
const READY_MADE_ABBREVIATIONS: Record<string, { keywords: string[]; category: string; intent: string }> = {
  // Điện thoại & Công nghệ
  '15prm': { keywords: ['iPhone 15 Pro Max', 'apple iphone 15 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 15 Pro Max' },
  '15pm': { keywords: ['iPhone 15 Pro Max', 'apple iphone 15 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 15 Pro Max' },
  '15promax': { keywords: ['iPhone 15 Pro Max', 'apple iphone 15 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 15 Pro Max' },
  '16prm': { keywords: ['iPhone 16 Pro Max', 'apple iphone 16 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 16 Pro Max' },
  '16pm': { keywords: ['iPhone 16 Pro Max', 'apple iphone 16 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 16 Pro Max' },
  '14prm': { keywords: ['iPhone 14 Pro Max', 'apple iphone 14 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 14 Pro Max' },
  '14pm': { keywords: ['iPhone 14 Pro Max', 'apple iphone 14 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 14 Pro Max' },
  '13prm': { keywords: ['iPhone 13 Pro Max', 'apple iphone 13 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 13 Pro Max' },
  '12prm': { keywords: ['iPhone 12 Pro Max', 'apple iphone 12 pro max'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm iPhone 12 Pro Max' },
  'ip': { keywords: ['iPhone', 'điện thoại apple'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm điện thoại iPhone' },
  'iphone': { keywords: ['iPhone', 'điện thoại apple'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm điện thoại iPhone' },
  'ss': { keywords: ['Samsung Galaxy', 'điện thoại samsung'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm điện thoại Samsung' },
  's24u': { keywords: ['Samsung Galaxy S24 Ultra', 'samsung s24 ultra'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm Samsung Galaxy S24 Ultra' },
  's23u': { keywords: ['Samsung Galaxy S23 Ultra', 'samsung s23 ultra'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm Samsung Galaxy S23 Ultra' },
  'dt': { keywords: ['điện thoại', 'smartphone'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm điện thoại di động' },
  'đt': { keywords: ['điện thoại', 'smartphone'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm điện thoại di động' },
  'dtdd': { keywords: ['điện thoại di động', 'smartphone'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm điện thoại di động' },

  // Máy tính & Phụ kiện
  'mbp': { keywords: ['MacBook Pro', 'laptop apple macbook pro'], category: 'Laptop & Máy Tính', intent: 'Tìm kiếm MacBook Pro' },
  'mba': { keywords: ['MacBook Air', 'laptop apple macbook air'], category: 'Laptop & Máy Tính', intent: 'Tìm kiếm MacBook Air' },
  'macbook': { keywords: ['MacBook', 'laptop apple macbook'], category: 'Laptop & Máy Tính', intent: 'Tìm kiếm MacBook' },
  'lap': { keywords: ['laptop', 'máy tính xách tay'], category: 'Laptop & Máy Tính', intent: 'Tìm kiếm laptop' },
  'laptop': { keywords: ['laptop', 'máy tính xách tay'], category: 'Laptop & Máy Tính', intent: 'Tìm kiếm laptop' },
  'pc': { keywords: ['máy tính để bàn', 'PC desktop'], category: 'Laptop & Máy Tính', intent: 'Tìm kiếm máy tính để bàn' },
  'bpck': { keywords: ['bàn phím cơ', 'bàn phím gaming'], category: 'Thiết Bị Điện Tử', intent: 'Tìm kiếm bàn phím cơ' },
  'phim co': { keywords: ['bàn phím cơ', 'mechanical keyboard'], category: 'Thiết Bị Điện Tử', intent: 'Tìm kiếm bàn phím cơ' },
  'corsair': { keywords: ['Corsair', 'bàn phím corsair'], category: 'Thiết Bị Điện Tử', intent: 'Tìm kiếm sản phẩm Corsair' },

  // Âm thanh
  'tn': { keywords: ['tai nghe', 'headphone', 'earphone'], category: 'Thiết Bị Điện Tử', intent: 'Tìm kiếm tai nghe' },
  'tws': { keywords: ['tai nghe không dây', 'earbuds bluetooth'], category: 'Thiết Bị Điện Tử', intent: 'Tìm kiếm tai nghe true wireless' },
  'airpods': { keywords: ['AirPods', 'tai nghe apple airpods'], category: 'Thiết Bị Điện Tử', intent: 'Tìm kiếm AirPods' },

  // Giày dép & Thời trang & Esports
  'hle': { keywords: ['HLE', 'Hanwha Life Esports', 'Gumayusi'], category: 'Thể Thao', intent: 'Tìm kiếm vật phẩm Hanwha Life Esports' },
  'gumayusi': { keywords: ['Gumayusi', 'HLE Gumayusi Fanmeeting'], category: 'Thể Thao', intent: 'Tìm kiếm sản phẩm Gumayusi Fanmeeting' },
  'snk': { keywords: ['giày sneaker', 'giày thể thao', 'sneaker'], category: 'Giày Dép Nam', intent: 'Tìm kiếm giày sneaker thể thao' },
  'giay snk': { keywords: ['giày sneaker', 'giày thể thao', 'sneaker'], category: 'Giày Dép Nam', intent: 'Tìm kiếm giày sneaker thể thao' },
  'sneaker': { keywords: ['giày sneaker', 'giày thể thao'], category: 'Giày Dép Nam', intent: 'Tìm kiếm giày sneaker' },
  'mwc': { keywords: ['dép mwc', 'giày mwc', 'dép nam'], category: 'Thời Trang Nam', intent: 'Tìm kiếm sản phẩm MWC' },
  'dep': { keywords: ['dép', 'dép quai ngang', 'sandal'], category: 'Giày Dép Nam', intent: 'Tìm kiếm dép' },
  'hoodie': { keywords: ['áo hoodie', 'áo nỉ có mũ'], category: 'Thời Trang Nam', intent: 'Tìm kiếm áo hoodie' },
  'bomber': { keywords: ['áo bomber', 'áo khoác bomber'], category: 'Thời Trang Nam', intent: 'Tìm kiếm áo bomber' },
  'vay': { keywords: ['váy', 'chân váy', 'váy xòe'], category: 'Thời Trang Nữ', intent: 'Tìm kiếm váy nữ' },
  'dam': { keywords: ['đầm', 'váy đầm công chúa'], category: 'Thời Trang Nữ', intent: 'Tìm kiếm đầm nữ' },

  // Balo & Túi ví & Phụ kiện
  'balo': { keywords: ['balo', 'ba lô', 'cặp', 'balo học sinh', 'balo laptop', 'balo thời trang'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm balo / cặp sách' },
  'ba lo': { keywords: ['balo', 'ba lô', 'cặp', 'balo học sinh', 'balo laptop', 'balo thời trang'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm balo / cặp sách' },
  'cap': { keywords: ['cặp', 'balo', 'ba lô', 'cặp sách', 'cặp học sinh', 'túi xách'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm cặp sách / balo' },
  'cặp': { keywords: ['cặp', 'balo', 'ba lô', 'cặp sách', 'cặp học sinh', 'túi xách'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm cặp sách / balo' },
  'tui': { keywords: ['túi', 'túi xách', 'túi đeo chéo', 'túi ví'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm túi xách' },
  'túi': { keywords: ['túi', 'túi xách', 'túi đeo chéo', 'túi ví'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm túi xách' },
  'vi': { keywords: ['ví', 'bóp', 'ví tiền', 'ví nam', 'ví nữ'], category: 'Túi Ví Nữ', intent: 'Tìm kiếm ví tiền' },
  'non': { keywords: ['nón', 'mũ', 'nón lưỡi trai', 'mũ lưỡi trai'], category: 'Phụ Kiện Nữ', intent: 'Tìm kiếm nón mũ' },
  'nón': { keywords: ['nón', 'mũ', 'nón lưỡi trai', 'mũ lưỡi trai'], category: 'Phụ Kiện Nữ', intent: 'Tìm kiếm nón mũ' },
  'mu': { keywords: ['mũ', 'nón', 'nón lưỡi trai', 'mũ lưỡi trai'], category: 'Phụ Kiện Nữ', intent: 'Tìm kiếm nón mũ' },
  'mũ': { keywords: ['mũ', 'nón', 'nón lưỡi trai', 'mũ lưỡi trai'], category: 'Phụ Kiện Nữ', intent: 'Tìm kiếm nón mũ' },

  // Đồ gia dụng & Nhà cửa
  'nck': { keywords: ['nồi chiên không dầu', 'air fryer'], category: 'Gia Dụng', intent: 'Tìm kiếm nồi chiên không dầu' },
  'nckhd': { keywords: ['nồi chiên không dầu', 'air fryer'], category: 'Gia Dụng', intent: 'Tìm kiếm nồi chiên không dầu' },
  'noi chien': { keywords: ['nồi chiên không dầu', 'nồi chiên điện tử'], category: 'Gia Dụng', intent: 'Tìm kiếm nồi chiên không dầu' },
  'mxst': { keywords: ['máy xay sinh tố', 'máy xay đa năng'], category: 'Gia Dụng', intent: 'Tìm kiếm máy xay sinh tố' },
  'may xay': { keywords: ['máy xay sinh tố', 'máy xay cầm tay'], category: 'Gia Dụng', intent: 'Tìm kiếm máy xay' },
  'bgh': { keywords: ['bình giữ nhiệt', 'bình nước inox'], category: 'Nhà Cửa', intent: 'Tìm kiếm bình giữ nhiệt' },
  'binh nuoc': { keywords: ['bình nước', 'bình giữ nhiệt', 'ly giữ nhiệt'], category: 'Nhà Cửa', intent: 'Tìm kiếm bình nước' },
  'binh giu nhiet': { keywords: ['bình giữ nhiệt', 'bình nước inox', 'ly giữ nhiệt'], category: 'Nhà Cửa', intent: 'Tìm kiếm bình giữ nhiệt' },
  'bat dia': { keywords: ['bát đĩa', 'bộ bát đĩa sứ', 'chén dĩa'], category: 'Nhà Cửa', intent: 'Tìm kiếm bát đĩa' },
  'ke bep': { keywords: ['kệ đồ nhà bếp', 'kệ để đồ 3 tầng', 'kệ gia vị'], category: 'Nhà Cửa', intent: 'Tìm kiếm kệ nhà bếp' },
  'ghe': { keywords: ['ghế', 'ghế làm việc', 'ghế tựa'], category: 'Nhà Cửa', intent: 'Tìm kiếm ghế' },
  'sach': { keywords: ['sách', 'sách giáo khoa'], category: 'Nhà Cửa', intent: 'Tìm kiếm sách' },
  'op': { keywords: ['ốp lưng điện thoại', 'case điện thoại'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm ốp lưng' },
  'op lung': { keywords: ['ốp lưng điện thoại', 'case điện thoại'], category: 'Điện Thoại & Phụ Kiện', intent: 'Tìm kiếm ốp lưng' },
};

// Chuẩn hóa lỗi chính tả thông dụng
const COMMON_TYPOS: Record<string, string> = {
  'promax': 'pro max',
  'prmax': 'pro max',
  'prm': 'pro max',
  'prom': 'pro max',
  'macbookpro': 'macbook pro',
  'macbookair': 'macbook air',
  'aothun': 'áo thun',
  'aosomi': 'áo sơ mi',
  'quanjean': 'quần jeans',
  'giaythethao': 'giày thể thao',
  'tuidep': 'túi đẹp',
};

@Injectable()
export class LocalAiService {
  private readonly logger = new Logger(LocalAiService.name);
  private readonly ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://host.docker.internal:11434';
  private readonly groqApiKey = (process.env.GROQ_API_KEY || '').trim();
  private readonly groqUrl = 'https://api.groq.com/openai/v1/chat/completions';

  private extractJsonObject(raw: string): any | null {
    const cleaned = (raw || '')
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    if (!cleaned) return null;
    try {
      return JSON.parse(cleaned);
    } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start !== -1 && end > start) {
        try {
          return JSON.parse(cleaned.slice(start, end + 1));
        } catch {
          return null;
        }
      }
      return null;
    }
  }

  private getGroqModelChain(): string[] {
    const primary = (process.env.GROQ_CHAT_MODEL || 'qwen/qwen3.8-27b').trim();
    const fallbacks = (process.env.GROQ_FALLBACK_MODELS || 'openai/gpt-oss-120b,openai/gpt-oss-20b')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set([primary, ...fallbacks]));
  }

  private async callGroqChat(
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    opts: { temperature: number; maxTokens: number; timeoutMs?: number; jsonMode?: boolean },
  ): Promise<{ content: string; model: string } | null> {
    if (!this.groqApiKey) return null;

    const models = this.getGroqModelChain();
    for (const model of models) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 12000);
        const isQwen3 = model.startsWith('qwen/qwen3');
        const isGptOss = model.includes('gpt-oss');

        const payload: any = {
          model,
          messages,
          temperature: opts.temperature,
          max_completion_tokens: isGptOss ? Math.max(opts.maxTokens, 520) : opts.maxTokens,
        };

        if (isQwen3) {
          payload.reasoning_effort = 'none';
          if (opts.jsonMode) {
            payload.response_format = { type: 'json_object' };
          }
        } else if (isGptOss) {
          payload.reasoning_effort = 'low';
        } else if (opts.jsonMode) {
          payload.response_format = { type: 'json_object' };
        }

        const res = await fetch(this.groqUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.groqApiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'ZeroMall/1.0',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          this.logger.warn(`Groq [${model}] HTTP ${res.status}: ${errText.slice(0, 160)}`);
          continue;
        }

        const data: any = await res.json();
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === 'string' && content.trim()) {
          return { content: content.trim(), model };
        }
      } catch (e: any) {
        this.logger.warn(`Groq [${model}] failed: ${e.message}`);
      }
    }
    return null;
  }

  /**
   * Phân tích ý định & chuẩn hóa từ khóa cục bộ (Local NLP sẵn có, 0ms)
   */
  parseQuery(rawQuery: string): LocalParsedIntent {
    const original = (rawQuery || '').trim();
    let q = original
      .toLowerCase()
      .replace(/[đĐ]/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s+]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // 1. Sửa lỗi chính tả cơ bản
    for (const [typo, correct] of Object.entries(COMMON_TYPOS)) {
      if (q.includes(typo)) {
        q = q.replace(new RegExp(typo, 'g'), correct);
      }
    }

    const expandedKeywords: string[] = [];
    let detectedIntent = `Tìm kiếm sản phẩm liên quan đến "${original}"`;
    let suggestedCategory = 'Tất cả danh mục';
    let priceRangeMin: number | undefined;
    let priceRangeMax: number | undefined;

    // 2. Tra cứu cụm từ viết tắt từ điển TMĐT
    const tokens = q.split(' ');
    for (let i = tokens.length; i >= 1; i--) {
      for (let start = 0; start <= tokens.length - i; start++) {
        const phrase = tokens.slice(start, start + i).join(' ');
        if (READY_MADE_ABBREVIATIONS[phrase]) {
          const matched = READY_MADE_ABBREVIATIONS[phrase];
          expandedKeywords.push(...matched.keywords);
          detectedIntent = matched.intent;
          suggestedCategory = matched.category;
        }
      }
    }

    // Tra cứu chuỗi dính liền (ví dụ "15prm")
    const qNoSpace = q.replace(/\s/g, '');
    if (READY_MADE_ABBREVIATIONS[qNoSpace]) {
      const matched = READY_MADE_ABBREVIATIONS[qNoSpace];
      expandedKeywords.push(...matched.keywords);
      detectedIntent = matched.intent;
      suggestedCategory = matched.category;
    }

    // 3. Trích xuất khoảng giá
    const priceMaxMatch = q.match(/(?:duoi|dưới)\s+(\d+)\s*(k|trieu|triệu|tr|nghin|nghìn)?/i);
    if (priceMaxMatch) {
      const num = parseInt(priceMaxMatch[1], 10);
      const unit = (priceMaxMatch[2] || '').toLowerCase();
      if (unit === 'k' || unit === 'nghin' || unit === 'nghìn') priceRangeMax = num * 1000;
      else if (unit === 'trieu' || unit === 'triệu' || unit === 'tr') priceRangeMax = num * 1_000_000;
      else if (num > 1000) priceRangeMax = num;
      else priceRangeMax = num * 1000;
    }

    // 4. Nhận diện danh mục nếu chưa có
    if (suggestedCategory === 'Tất cả danh mục') {
      if (/dien thoai|smartphone|iphone|samsung|apple|xiaomi|oppo/.test(q))
        suggestedCategory = 'Điện Thoại & Phụ Kiện';
      else if (/laptop|macbook|may tinh|pc|dell|hp|asus|lenovo/.test(q))
        suggestedCategory = 'Laptop & Máy Tính';
      else if (/tai nghe|airpods|earbuds|loa|bluetooth|phim co/.test(q))
        suggestedCategory = 'Thiết Bị Điện Tử';
      else if (/quan|ao|vay|dam|giay|dep|non/.test(q) && /nu|gai|women/.test(q))
        suggestedCategory = 'Thời Trang Nữ';
      else if (/quan|ao|giay|dep|sneaker|hoodie|bomber|polo|hle|esports/.test(q))
        suggestedCategory = 'Thời Trang Nam';
      else if (/noi chien|may xay|noi com|may giat|tu lanh|bep/.test(q))
        suggestedCategory = 'Gia Dụng';
      else if (/binh giu nhiet|ke|bat dia|noi|chao/.test(q))
        suggestedCategory = 'Nhà Cửa';
    }

    // 5. Tổng hợp từ khóa tìm kiếm (Loại bỏ từ dừng)
    const STOPWORDS = new Set(['va', 'cho', 'de', 'cua', 'la', 'tren', 'trong', 'cac', 'co', 'khong', 'voi', 'tu', 'toi', 'muon', 'tim']);
    const meaningfulTokens = q.split(' ').filter(t => t.length >= 2 && !STOPWORDS.has(t));

    expandedKeywords.unshift(original);
    expandedKeywords.push(...meaningfulTokens);

    const dedupedKeywords = [...new Set(expandedKeywords.filter(k => k && k.length >= 1))];

    return {
      normalizedQuery: q,
      expandedKeywords: dedupedKeywords.slice(0, 10),
      detectedIntent,
      suggestedCategory,
      priceRangeMin,
      priceRangeMax,
    };
  }

  /**
   * Gọi mô hình Ollama Qwen2.5 để phân tích ngữ nghĩa nâng cao (Fallback khi Gemini hết quota)
   */
  async parseSemanticWithOllama(rawQuery: string): Promise<Partial<LocalParsedIntent> | null> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);

      const prompt = `Bạn là trợ lý tìm kiếm TMĐT ZeroMall. Phân tích cụm từ: "${rawQuery}".
Trả về duy nhất JSON hợp lệ:
{
  "detectedIntent": "Ý định tìm kiếm bằng tiếng Việt",
  "suggestedCategory": "Ngành hàng phù hợp",
  "expandedKeywords": ["3 đến 6 từ khóa tìm kiếm cụ thể tiếng Việt"]
}`;

      const res = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen2.5:1.5b',
          prompt,
          format: 'json',
          stream: false,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data: any = await res.json();
        const parsed = JSON.parse(data.response);
        return {
          detectedIntent: parsed.detectedIntent || parsed.intent,
          suggestedCategory: parsed.suggestedCategory || parsed.category,
          expandedKeywords: parsed.expandedKeywords || parsed.keywords || [],
        };
      }
    } catch {
      // Bỏ qua nếu Ollama bận hoặc chưa tải xong
    }
    return null;
  }

  /**
   * Gọi Groq Multimodal Vision (Llama 4 Scout / Maverick) để nhận diện chính xác mọi loại ảnh
   * và phân biệt vật phẩm không kinh doanh / hạn chế trước khi truy vấn sàn.
   */
  async parseVisualWithGroq(
    base64Image: string,
    mimeType: string = 'image/jpeg',
  ): Promise<{
    detectedProduct: string;
    isRetailProduct: boolean;
    isProhibited: boolean;
    nonRetailReason?: string | null;
    suggestedCategory?: string;
    dominantColors: string[];
    style?: string;
    material?: string;
    gender?: string;
    primaryKeyword?: string;
    searchTerms: string[];
  } | null> {
    if (!this.groqApiKey || !base64Image) return null;

    const visionModels = Array.from(
      new Set([
        (process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct').trim(),
        'meta-llama/llama-4-maverick-17b-128e-instruct',
      ].filter(Boolean)),
    );

    const prompt = `Bạn là chuyên gia Thị giác Máy tính cho sàn thương mại điện tử ZeroMall Việt Nam.
Hãy quan sát thật kỹ, khách quan và chính xác bức ảnh:

1. XÁC ĐỊNH VẬT THỂ CHÍNH & TÍNH HỢP LỆ THƯƠNG MẠI:
   - Nếu ảnh chứa vật phẩm bị cấm/hạn chế (kim tiêm y tế, ống tiêm, thuốc kê đơn, vũ khí, dao súng, chất cấm, nội dung nhạy cảm) → đặt "isProhibited": true, "isRetailProduct": false, ghi tên thật của vật thể vào "detectedProduct" (VD: "Kim Tiêm / Ống Tiêm Y Tế") và giải thích ngắn tiếng Việt vào "nonRetailReason".
   - Nếu ảnh KHÔNG chứa sản phẩm mua sắm rõ ràng (phong cảnh, thú cưng, giấy tờ/CMND/CCCD, ảnh chụp màn hình văn bản, meme, bàn tay trống không...) → đặt "isRetailProduct": false, "isProhibited": false, ghi mô tả trung thực vào "detectedProduct" và "nonRetailReason".
   - TUYỆT ĐỐI KHÔNG đoán bừa sang quần áo/mũ nón/phụ kiện nếu ảnh không phải sản phẩm đó!

2. NẾU LÀ SẢN PHẨM THƯƠNG MẠI ("isRetailProduct": true):
   - Nếu là người/ảnh thẻ/chân dung đang mặc trang phục → nhận diện CHÍNH XÁC loại trang phục nổi bật nhất:
     * Phân biệt rõ: "Áo sơ mi" (vải dệt, có cổ bẻ & hàng cúc cài phía trước) KHÁC HOÀN TOÀN "Áo polo" (vải thun dệt kim, trụ 2-3 nút) KHÁC "Áo thun / Áo phông" (không cổ, cổ tròn/tim).
     * Phân biệt rõ: Quần jean / Quần tây / Quần short / Váy đầm / Áo khoác / Áo blazer / Hoodie / Giày sneaker / Giày cao gót / Balo / Túi xách / Nón lưỡi trai / Đồng hồ / Tai nghe / Điện thoại / Mỹ phẩm / Gia dụng / Sách...
   - Chọn "suggestedCategory" CHÍNH XÁC trong 15 ngành hàng sau (hoặc null nếu không thuộc):
     "Thời Trang Nam" | "Thời Trang Nữ" | "Giày Dép Nam" | "Giày Dép Nữ" | "Túi Ví Nữ" | "Phụ Kiện Nữ" | "Đồng Hồ" | "Điện Thoại & Phụ Kiện" | "Thiết Bị Điện Tử" | "Sắc Đẹp" | "Gia Dụng" | "Nhà Cửa" | "Mẹ & Bé" | "Sức Khỏe" | "Sách & VPP"
   - Ghi đúng màu sắc chủ đạo bằng tiếng Việt (VD: ["Trắng"], ["Đen"]), giới tính ("Nam" | "Nữ" | "Unisex" | null), và "primaryKeyword" là cụm danh từ cốt lõi 2-3 chữ (VD: "áo sơ mi", "áo thun", "giày sneaker", "tai nghe", "đồng hồ").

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

    for (const model of visionModels) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);

        const res = await fetch(this.groqUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.groqApiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: prompt },
                  {
                    type: 'image_url',
                    image_url: { url: `data:${mimeType || 'image/jpeg'};base64,${base64Image}` },
                  },
                ],
              },
            ],
            temperature: 0.1,
            max_tokens: 700,
            response_format: { type: 'json_object' },
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) {
          this.logger.warn(`Groq Vision [${model}] HTTP ${res.status}`);
          continue;
        }

        const data: any = await res.json();
        const rawText = data?.choices?.[0]?.message?.content || '';
        const parsed = this.extractJsonObject(rawText);
        if (!parsed || !parsed.detectedProduct) continue;

        const isProhibited = Boolean(parsed.isProhibited);
        const isRetailProduct = isProhibited ? false : parsed.isRetailProduct !== false;
        const dominantColors = Array.isArray(parsed.dominantColors)
          ? parsed.dominantColors.map((c: any) => String(c || '').trim()).filter(Boolean)
          : [];
        const searchTerms = isRetailProduct && Array.isArray(parsed.searchTerms)
          ? parsed.searchTerms.map((t: any) => String(t || '').trim()).filter(Boolean)
          : [];

        this.logger.log(
          `✅ Groq Vision [${model}] -> "${parsed.detectedProduct}" (retail=${isRetailProduct}, prohibited=${isProhibited}, cat=${parsed.suggestedCategory || 'none'})`,
        );

        return {
          detectedProduct: String(parsed.detectedProduct).trim(),
          isRetailProduct,
          isProhibited,
          nonRetailReason: parsed.nonRetailReason ? String(parsed.nonRetailReason).trim() : null,
          suggestedCategory: parsed.suggestedCategory && parsed.suggestedCategory !== 'null'
            ? String(parsed.suggestedCategory).trim()
            : undefined,
          dominantColors,
          style: parsed.style && parsed.style !== 'null' ? String(parsed.style).trim() : undefined,
          material: parsed.material && parsed.material !== 'null' ? String(parsed.material).trim() : undefined,
          gender: parsed.gender && parsed.gender !== 'null' ? String(parsed.gender).trim() : undefined,
          primaryKeyword: parsed.primaryKeyword ? String(parsed.primaryKeyword).trim() : undefined,
          searchTerms,
        };
      } catch (err: any) {
        this.logger.warn(`Groq Vision [${model}] error: ${err.message}`);
      }
    }

    return null;
  }

  /**
   * Gọi mô hình Ollama Vision Local để phân tích hình ảnh
   * Ưu tiên: minicpm-v:latest (nhận diện vật thể, OCR, trang phục chi tiết) → moondream (fallback)
   * Sau đó dùng Qwen2.5:1.5b để trích xuất chuẩn cấu trúc tiếng Việt cho e-commerce TMĐT
   */
  async parseVisualWithMoondream(base64Image: string): Promise<{
    detectedProduct: string;
    searchTerms: string[];
    suggestedCategory?: string;
    dominantColors?: string[];
  } | null> {
    const visionModels = [
      {
        model: 'minicpm-v:latest',
        prompt: `Look at this product photo carefully and focus on the PRIMARY / MAIN product highlighted in the image (e.g., if a model showcases jeans/trousers occupying the center, the primary product is jeans/trousers, NOT small shoes at the bottom edge):
1. What is the PRIMARY product/clothing type (e.g. wide-leg jeans, baggy trousers, cargo pants, jogger pants, dress shirt, jacket, t-shirt, dress, sneakers, backpack, cap, etc.)? State it clearly in the FIRST sentence.
2. Color, fit/cut, material, patterns (e.g. dark black denim, light wash blue, wide-leg, slim fit, long sleeves).
3. Any visible brand, text or product code printed on the banner/label (e.g. 20WE, SR02, Nike, Adidas).
Answer concisely in 2-3 sentences.`,
        timeout: 18000,
      },
      {
        model: 'moondream:latest',
        prompt: `Describe what product is in this image: item type, color, material, patterns. Answer in 2 short sentences.`,
        timeout: 10000,
      },
    ];

    let rawDescription = '';
    let usedVisionModel = '';

    for (const vm of visionModels) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), vm.timeout);

        const res = await fetch(`${this.ollamaUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: vm.model,
            prompt: vm.prompt,
            images: [base64Image],
            stream: false,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.ok) {
          const data: any = await res.json();
          const text = (data.response || '').trim();
          if (text && text.length > 5 && !/สมิการง|รับมาย/.test(text)) {
            rawDescription = text;
            usedVisionModel = vm.model;
            this.logger.log(`✅ Ollama Vision [${vm.model}] → ${text.substring(0, 120)}...`);
            break;
          }
        }
      } catch (err: any) {
        this.logger.warn(`Ollama Vision [${vm.model}] failed: ${err.message}`);
      }
    }

    if (!rawDescription) return null;

    const descLower = rawDescription.toLowerCase();
    // Ưu tiên phân tích câu đầu tiên (chủ thể chính của ảnh) để tránh bị phụ kiện/giày ở mép ảnh trong câu 2 lấn át!
    const firstSentence = descLower.split(/[.!?\n]/)[0] || descLower;

    const matchCategoryRules = (targetText: string) => {
      let product = '';
      let cat = '';
      let kws: string[] = [];

      if (/\bsuit\b|blazer|tuxedo|\bvest\b|formal attire|bộ suit|áo vest|áo blazer/i.test(targetText)) {
        product = 'Áo Blazer Nam Phong Cách Hàn Quốc';
        cat = 'Thời Trang Nam';
        kws = ['áo blazer', 'blazer', 'áo blazer nam', 'áo vest', 'bộ suit'];
      } else if (/wide-leg|baggy|jeans?|denim pants|trousers|cargo pants|jogger|chinos|slacks|quần/i.test(targetText)) {
        const isJean = /jeans?|denim/i.test(targetText);
        const isJogger = /jogger/i.test(targetText);
        const isCargo = /cargo/i.test(targetText);
        const isWide = /wide-leg|wide leg|baggy|loose/i.test(targetText);
        product = isJean
          ? (isWide ? 'Quần Jean Ống Rộng Dáng Suông' : 'Quần Jean Denim Thời Trang')
          : isJogger
            ? 'Quần Jogger Thể Thao'
            : isCargo
              ? 'Quần Cargo Túi Hộp'
              : (isWide ? 'Quần Ống Rộng Dáng Suông' : 'Quần Dài Thời Trang');
        cat = /\bwomen\b|\bfemale\b|\bladies\b|\bnữ\b/i.test(descLower) ? 'Thời Trang Nữ' : 'Thời Trang Nam';
        kws = [
          isJean ? 'quần jean' : 'quần',
          ...(isWide ? ['quần ống rộng', 'quần ống suông', 'baggy'] : []),
          ...(isJogger ? ['quần jogger'] : []),
          ...(isCargo ? ['quần cargo'] : []),
          ...(isJean ? ['quần bò', 'denim'] : ['quần dài', 'quần tây']),
        ];
      } else if (/two-piece|sport|jersey|football|soccer|cycling|athletic|bóng đá|áo đá bóng|đồ thể thao|quần áo thể thao|áo đấu|\bwika\b|\brider\b/i.test(targetText) || (/\bkit\b/i.test(targetText) && /sport|riding|wika|cam|bóng/i.test(targetText))) {
        product = 'Bộ Quần Áo Thể Thao Nam';
        cat = 'Thể Thao';
        kws = ['quần áo thể thao', 'đồ thể thao', 'áo thể thao', 'bộ thể thao'];
      } else if (/denim shirt|button-down|dress shirt|sơ mi|collared shirt|oxford/i.test(targetText)) {
        product = 'Áo Sơ Mi Nam Tay Dài';
        cat = 'Thời Trang Nam';
        kws = ['áo sơ mi', 'sơ mi', 'áo sơ mi nam', 'áo sơ mi dài tay'];
      } else if (/polo/i.test(targetText)) {
        product = 'Áo Polo Nam Thể Thao';
        cat = 'Thời Trang Nam';
        kws = ['áo polo', 'polo', 'áo thun polo', 'áo polo thể thao'];
      } else if (/t-shirt|tshirt|\btee\b|áo thun|áo phông/i.test(targetText)) {
        product = 'Áo Thun Nam Cổ Tròn';
        cat = 'Thời Trang Nam';
        kws = ['áo thun', 'áo phông', 'áo thun nam', 'áo thun thể thao'];
      } else if (/hoodie|sweatshirt/i.test(targetText)) {
        product = 'Áo Hoodie Nam Form Rộng';
        cat = 'Thời Trang Nam';
        kws = ['áo hoodie', 'hoodie', 'áo nỉ'];
      } else if (/bomber|windbreaker/i.test(targetText) || (/\bjacket\b|áo khoác/i.test(targetText) && !/\bsuit\b/i.test(targetText))) {
        product = 'Áo Khoác Nam';
        cat = 'Thời Trang Nam';
        kws = ['áo khoác', 'áo bomber', 'áo khoác nam'];
      } else if (/\bshirt\b/i.test(targetText)) {
        if (/white shirt|dress shirt|collared|button-down|button up|oxford|formal|office|sơ mi/i.test(descLower)) {
          product = 'Áo Sơ Mi Nam Tay Dài';
          cat = 'Thời Trang Nam';
          kws = ['áo sơ mi', 'sơ mi', 'áo sơ mi nam'];
        } else {
          product = 'Áo Thun / Áo Thể Thao Nam';
          cat = 'Thời Trang Nam';
          kws = ['áo thun', 'áo thể thao', 'áo nam', 'áo polo thể thao'];
        }
      } else if (/dress|skirt|váy|đầm/i.test(targetText)) {
        product = 'Váy Đầm Nữ Thời Trang';
        cat = 'Thời Trang Nữ';
        kws = ['váy', 'đầm', 'váy nữ'];
      } else if (/high heels?|stiletto|pumps|cao gót/i.test(targetText)) {
        product = 'Giày Cao Gót Nữ';
        cat = 'Giày Dép Nữ';
        kws = ['giày cao gót', 'giày nữ'];
      } else if (/sneaker|running shoe|shoes|giày/i.test(targetText)) {
        product = 'Giày Sneaker Thể Thao';
        cat = 'Giày Dép Nam';
        kws = ['giày thể thao', 'giày sneaker', 'giày nam'];
      } else if (/\b(backpack|balo|ba lô)\b/i.test(targetText)) {
        product = 'Balo Thời Trang Nam Nữ';
        cat = 'Túi Ví Nữ';
        kws = ['balo', 'ba lô', 'balo học sinh'];
      } else if (
        /\b(baseball cap|bucket hat|beanie|snapback|sun hat|fedora|cap|hat|nón|mũ)\b/i.test(targetText) &&
        !/\b(syringe|needle|medical|medicine|bottle|pen|tube)\b/i.test(descLower)
      ) {
        product = 'Nón Lưỡi Trai Trơn';
        cat = 'Phụ Kiện Nữ';
        kws = ['nón lưỡi trai', 'mũ lưỡi trai', 'nón', 'mũ'];
      }
      return { product, cat, kws };
    };

    const primaryMatch = matchCategoryRules(firstSentence);
    const fullMatch = primaryMatch.product ? primaryMatch : matchCategoryRules(descLower);
    const ruleDetectedProduct = fullMatch.product;
    const ruleCategory = fullMatch.cat;
    const ruleKeywords = fullMatch.kws;

    // 2. Dùng Qwen để phân tích thêm màu sắc, kiểu dáng và chi tiết thương hiệu
    const structured = await this.parseVisualStructuredWithQwen(rawDescription);

    // Chỉ giữ các từ khóa bổ sung từ Qwen nếu không xung đột loại sản phẩm (tránh lẫn "bóng đá" / "áo" khi ảnh chính là quần hoặc giày)
    const isPantsRule = /quần/i.test(ruleDetectedProduct);
    const isFootwearRule = /giày|dép|sandal|sneaker/i.test(ruleDetectedProduct);
    const safeStructuredKws = (structured?.keywords || []).filter((kw: string) => {
      const k = (kw || '').toLowerCase();
      if (!k || /bóng đá|jersey|kit/.test(k) && ruleCategory !== 'Thể Thao') return false;
      if (isPantsRule && (/\báo\b/.test(k) || /\bgiày\b/.test(k) || /\bdép\b/.test(k))) return false;
      if (isFootwearRule && (/\báo\b/.test(k) || /\bquần\b/.test(k))) return false;
      return true;
    });

    let finalProduct = ruleDetectedProduct || structured?.productName || 'Sản phẩm tương tự';
    let finalCategory = ruleCategory || structured?.category || 'Thời Trang Nam';
    let finalTerms = ruleKeywords.length > 0
      ? [...ruleKeywords, ...safeStructuredKws]
      : (structured?.keywords || []);

    // Bổ sung tên thương hiệu / mã sản phẩm nếu xuất hiện trong mô tả
    const KNOWN_BRANDS = ['20we', 'sr02', 'wika', 'nike', 'adidas', 'puma', 'hanwha', 'hle', 't1', 'geng', 'apple', 'samsung'];
    for (const b of KNOWN_BRANDS) {
      if (descLower.includes(b)) {
        finalTerms.unshift(b);
      }
    }

    // Khử trùng lặp từ khóa
    finalTerms = [...new Set(finalTerms.filter(t => t && t.length >= 2))].slice(0, 12);

    return {
      detectedProduct: finalProduct,
      searchTerms: finalTerms,
      suggestedCategory: finalCategory,
      dominantColors: structured?.colors || [],
    };
  }

  /**
   * Dùng Qwen để phân tích mô tả thị giác thành thông tin sản phẩm TMĐT tiếng Việt
   * Ưu tiên qwen2.5:14b (chính xác cao), fallback sang qwen2.5:1.5b
   */
  async parseVisualStructuredWithQwen(visualDescription: string): Promise<{
    productName: string;
    category?: string;
    keywords: string[];
    colors: string[];
  } | null> {
    const qwenModels = ['qwen2.5:14b', 'qwen2.5:1.5b'];

    for (const model of qwenModels) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);

        const prompt = `Bạn là chuyên gia phân tích sản phẩm TMĐT ZeroMall Việt Nam.
Từ mô tả hình ảnh sau: "${visualDescription}"

Nhiệm vụ: Trích xuất thông tin để tìm kiếm sản phẩm trên sàn TMĐT Việt Nam.
LƯU Ý QUAN TRỌNG:
- Tất cả tên sản phẩm và từ khóa PHẢI bằng TIẾNG VIỆT (hoặc từ mượn quen thuộc như blazer, suit, vest, polo).
- Nếu mô tả là suit jacket / blazer / formal suit -> Áo Blazer Nam hoặc Áo Vest Nam.
- Nếu mô tả là đồ thể thao / áo bóng đá / kit / jersey -> Bộ Quần Áo Bóng Đá Thể Thao Nam (Ngành Thể Thao).
- Tuyệt đối KHÔNG dùng từ khóa tiếng Anh thuần như "formal attire", "red pocket square", "sportswear kit", "riding activities".

Chỉ trả về JSON duy nhất:
{
  "productName": "Tên sản phẩm tiếng Việt chuẩn ngắn gọn (ví dụ: Áo Blazer Nam / Áo Sơ Mi Nam / Nón Lưỡi Trai...)",
  "category": "Ngành hàng chuẩn (Thời Trang Nam | Thời Trang Nữ | Giày Dép Nam | Giày Dép Nữ | Thể Thao | Điện Thoại & Phụ Kiện | Thiết Bị Điện Tử | Nhà Cửa | Gia Dụng | Balo & Túi Ví)",
  "keywords": ["danh sách 5-8 từ khóa tìm kiếm tiếng Việt phổ biến trên sàn TMĐT"],
  "colors": ["Màu chính tiếng Việt"]
}`;

        const res = await fetch(`${this.ollamaUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            prompt,
            format: 'json',
            stream: false,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.ok) {
          const data: any = await res.json();
          const parsed = JSON.parse(data.response);
          if (parsed && (parsed.productName || parsed.keywords)) {
            return {
              productName: parsed.productName || parsed.name || 'Sản phẩm tương tự',
              category: parsed.category || undefined,
              keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
              colors: Array.isArray(parsed.colors) ? parsed.colors : [],
            };
          }
        }
      } catch {
        // Thử model tiếp theo
      }
    }
    return null;
  }

  /**
   * Phân loại ý định & trích xuất truy vấn hội thoại đa lượt bằng Ollama (nhanh bằng qwen2.5:1.5b)
   */
  async analyzeChatIntentWithOllama(
    userMessage: string,
    history: Array<{ role: string; content: string }> = [],
  ): Promise<{
    mode: 'CHITCHAT' | 'VOUCHER' | 'SIZE_ADVICE' | 'SUPPORT' | 'PRODUCT_SEARCH';
    searchQuery: string;
    keywords: string[];
    minPrice?: number;
    maxPrice?: number;
    targetGender?: 'NAM' | 'NU' | 'UNISEX';
  } | null> {
    const routerModel = process.env.OLLAMA_ROUTER_MODEL || process.env.OLLAMA_CHAT_MODEL || 'qwen2.5:14b';
    const historyBrief = history
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Khách' : 'ZeroAI'}: ${m.content.slice(0, 180)}`)
      .join('\n');

    const prompt = `Phân tích ý định câu nói mới nhất của khách trên sàn TMĐT ZeroMall.
Lịch sử gần đây:
${historyBrief || '(Bắt đầu hội thoại)'}

Câu mới của khách: "${userMessage}"

Phân loại "mode" vào đúng 1 trong 5 giá trị:
- "CHITCHAT": chào hỏi, cảm ơn, hỏi thăm, tán gẫu, hỏi bạn là ai, không hỏi mua món đồ cụ thể.
- "VOUCHER": hỏi mã giảm giá, voucher, freeship, khung giờ vàng săn deal.
- "SIZE_ADVICE": hỏi tư vấn chọn size theo chiều cao, cân nặng, số đo (không tìm mua sản phẩm khác).
- "SUPPORT": hỏi chính sách đổi trả, hoàn tiền, giao hàng ZMX, thanh toán SePay/ZeroPay, thử đồ AI, mở shop, CSKH.
- "PRODUCT_SEARCH": khách muốn tìm/mua/xem/so sánh sản phẩm hoặc hỏi tiếp về món đồ từ lịch sử.

Trả về JSON hợp lệ duy nhất:
{
  "mode": "CHITCHAT|VOUCHER|SIZE_ADVICE|SUPPORT|PRODUCT_SEARCH",
  "searchQuery": "cụm tìm kiếm sản phẩm độc lập tiếng Việt nếu mode=PRODUCT_SEARCH",
  "keywords": ["từ khóa sản phẩm tiếng Việt ngắn gọn nếu mode=PRODUCT_SEARCH, tối đa 5 từ"],
  "minPrice": null,
  "maxPrice": null,
  "targetGender": null
}`;

    const parseRouted = (raw: string) => {
      const parsed = this.extractJsonObject(raw);
      if (!parsed) return null;
      const validModes = new Set(['CHITCHAT', 'VOUCHER', 'SIZE_ADVICE', 'SUPPORT', 'PRODUCT_SEARCH']);
      const mode = validModes.has(parsed?.mode) ? parsed.mode : 'CHITCHAT';
      return {
        mode,
        searchQuery: typeof parsed?.searchQuery === 'string' ? parsed.searchQuery : userMessage,
        keywords: Array.isArray(parsed?.keywords)
          ? parsed.keywords.map((k: any) => String(k).trim()).filter(Boolean)
          : [],
        minPrice: typeof parsed?.minPrice === 'number' && parsed.minPrice > 0 ? parsed.minPrice : undefined,
        maxPrice: typeof parsed?.maxPrice === 'number' && parsed.maxPrice > 0 ? parsed.maxPrice : undefined,
        targetGender:
          parsed?.targetGender === 'NAM' || parsed?.targetGender === 'NU' || parsed?.targetGender === 'UNISEX'
            ? parsed.targetGender
            : undefined,
      };
    };

    if (this.groqApiKey) {
      const groqRes = await this.callGroqChat(
        [{ role: 'user', content: prompt }],
        { temperature: 0.1, maxTokens: 180, timeoutMs: 8000, jsonMode: true },
      );
      if (groqRes?.content) {
        const routed = parseRouted(groqRes.content);
        if (routed) return routed;
      }
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: routerModel,
          prompt,
          format: 'json',
          stream: false,
          keep_alive: '30m',
          options: { temperature: 0.1, num_ctx: 2560, num_predict: 180 },
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) return null;
      const data: any = await res.json();
      return parseRouted(data.response);
    } catch {
      return null;
    }
  }

  /**
   * Sinh câu trả lời hội thoại thông minh đa lượt: ưu tiên Groq API (< 1s) -> tự động dự phòng Ollama local
   */
  async generateShoppingChatWithOllama(params: {
    userMessage: string;
    mode: 'CHITCHAT' | 'VOUCHER' | 'SIZE_ADVICE' | 'SUPPORT' | 'PRODUCT_SEARCH';
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    retrievedProducts?: any[];
    activeVouchers?: any[];
    sizeGuidance?: string;
    contextSummary?: string;
  }): Promise<{ reply: string; quickReplies: string[]; showProducts?: boolean } | null> {
    const ollamaModel = process.env.OLLAMA_CHAT_MODEL || 'qwen2.5:14b';
    const {
      userMessage,
      mode,
      history = [],
      retrievedProducts = [],
      activeVouchers = [],
      sizeGuidance = '',
      contextSummary = '',
    } = params;

    const productContext =
      retrievedProducts.length > 0
        ? retrievedProducts
            .slice(0, 6)
            .map((p, idx) => {
              const priceFmt = Number(p.price || 0).toLocaleString('vi-VN') + 'đ';
              const origFmt = p.originalPrice ? ` (gốc ${Number(p.originalPrice).toLocaleString('vi-VN')}đ)` : '';
              const variantsNote = p.variationsText ? ` | Loại: ${p.variationsText}` : '';
              return `${idx + 1}. "${p.name}" - ${priceFmt}${origFmt} | Đã bán: ${p.sales || 0} | Kho: ${p.stock ?? 0}${variantsNote}`;
            })
            .join('\n')
        : '(Kho hiện không có sản phẩm khớp trực tiếp)';

    const voucherContext =
      activeVouchers.length > 0
        ? activeVouchers
            .map((v) => {
              const disc =
                v.type === 'percentage'
                  ? `Giảm ${v.value}%${v.maxDiscount ? ` (tối đa ${Number(v.maxDiscount).toLocaleString('vi-VN')}đ)` : ''}`
                  : `Giảm ${Number(v.value).toLocaleString('vi-VN')}đ`;
              return `- ${v.code}: ${disc}, đơn từ ${Number(v.minSpend || 0).toLocaleString('vi-VN')}đ (còn ${Math.max(0, (v.usageLimit || 0) - (v.usedCount || 0))}/${v.usageLimit} lượt)`;
            })
            .join('\n')
        : '';

    const supportFacts =
      mode === 'SUPPORT' || mode === 'VOUCHER' || mode === 'SIZE_ADVICE'
        ? `\nKIẾN THỨC ZEROMALL: Phòng Thử Đồ AI (ướm đồ + gợi ý size), Tìm kiếm bằng ảnh, Giờ Vàng Voucher FCFS (00:00, 09:00, 12:00, 18:00, 21:00), Ship ZeroExpress (ZMX), COD/ZeroPay/QR SePay, đổi trả 15 ngày có Escrow.`
        : '';

    const systemPrompt = `Bạn là ZeroAI Copilot - trợ lý mua sắm sàn TMĐT ZeroMall (zeromall.id.vn).${supportFacts}
QUY TẮC:
1. Trả lời trực tiếp bằng tiếng Việt tự nhiên, thân thiện (xưng "mình", gọi khách "bạn"), ngắn gọn 2-4 câu, KHÔNG bọc JSON hay markdown rườm rà.
2. Nếu mode="${mode}" là CHITCHAT/SUPPORT/VOUCHER/SIZE_ADVICE hoặc câu hỏi nối tiếp về sản phẩm đã gợi ý trước đó: trả lời đúng trọng tâm từ thông tin thực tế hoặc lịch sử hội thoại, không bịa thêm sản phẩm lạ.
3. Nếu mode="PRODUCT_SEARCH": chỉ giới thiệu sản phẩm có thật trong DANH SÁCH KHO HÀNG bên dưới, tuyệt đối không bịa thêm sản phẩm hay giá ngoài danh sách.
4. Không nhắc từ kỹ thuật nội bộ (SQL, database, JSON, mode).`;

    const chatMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
    ];

    for (const h of history.slice(-6)) {
      if (h?.content?.trim()) {
        chatMessages.push({
          role: h.role === 'assistant' ? 'assistant' : 'user',
          content: h.content.trim().slice(0, 650),
        });
      }
    }

    const extraBlocks: string[] = [];
    if (contextSummary) extraBlocks.push(`Ngữ cảnh: ${contextSummary}`);
    if (sizeGuidance) extraBlocks.push(`Số đo/Size:\n${sizeGuidance}`);
    if (voucherContext) extraBlocks.push(`Voucher đang mở:\n${voucherContext}`);
    if (mode === 'PRODUCT_SEARCH') {
      extraBlocks.push(`DANH SÁCH KHO HÀNG:\n${productContext}`);
    }

    const finalUserTurn = extraBlocks.length
      ? `${extraBlocks.join('\n\n')}\n\nKhách hỏi: "${userMessage}"`
      : userMessage;

    chatMessages.push({ role: 'user', content: finalUserTurn });

    const parseChatResponse = (rawText: string) => {
      const trimmed = (rawText || '').trim();
      if (!trimmed) return null;
      if (trimmed.startsWith('{')) {
        const parsed = this.extractJsonObject(trimmed);
        if (typeof parsed?.reply === 'string' && parsed.reply.trim()) {
          return {
            reply: parsed.reply.trim(),
            quickReplies: Array.isArray(parsed.quickReplies)
              ? parsed.quickReplies.map((q: any) => String(q).trim()).filter(Boolean).slice(0, 3)
              : [],
            showProducts: typeof parsed.showProducts === 'boolean' ? parsed.showProducts : undefined,
          };
        }
      }
      return { reply: trimmed, quickReplies: [] };
    };

    // 1. Ưu tiên Groq Cloud API (phản hồi < 1s, tự fallback giữa các model Groq khi gặp 429)
    if (this.groqApiKey) {
      const groqRes = await this.callGroqChat(chatMessages, {
        temperature: 0.35,
        maxTokens: 280,
        timeoutMs: 12000,
        jsonMode: false,
      });
      if (groqRes?.content) {
        const formatted = parseChatResponse(groqRes.content);
        if (formatted) {
          this.logger.log(`⚡ ZeroAI replied via Groq [${groqRes.model}]`);
          return formatted;
        }
      }
    }

    // 2. Dự phòng về Ollama local khi Groq hết hạn mức hoặc chưa cấu hình key
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);

      const res = await fetch(`${this.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          messages: chatMessages,
          stream: false,
          keep_alive: '30m',
          options: {
            temperature: 0.35,
            num_ctx: 2560,
            num_predict: 260,
          },
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        this.logger.warn(`Ollama chat HTTP ${res.status}`);
        return null;
      }

      const data: any = await res.json();
      const rawText = data?.message?.content;
      if (!rawText) return null;

      return parseChatResponse(rawText);
    } catch (e: any) {
      this.logger.warn(`Ollama chat (${ollamaModel}) error: ${e.message}`);
    }
    return null;
  }

  private vlmActiveCount = 0;
  private readonly VLM_MAX_CONCURRENCY = 2;
  private readonly vlmWaitQueue: Array<() => void> = [];
  private readonly inFlightVisionMap = new Map<string, Promise<{
    itemNameVi: string;
    itemCategory: string;
    visualTraits: string;
    isProhibited: boolean;
    prohibitedReason: string;
  } | null>>();

  private async acquireVlmSlot(maxWaitMs = 45000): Promise<boolean> {
    if (this.vlmActiveCount < this.VLM_MAX_CONCURRENCY) {
      this.vlmActiveCount++;
      return true;
    }
    return new Promise<boolean>((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          const idx = this.vlmWaitQueue.indexOf(wake);
          if (idx >= 0) this.vlmWaitQueue.splice(idx, 1);
          resolve(false);
        }
      }, maxWaitMs);
      const wake = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          this.vlmActiveCount++;
          resolve(true);
        }
      };
      this.vlmWaitQueue.push(wake);
    });
  }

  private releaseVlmSlot(): void {
    this.vlmActiveCount = Math.max(0, this.vlmActiveCount - 1);
    const next = this.vlmWaitQueue.shift();
    if (next) next();
  }

  private async toRawBase64Image(imageInput: string): Promise<string | null> {
    if (!imageInput) return null;
    if (imageInput.startsWith('data:')) {
      return imageInput.split(',', 2)[1] || null;
    }
    if (imageInput.startsWith('http://') || imageInput.startsWith('https://')) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(imageInput, {
          headers: { 'User-Agent': 'ZeroMall/1.0' },
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (!res.ok) return null;
        const buf = Buffer.from(await res.arrayBuffer());
        return buf.toString('base64');
      } catch {
        return null;
      }
    }
    return imageInput.length > 200 ? imageInput : null;
  }

  /**
   * Tầng 2 VLM (0 Token): Nhận diện trực tiếp sản phẩm trong ảnh bằng Ollama minicpm-v (fallback moondream)
   */
  async describeProductImageForAudit(imageInput: string): Promise<{
    itemNameVi: string;
    itemCategory: string;
    visualTraits: string;
    isProhibited: boolean;
    prohibitedReason: string;
  } | null> {
    if (!imageInput) return null;
    const existing = this.inFlightVisionMap.get(imageInput);
    if (existing) return existing;

    const job = (async () => {
      const acquired = await this.acquireVlmSlot();
      if (!acquired) return null;
      try {
        const rawBase64 = await this.toRawBase64Image(imageInput);
        if (!rawBase64) return null;

        const prompt = `Inspect the actual image carefully and answer ONLY with valid JSON:
{
  "objectEn": "exact main object or product visible in the image (2-6 words in English)",
  "visualTraitsEn": "one short factual English sentence describing the actual object(s) seen, including all visible items if a person wears an outfit",
  "isProhibited": false,
  "prohibitedReasonEn": ""
}
Set "isProhibited": true ONLY if the image clearly shows illegal drugs/syringes/white powder/pills/cannabis, firearms/weapons/knives, fireworks/explosives, spy cameras, or counterfeit banknotes.`;

        for (const vm of ['minicpm-v:latest']) {
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 32000);
            const res = await fetch(`${this.ollamaUrl}/api/generate`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                model: vm,
                prompt,
                images: [rawBase64],
                format: 'json',
                stream: false,
                keep_alive: '30m',
                options: { temperature: 0.1, num_predict: 180 },
              }),
              signal: controller.signal,
            });
            clearTimeout(timeout);
            if (!res.ok) continue;

            const data: any = await res.json();
            const parsed = this.extractJsonObject(data?.response || '');
            const isProhibited = Boolean(parsed?.isProhibited);
            const objectEn = String(parsed?.objectEn || '').trim();
            const visualTraitsEn = String(parsed?.visualTraitsEn || '').trim();
            const prohibitedReasonEn = String(parsed?.prohibitedReasonEn || '').trim();

            if (parsed && (isProhibited || objectEn.length >= 2)) {
              const translated = await this.translateVisionSummaryToVi({
                objectEn: objectEn || prohibitedReasonEn || 'prohibited item',
                visualTraitsEn,
                isProhibited,
                prohibitedReasonEn,
              });
              return translated;
            }
          } catch (err: any) {
            this.logger.warn(`Audit VLM [${vm}] skipped: ${err.message}`);
          }
        }
        return null;
      } finally {
        this.releaseVlmSlot();
      }
    })();

    this.inFlightVisionMap.set(imageInput, job);
    try {
      return await job;
    } finally {
      this.inFlightVisionMap.delete(imageInput);
    }
  }

  private async translateVisionSummaryToVi(params: {
    objectEn: string;
    visualTraitsEn: string;
    isProhibited: boolean;
    prohibitedReasonEn: string;
  }): Promise<{
    itemNameVi: string;
    itemCategory: string;
    visualTraits: string;
    isProhibited: boolean;
    prohibitedReason: string;
  }> {
    const sys = `Translate this image inspection summary from English to accurate Vietnamese for e-commerce auditing and map it to one ZeroMall category.
Valid categories: Thời Trang Nam, Thời Trang Nữ, Điện Thoại & Phụ Kiện, Thiết Bị Điện Tử, Máy Tính & Laptop, Đồng Hồ, Máy Ảnh, Giày Dép Nam, Giày Dép Nữ, Gia Dụng, Thể Thao, Mẹ & Bé, Nhà Cửa, Sắc Đẹp, Sức Khỏe, Phụ Kiện Nữ, Túi Ví Nữ, Sách & VPP, Hàng Cấm / Vi Phạm.
Return ONLY JSON (no Chinese characters):
{
  "itemNameVi": "...",
  "itemCategory": "...",
  "visualTraits": "...",
  "prohibitedReason": "..."
}`;
    const usr = JSON.stringify(params);

    const parseVi = (raw: string) => {
      const obj = this.extractJsonObject(raw);
      if (!obj || !obj.itemNameVi) return null;
      return {
        itemNameVi: String(obj.itemNameVi).trim(),
        itemCategory: String(obj.itemCategory || (params.isProhibited ? 'Hàng Cấm / Vi Phạm' : '')).trim(),
        visualTraits: String(obj.visualTraits || params.visualTraitsEn || '').trim(),
        isProhibited: params.isProhibited,
        prohibitedReason: params.isProhibited
          ? String(obj.prohibitedReason || params.prohibitedReasonEn || 'Phát hiện vật phẩm vi phạm chính sách').trim()
          : '',
      };
    };

    const groqRes = await this.callGroqChat(
      [
        { role: 'system', content: sys },
        { role: 'user', content: usr },
      ],
      { temperature: 0, maxTokens: 180, timeoutMs: 4000, jsonMode: true },
    );
    if (groqRes?.content) {
      const p = parseVi(groqRes.content);
      if (p) return p;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(`${this.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen2.5:1.5b',
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: usr },
          ],
          format: 'json',
          stream: false,
          keep_alive: '30m',
          options: { temperature: 0, num_ctx: 1024, num_predict: 180 },
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data: any = await res.json();
        const p = parseVi(data?.message?.content || '');
        if (p) return p;
      }
    } catch {}

    return {
      itemNameVi: params.objectEn,
      itemCategory: params.isProhibited ? 'Hàng Cấm / Vi Phạm' : '',
      visualTraits: params.visualTraitsEn,
      isProhibited: params.isProhibited,
      prohibitedReason: params.isProhibited ? params.prohibitedReasonEn || 'Phát hiện vật phẩm vi phạm chính sách' : '',
    };
  }

  /**
   * Đối chiếu nhanh (Groq / qwen2.5:1.5b local) giữa tên sản phẩm người bán nhập và vật thể thực trong ảnh
   */
  async verifyTitleAndCategoryWithLlm(params: {
    productName: string;
    currentCategory: string;
    visionSummary: { itemNameVi: string; itemCategory: string; visualTraits: string };
  }): Promise<{
    titleMatchesImage: boolean;
    categoryMatches: boolean;
    suggestedCategory: string;
    suggestedTitle: string;
    reason: string;
  } | null> {
    const { productName, currentCategory, visionSummary } = params;
    const systemPrompt = `Bạn là AI kiểm duyệt sàn TMĐT ZeroMall. Đối chiếu Tên sản phẩm và Ngành hàng với sản phẩm thực tế AI đã nhìn thấy trong ảnh.
QUY TẮC NGHIÊM NGẶT:
1. Nếu tên người bán nhập chỉ sai LOẠI sản phẩm so với ảnh (ví dụ: ảnh là Áo khoác Bomber nhưng tên ghi "áo sơ mi", hoặc ảnh là Quần jean nhưng tên ghi "áo thun", hoặc ảnh là Balo nhưng tên ghi "ốp lưng") -> PHẢI trả titleMatchesImage = false.
2. Nếu tên mô tả đúng loại sản phẩm trong ảnh — KỂ CẢ trường hợp ảnh chụp người mẫu mặc cả set nhiều món phối đồ (ví dụ: mặc áo vest kèm quần tây, mặc áo kèm quần jogger, đội mũ len kèm áo khoác, mặc áo sơ mi nữ phối chân váy, hay ảnh minh họa 1 cây bút cho "Bộ 10 bút gel") miễn trong ảnh CÓ xuất hiện sản phẩm đó -> PHẢI trả titleMatchesImage = true.
3. Trả DUY NHẤT JSON:
{
  "titleMatchesImage": true/false,
  "categoryMatches": true/false,
  "suggestedCategory": "Ngành hàng chuẩn của sản phẩm trong ảnh",
  "suggestedTitle": "Tên sản phẩm gợi ý chuẩn nếu tên sai",
  "reason": "Giải thích ngắn gọn bằng tiếng Việt (1 câu)"
}`;

    const userPrompt = `Sản phẩm thực tế trong ảnh: "${visionSummary.itemNameVi}" (${visionSummary.visualTraits}) | Ngành chuẩn của ảnh: "${visionSummary.itemCategory || 'Thời Trang Nam'}"
Tên người bán nhập: "${productName}"
Ngành người bán chọn: "${currentCategory || '(chưa chọn)'}"`;

    const parseResult = (raw: string) => {
      const obj = this.extractJsonObject(raw);
      if (!obj || typeof obj.titleMatchesImage !== 'boolean') return null;
      return {
        titleMatchesImage: obj.titleMatchesImage,
        categoryMatches: typeof obj.categoryMatches === 'boolean' ? obj.categoryMatches : true,
        suggestedCategory: String(obj.suggestedCategory || visionSummary.itemCategory || currentCategory || '').trim(),
        suggestedTitle: String(obj.suggestedTitle || visionSummary.itemNameVi || '').trim(),
        reason: String(obj.reason || '').trim(),
      };
    };

    const groqRes = await this.callGroqChat(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      { temperature: 0, maxTokens: 220, timeoutMs: 5000, jsonMode: true },
    );
    if (groqRes?.content) {
      const parsed = parseResult(groqRes.content);
      if (parsed) return parsed;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`${this.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen2.5:1.5b',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          format: 'json',
          stream: false,
          keep_alive: '30m',
          options: { temperature: 0, num_ctx: 1536, num_predict: 200 },
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        const data: any = await res.json();
        const parsed = parseResult(data?.message?.content || '');
        if (parsed) return parsed;
      }
    } catch {
      // Bỏ qua nếu Ollama chat bận
    }
    return null;
  }

  /**
   * Trợ lý ZeroAI CSKH (Groq AI • Fast) xử lý hỗ trợ đơn hàng, thanh toán SePay, vận chuyển ZMX & đổi trả chuẩn Shopee
   */
  async generateCskhSupportReply(params: {
    userMessage: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    orderContext?: {
      id: string;
      status: string;
      totalAmount?: number;
      paymentMethod?: string;
      firstItemName?: string;
      itemsCount?: number;
      trackingCode?: string;
      shippingFee?: number;
      createdAt?: string;
    } | null;
    buyerName?: string;
  }): Promise<{
    reply: string;
    quickReplies: string[];
    suggestHumanHandoff: boolean;
    source: string;
  }> {
    const { userMessage, history = [], orderContext, buyerName } = params;

    const statusViMap: Record<string, string> = {
      PENDING_PAYMENT: 'Chờ thanh toán',
      PENDING: 'Chờ Shop xác nhận',
      PROCESSING: 'Đang chuẩn bị hàng',
      SHIPPING: 'Đang giao hàng (ZMX Express)',
      DELIVERED: 'Đã giao (đang bảo chứng Escrow 7 ngày)',
      COMPLETED: 'Đã hoàn tất',
      RETURN_REQUESTED: 'Đang yêu cầu Trả hàng / Hoàn tiền',
      RETURN_APPROVED: 'Đã duyệt trả hàng',
      RETURN_SHIPPED: 'Đang gửi hàng trả về',
      REFUNDED: 'Đã hoàn tiền',
      CANCELLED: 'Đã hủy',
    };

    const defaultQuickRepliesByStatus = (status?: string): string[] => {
      if (status === 'PENDING_PAYMENT') {
        return ['💸 Đã chuyển khoản SePay chưa lên đơn', '❌ Hướng dẫn hủy đơn', '👨‍💻 Gặp nhân viên CSKH'];
      }
      if (status === 'PENDING' || status === 'PROCESSING') {
        return ['🚚 Khi nào shop giao hàng?', '📦 Chọn đơn hàng khác', '👨‍💻 Gặp nhân viên CSKH'];
      }
      if (status === 'SHIPPING') {
        return ['📍 Kiểm tra hành trình ZMX', '⏰ Báo giao hàng trễ hẹn', '👨‍💻 Gặp nhân viên CSKH'];
      }
      if (status === 'DELIVERED' || status === 'COMPLETED') {
        return ['🔄 Hướng dẫn Trả hàng & Hoàn tiền', '⚠️ Sản phẩm lỗi / giao sai mẫu', '👨‍💻 Gặp nhân viên CSKH'];
      }
      if (status === 'RETURN_REQUESTED' || status === 'RETURN_APPROVED' || status === 'RETURN_SHIPPED' || status === 'REFUNDED') {
        return ['💰 Kiểm tra tiến độ hoàn tiền', '📦 Chọn đơn hàng khác', '👨‍💻 Gặp nhân viên CSKH'];
      }
      return [
        '📦 Chọn đơn hàng cần hỗ trợ',
        '💸 Lỗi thanh toán SePay / Ví',
        '🔄 Chính sách Trả hàng 7 ngày',
        '👨‍💻 Gặp nhân viên CSKH',
      ];
    };

    const orderSummary = orderContext?.id
      ? [
          `- Mã đơn: #${orderContext.id}`,
          `- Trạng thái hiện tại: ${statusViMap[orderContext.status] || orderContext.status} (${orderContext.status})`,
          orderContext.firstItemName
            ? `- Sản phẩm: ${orderContext.firstItemName}${Number(orderContext.itemsCount || 1) > 1 ? ` (+${Number(orderContext.itemsCount) - 1} sản phẩm khác)` : ''}`
            : null,
          orderContext.totalAmount !== undefined
            ? `- Tổng thanh toán: ${Number(orderContext.totalAmount).toLocaleString('vi-VN')}đ`
            : null,
          orderContext.paymentMethod ? `- Phương thức thanh toán: ${String(orderContext.paymentMethod).toUpperCase()}` : null,
          orderContext.trackingCode ? `- Mã vận đơn ZMX: ${orderContext.trackingCode}` : null,
        ]
          .filter(Boolean)
          .join('\n')
      : 'Khách hàng chưa chọn đơn hàng cụ thể.';

    const systemPrompt = `Bạn là ZeroAI CSKH — Trợ lý Chăm sóc Khách hàng chính thức của sàn TMĐT ZeroMall (phong cách chuyên nghiệp, thân thiện như Shopee CSKH).
Chính sách & quy trình chuẩn của ZeroMall:
1. Thanh toán VietQR / SePay: Hệ thống tự động xác nhận qua webhook sau 5-30 giây. Nếu đã trừ tiền quá 2 phút chưa cập nhật, khuyên khách gửi mã đơn hoặc bấm Gặp nhân viên CSKH để đối soát sao kê.
2. Vận chuyển ZMX Express: Quy trình Shipper lấy hàng -> Bưu cục Hub -> Trung tâm SOC -> Giao khách. Có thể xem hành trình chi tiết hoặc bản đồ trực tiếp trong Chi tiết đơn hàng.
3. Bảo chứng Escrow & Trả hàng/Hoàn tiền: ZeroMall giữ tiền trong 7 ngày kể từ khi giao (DELIVERED). Khách có quyền bấm "Yêu Cầu Trả Hàng / Hoàn Tiền" kèm ảnh/lý do trong Chi tiết đơn hàng (không tự ý chuyển khoản ngoài sàn).
4. Freeship Xtra & Voucher: Áp dụng theo điều kiện đơn tối thiểu và phạm vi Shop; nếu hủy đơn hệ thống tự động hoàn tiền ví (nếu đã trả online) và hoàn voucher.
5. Nguyên tắc trung thực: TUYỆT ĐỐI không bịa mã đơn, không hứa chắc chắn hoàn tiền thay CSKH thật, không bịa số điện thoại giả. Nếu ca phức tạp (lỗi chuyển khoản chưa vào, tranh chấp nghiêm trọng, khóa tài khoản), gợi ý "suggestHumanHandoff": true để chuyển sang nhân viên CSKH thật.

Ngữ cảnh đơn hàng hiện tại của khách${buyerName ? ` (${buyerName})` : ''}:
${orderSummary}

TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON (không bọc markdown):
{
  "reply": "Câu trả lời tiếng Việt ngắn gọn, rõ ràng (3-5 câu hoặc gạch đầu dòng dễ đọc), bám sát đúng trạng thái đơn hàng nếu có.",
  "quickReplies": ["2 đến 3 nút gợi ý ngắn tiếng Việt phù hợp bước tiếp theo"],
  "suggestHumanHandoff": false
}`;

    const chatMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
      ...history
        .slice(-6)
        .filter((m) => (m.content || '').trim())
        .map((m) => ({
          role: m.role,
          content: String(m.content).slice(0, 600),
        })),
      { role: 'user', content: userMessage },
    ];

    const fallbackReplies = defaultQuickRepliesByStatus(orderContext?.status);

    const groqRes = await this.callGroqChat(chatMessages, {
      temperature: 0.35,
      maxTokens: 450,
      timeoutMs: 12000,
      jsonMode: true,
    });

    if (groqRes?.content) {
      try {
        const cleaned = groqRes.content
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        const parsed = JSON.parse(cleaned);
        if (parsed && typeof parsed.reply === 'string' && parsed.reply.trim()) {
          const validQuick = Array.isArray(parsed.quickReplies)
            ? parsed.quickReplies.map((q: any) => String(q).trim()).filter(Boolean).slice(0, 4)
            : [];
          return {
            reply: parsed.reply.trim(),
            quickReplies: validQuick.length > 0 ? validQuick : fallbackReplies,
            suggestHumanHandoff: Boolean(parsed.suggestHumanHandoff),
            source: `groq:${groqRes.model}`,
          };
        }
      } catch (e: any) {
        this.logger.warn(`ZeroAI CSKH JSON parse fallback: ${e?.message}`);
      }
    }

    // Fallback rule-based theo ngữ cảnh đơn hàng & từ khóa để CSKH không bao giờ im lặng
    const lower = userMessage.toLowerCase();
    let fallbackReply = '';
    let suggestHumanHandoff = false;

    if (orderContext?.id) {
      const st = orderContext.status;
      const stLabel = statusViMap[st] || st;
      if (st === 'PENDING_PAYMENT') {
        fallbackReply = `Đơn hàng #${orderContext.id} hiện đang ở trạng thái **${stLabel}**. Nếu bạn đã chuyển khoản VietQR/SePay thành công, hệ thống thường mất 5–30 giây để tự động xác nhận. Nếu quá 2 phút vẫn chưa đổi trạng thái, bạn bấm "Gặp nhân viên CSKH" để mình hỗ trợ đối soát ngay nhé!`;
      } else if (st === 'PENDING' || st === 'PROCESSING') {
        fallbackReply = `Đơn hàng #${orderContext.id} đang **${stLabel}**. Shop và bưu cục ZMX Express sẽ tiến hành đóng gói và lấy hàng theo quy trình. Bạn có thể bấm vào Chi tiết đơn để theo dõi tiến độ bàn giao vận chuyển.`;
      } else if (st === 'SHIPPING') {
        fallbackReply = `Đơn hàng #${orderContext.id} đang được **ZMX Express** vận chuyển${orderContext.trackingCode ? ` (Mã vận đơn: ${orderContext.trackingCode})` : ''}. Bạn có thể mở Chi tiết đơn hàng → "Xem Bản Đồ Trực Tiếp" để xem lộ trình Shipper/Hub hiện tại nhé.`;
      } else if (st === 'DELIVERED' || st === 'COMPLETED') {
        fallbackReply = `Đơn hàng #${orderContext.id} có trạng thái **${stLabel}**. Nếu sản phẩm bị lỗi, hư hỏng hoặc giao sai mẫu, bạn mở **Chi tiết đơn hàng → bấm "Yêu Cầu Trả Hàng / Hoàn Tiền"** (trong vòng 7 ngày) để được sàn bảo vệ quyền lợi qua quỹ Escrow nhé.`;
      } else if (st === 'RETURN_REQUESTED' || st === 'RETURN_APPROVED' || st === 'RETURN_SHIPPED') {
        fallbackReply = `Yêu cầu Trả hàng / Hoàn tiền cho đơn #${orderContext.id} đang được xử lý (${stLabel}). Khoản thanh toán của bạn đang được hệ thống bảo vệ; sau khi xác nhận hoàn hàng, tiền sẽ tự động hoàn về Ví ZeroPay của bạn.`;
      } else {
        fallbackReply = `Mình đã nhận thông tin đơn hàng #${orderContext.id} (Trạng thái: ${stLabel}). Bạn cho mình biết cụ thể vấn đề bạn đang gặp với đơn này để mình hỗ trợ nhanh nhất nhé!`;
      }
    } else if (/(sepay|chuyển khoản|thanh toán|ví|nạp tiền)/i.test(lower)) {
      fallbackReply = 'Về thanh toán VietQR / SePay, hệ thống tự động xác nhận sau 5–30 giây kể từ khi ngân hàng báo biến động số dư. Bạn vui lòng bấm **"📦 Chọn đơn hàng cần hỗ trợ"** bên dưới để mình kiểm tra đúng đơn đang gặp sự cố nhé.';
    } else if (/(trả hàng|hoàn tiền|lỗi|sai mẫu|vỡ|hỏng)/i.test(lower)) {
      fallbackReply = 'ZeroMall hỗ trợ Trả hàng & Hoàn tiền trong 7 ngày với đơn đã giao (được bảo chứng Escrow). Bạn chọn đơn hàng cần hỗ trợ ở nút bên dưới, hoặc vào **Đơn mua → Chi tiết đơn → Yêu Cầu Trả Hàng / Hoàn Tiền** nhé.';
    } else if (/(giao|ship|trễ|chưa nhận|zmx)/i.test(lower)) {
      fallbackReply = 'Để kiểm tra đơn giao trễ hoặc chưa nhận được hàng qua ZMX Express, bạn bấm **"📦 Chọn đơn hàng cần hỗ trợ"** ngay bên dưới để mình kiểm tra trạng thái đơn và hỗ trợ thúc giục bưu cục nhé.';
    } else if (/(khiếu nại|hàng giả|lừa đảo|khóa)/i.test(lower)) {
      fallbackReply = 'Mình đã ghi nhận phản ánh của bạn. Bạn vui lòng chọn đơn hàng liên quan (nếu có) và mô tả ngắn gọn sự việc, hoặc bấm **"👨‍💻 Gặp nhân viên CSKH"** để đội ngũ Trust & Safety tiếp nhận xử lý ngay.';
      suggestHumanHandoff = true;
    } else {
      fallbackReply = 'Chào bạn! Mình là **ZeroAI CSKH**. Bạn có thể bấm **"📦 Chọn đơn hàng cần hỗ trợ"** ngay bên dưới hoặc mô tả vấn đề (thanh toán SePay, giao hàng ZMX, trả hàng/hoàn tiền) để mình hỗ trợ ngay nhé!';
    }

    return {
      reply: fallbackReply,
      quickReplies: fallbackReplies,
      suggestHumanHandoff,
      source: 'rule-fallback',
    };
  }
}
