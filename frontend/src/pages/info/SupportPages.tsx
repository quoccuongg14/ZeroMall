import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Truck,
  RefreshCcw,
  Sparkles,
  Store,
  CheckCircle2,
  ShieldCheck,
  Clock,
  BookOpen,
  ArrowRight,
  X,
} from 'lucide-react'
import { InfoPageLayout } from './InfoPageLayout'

// -----------------------------------------------------------------------------
// 1. TRUNG TÂM TRỢ GIÚP ZEROMALL (/help)
// -----------------------------------------------------------------------------
interface FaqItem {
  id: string
  category: 'Đơn hàng & Giao vận' | 'Thanh toán & Voucher' | 'Trả hàng & Hoàn tiền' | 'Phòng Thử Đồ AI'
  question: string
  answer: string
}

const FAQ_LIST: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Đơn hàng & Giao vận',
    question: 'Làm sao để theo dõi hành trình vận đơn ZeroExpress (ZMX)?',
    answer:
      'Bạn vào mục Tài khoản → Đơn Mua, chọn đơn hàng đang giao và bấm "Theo dõi hành trình ZMX". Hệ thống hiển thị chi tiết từng chặng từ Shop, Bưu cục lấy hàng, Trung tâm phân loại SOC đến tài xế giao tận nhà theo thời gian thực.',
  },
  {
    id: 'faq-2',
    category: 'Thanh toán & Voucher',
    question: 'Tôi có thể áp dụng cùng lúc mấy mã giảm giá trên một đơn hàng?',
    answer:
      'Mỗi đơn hàng hỗ trợ áp dụng đồng thời 1 Mã giảm giá của Shop, 1 Mã miễn phí vận chuyển (Freeship / Freeship Xtra) và 1 Mã giảm giá đơn hàng từ sàn ZeroMall.',
  },
  {
    id: 'faq-3',
    category: 'Thanh toán & Voucher',
    question: 'Tại sao mã Giờ Vàng FCFS hiển thị nhưng cần bấm "Lưu & Dùng"?',
    answer:
      'Các mã Giờ Vàng có số lượng lượt và ngân sách giới hạn. Bạn có thể bấm "Lưu vào ví" tại Kho Voucher hoặc bấm trực tiếp nút "Lưu & Dùng" ngay trong cửa sổ chọn ZeroMall Voucher khi thanh toán.',
  },
  {
    id: 'faq-4',
    category: 'Trả hàng & Hoàn tiền',
    question: 'Khi nào tiền hoàn được cộng vào Ví ZeroPay của tôi?',
    answer:
      'Ngay sau khi Shop xác nhận đã nhận lại hàng hoàn hoặc bộ phận CSKH duyệt khiếu nại hợp lệ, số tiền hoàn sẽ được cộng tự động và ghi nhận minh bạch vào Ví ZeroPay của bạn.',
  },
  {
    id: 'faq-5',
    category: 'Phòng Thử Đồ AI',
    question: 'Tôi nên tải ảnh như thế nào để Phòng Thử Đồ AI cho kết quả đẹp nhất?',
    answer:
      'Bạn nên chọn ảnh rõ nét, đủ ánh sáng, đứng thẳng hoặc hơi nghiêng nhẹ, phông nền gọn gàng. Nếu thử quần hoặc cả bộ, ảnh toàn thân sẽ giúp AI giữ đúng tỷ lệ vóc dáng thực tế nhất.',
  },
  {
    id: 'faq-6',
    category: 'Đơn hàng & Giao vận',
    question: 'Tôi muốn hủy đơn hàng vừa đặt thì làm thế nào?',
    answer:
      'Khi đơn hàng đang ở trạng thái "Chờ xác nhận" (chưa bàn giao cho ZeroExpress), bạn có thể bấm Hủy đơn ngay trong trang Đơn Mua. Nếu đơn đã thanh toán qua Ví ZeroPay, tiền sẽ được hoàn lại tự động ngay lập tức.',
  },
]

export const HelpCentrePage: React.FC = () => {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string>('Tất cả')
  const [openId, setOpenId] = useState<string | null>('faq-1')

  const categories = ['Tất cả', 'Đơn hàng & Giao vận', 'Thanh toán & Voucher', 'Trả hàng & Hoàn tiền', 'Phòng Thử Đồ AI']

  const filteredFaqs = FAQ_LIST.filter((f) => {
    const matchCat = activeCategory === 'Tất cả' || f.category === activeCategory
    const q = query.trim().toLowerCase()
    const matchText = !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    return matchCat && matchText
  })

  return (
    <InfoPageLayout
      group="support"
      title="Trung Tâm Trợ Giúp ZeroMall"
      subtitle="Tìm nhanh câu trả lời về đơn hàng, giao vận ZeroExpress, Ví ZeroPay, Phòng Thử Đồ AI và chính sách bảo vệ người mua."
      updatedAt="12/2026"
    >
      {/* Search Box */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập từ khóa bạn cần hỗ trợ (ví dụ: hoàn tiền, voucher, thử đồ AI, vận đơn)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeCategory === cat
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Quick Shortcuts */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/guide/buying"
          className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-emerald-300 transition shadow-2xs space-y-1.5"
        >
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">Hướng dẫn mua hàng</h3>
          <p className="text-xs text-slate-500">4 bước đặt hàng, dùng thử đồ AI và áp mã giảm giá.</p>
        </Link>
        <Link
          to="/policy/payment-return"
          className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-emerald-300 transition shadow-2xs space-y-1.5"
        >
          <RefreshCcw className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">Thanh toán &amp; Trả hàng</h3>
          <p className="text-xs text-slate-500">Quy định hoàn tiền Ví ZeroPay &amp; trả hàng trong 7 ngày.</p>
        </Link>
        <Link
          to="/guide/selling"
          className="bg-white rounded-xl border border-slate-200/80 p-4 hover:border-emerald-300 transition shadow-2xs space-y-1.5"
        >
          <Store className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">Hỗ trợ Người bán</h3>
          <p className="text-xs text-slate-500">Đăng sản phẩm chuẩn ZeroAI &amp; bàn giao ZeroExpress.</p>
        </Link>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-3">
        <h2 className="text-base font-bold text-slate-900">Câu hỏi thường gặp ({filteredFaqs.length})</h2>
        {filteredFaqs.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            Không tìm thấy câu hỏi phù hợp với từ khóa "{query}". Bạn có thể nhắn trực tiếp qua nút <strong>Chat</strong> hoặc <strong>ZeroAI</strong> ở góc dưới phải màn hình!
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id
              return (
                <div key={item.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        {item.category}
                      </span>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">{item.question}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2.5 pl-0.5">
                      {item.answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 2. ZEROMALL BLOG (/blog)
// -----------------------------------------------------------------------------
interface BlogPost {
  id: string
  category: 'Công nghệ AI' | 'Mẹo mua sắm' | 'Kinh nghiệm Shop'
  date: string
  readTime: string
  title: string
  excerpt: string
  content: string[]
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-tryon',
    category: 'Công nghệ AI',
    date: '05/12/2026',
    readTime: '3 phút đọc',
    title: 'Cách dùng Phòng Thử Đồ AI ZeroMall để chọn chuẩn phom dáng trước khi mua',
    excerpt:
      'Giảm nỗi lo mặc không hợp màu hay lệch dáng nhờ công nghệ định vị khung xương và mô phỏng nếp vải tự nhiên ngay trên ảnh thật của bạn.',
    content: [
      'Mua quần áo online thường gặp hai rào cản lớn nhất: không biết màu sắc có tôn da hay không và phom dáng khi lên người thật trông như thế nào. Phòng Thử Đồ AI trên ZeroMall giải quyết trực tiếp bài toán này.',
      'Bạn chỉ cần chọn một sản phẩm thời trang bất kỳ, nhấn "Thử Đồ AI" và tải lên bức ảnh rõ nét của mình. Hệ thống sẽ giữ nguyên khuôn mặt, tư thế đứng và phông nền, đồng thời mô phỏng chiếc áo hoặc chiếc quần mới khớp tự nhiên theo ánh sáng ảnh gốc.',
      'Mẹo nhỏ: Hãy chọn ảnh đứng thẳng, ánh sáng đều và thử kết hợp nhiều màu sắc khác nhau trong cùng một sản phẩm để chốt đúng mẫu ưng ý nhất.',
    ],
  },
  {
    id: 'blog-voucher',
    category: 'Mẹo mua sắm',
    date: '02/12/2026',
    readTime: '2 phút đọc',
    title: 'Bí kíp kết hợp 3 tầng Voucher trên ZeroMall: Shop + Freeship Xtra + Voucher Sàn',
    excerpt:
      'Tối ưu chi phí mỗi đơn hàng bằng cách xếp chồng mã giảm giá hợp lệ ngay tại bước Giỏ hàng và Thanh toán.',
    content: [
      'Trên ZeroMall, người mua có thể áp dụng đồng thời 3 lớp ưu đãi độc lập: Voucher riêng của từng Shop, Mã Miễn Phí Vận Chuyển (Toàn sàn hoặc Freeship Xtra) và Mã Giảm Giá Đơn Hàng từ sàn.',
      'Hãy ưu tiên ghé Kho Voucher trong trang Tài khoản để lưu trước các mã Giờ Vàng FCFS, hoặc bấm trực tiếp nút "Lưu & Dùng" ngay trong cửa sổ chọn ZeroMall Voucher khi thanh toán.',
      'Đối với các sản phẩm có nhãn Freeship Xtra, bạn sẽ nhận thêm mức trợ giá vận chuyển cao hơn qua mạng lưới giao nhanh ZeroExpress.',
    ],
  },
  {
    id: 'blog-seller-ai',
    category: 'Kinh nghiệm Shop',
    date: '28/11/2026',
    readTime: '4 phút đọc',
    title: 'Đăng sản phẩm chuẩn kiểm duyệt ZeroAI để tăng tỷ lệ hiển thị trên sàn',
    excerpt:
      'Hiểu cách hệ thống kiểm duyệt hình ảnh đa phương thức hoạt động giúp Shop đăng bán mượt mà, không bị cảnh báo sai ngành hàng.',
    content: [
      'ZeroMall ứng dụng hệ thống kiểm duyệt hình ảnh ZeroAI để tự động đối chiếu ảnh bìa với tên sản phẩm và ngành hàng mà Shop lựa chọn.',
      'Để sản phẩm được duyệt ngay lập tức và tiếp cận đúng tệp khách hàng: hãy sử dụng ảnh chụp rõ sản phẩm chính, tránh chèn quá nhiều chữ che khuất vật thể và đặt tên sản phẩm đúng loại hàng (ví dụ: Áo sơ mi, Quần jean, Giày sneaker).',
      'Ngoài ra, đăng ký gói Freeship Xtra và xử lý bàn giao vận đơn sớm cho ZeroExpress sẽ giúp điểm uy tín gian hàng tăng rõ rệt.',
    ],
  },
]

export const ZeroMallBlogPage: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<string>('Tất cả')
  const [readingPost, setReadingPost] = useState<BlogPost | null>(null)

  const categories = ['Tất cả', 'Công nghệ AI', 'Mẹo mua sắm', 'Kinh nghiệm Shop']
  const posts =
    selectedCat === 'Tất cả' ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === selectedCat)

  return (
    <InfoPageLayout
      group="support"
      title="ZeroMall Blog"
      subtitle="Cập nhật kiến thức mua sắm thông minh, ứng dụng AI thời trang và bí quyết tối ưu gian hàng trên ZeroMall."
      updatedAt="12/2026"
    >
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              selectedCat === cat
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {posts.map((post) => (
          <article
            key={post.id}
            className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {post.readTime}
                </span>
              </div>
              <h2 className="text-sm font-bold text-slate-900 leading-snug">{post.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{post.excerpt}</p>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">{post.date}</span>
              <button
                type="button"
                onClick={() => setReadingPost(post)}
                className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
              >
                Đọc tiếp <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {readingPost && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden border border-slate-200 shadow-2xl flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold text-emerald-600">{readingPost.category} • {readingPost.date}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{readingPost.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingPost(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-600 leading-relaxed">
              {readingPost.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setReadingPost(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                Đóng bài viết
              </button>
            </div>
          </div>
        </div>
      )}
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 3. HƯỚNG DẪN MUA HÀNG & ĐẶT HÀNG (/guide/buying)
// -----------------------------------------------------------------------------
export const BuyingGuidePage: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Tìm kiếm sản phẩm hoặc hỏi Trợ lý ZeroAI',
      desc: 'Gõ từ khóa trên thanh tìm kiếm, duyệt theo ngành hàng hoặc mở nút ZeroAI góc dưới màn hình để được tư vấn sản phẩm theo đúng ngân sách và nhu cầu.',
    },
    {
      step: '02',
      title: 'Xem trước trang phục với Phòng Thử Đồ AI',
      desc: 'Với các mặt hàng thời trang, bấm nút "Thử Đồ AI" để tải ảnh cá nhân và xem trước độ hợp màu, phom dáng trước khi chọn phân loại màu sắc & kích cỡ.',
    },
    {
      step: '03',
      title: 'Áp mã giảm giá & Chọn phương thức thanh toán',
      desc: 'Tại Giỏ hàng / Thanh toán, kiểm tra địa chỉ nhận hàng, chọn kết hợp Voucher Shop + Freeship + Voucher Sàn, rồi chọn thanh toán COD hoặc Ví ZeroPay.',
    },
    {
      step: '04',
      title: 'Theo dõi hành trình giao hàng ZeroExpress (ZMX)',
      desc: 'Vào mục Đơn Mua để xem tiến trình giao vận chi tiết từng chặng. Sau khi nhận hàng và kiểm tra đúng sản phẩm, bấm "Đã nhận được hàng" để hoàn tất đơn.',
    },
  ]

  return (
    <InfoPageLayout
      group="support"
      title="Hướng Dẫn Mua Hàng & Đặt Hàng"
      subtitle="Quy trình 4 bước đơn giản giúp bạn mua sắm an toàn, tận dụng tối đa ưu đãi và theo dõi đơn hàng dễ dàng trên ZeroMall."
      updatedAt="12/2026"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((s) => (
          <div key={s.step} className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-2xs space-y-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600 text-white text-xs font-extrabold">
              {s.step}
            </span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">{s.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      <section className="bg-white rounded-xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900">Sẵn sàng trải nghiệm mua sắm thông minh?</h3>
          <p className="text-xs text-slate-500">Khám phá ngay các sản phẩm nổi bật hoặc thử đồ trực tiếp với AI.</p>
        </div>
        <div className="flex gap-2.5 shrink-0">
          <Link
            to="/daily-discover"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
          >
            Khám phá sản phẩm
          </Link>
          <Link
            to="/virtual-tryon"
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
          >
            Mở Phòng Thử Đồ AI
          </Link>
        </div>
      </section>
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 4. HƯỚNG DẪN BÁN HÀNG CHO SHOP (/guide/selling)
// -----------------------------------------------------------------------------
export const SellingGuidePage: React.FC = () => {
  const steps = [
    {
      title: '1. Kích hoạt Kênh Người Bán & Thiết lập địa chỉ lấy hàng',
      desc: 'Truy cập Kênh Người Bán, cập nhật tên Shop, ảnh đại diện và địa chỉ kho lấy hàng chuẩn xác để hệ thống ZeroExpress định tuyến đúng bưu cục gần nhất.',
    },
    {
      title: '2. Đăng sản phẩm chuẩn kiểm duyệt ZeroAI',
      desc: 'Tải hình ảnh thật sắc nét, điền tên sản phẩm khớp với ảnh, thiết lập phân loại hàng (size/màu), giá bán, tồn kho và trọng lượng đóng gói để tính phí ship tự động.',
    },
    {
      title: '3. Tạo khuyến mãi & Tham gia Freeship Xtra',
      desc: 'Tạo Mã giảm giá của Shop, đăng ký Flash Sale hoặc kích hoạt gói Freeship Xtra để thu hút đơn hàng và tăng tỷ lệ chuyển đổi.',
    },
    {
      title: '4. Xác nhận đơn, bàn giao ZMX & Đối soát Ví Shop',
      desc: 'Bấm "Chuẩn bị hàng" để sinh mã vận đơn ZMX, bàn giao kiện hàng cho tài xế lấy hàng. Khi đơn giao thành công, doanh thu sau phí sàn sẽ tự động ghi có vào Ví Shop để rút về ngân hàng.',
    },
  ]

  return (
    <InfoPageLayout
      group="support"
      title="Hướng Dẫn Bán Hàng Cho Shop"
      subtitle="Bắt đầu kinh doanh hiệu quả trên ZeroMall với hệ thống quản trị gian hàng, kiểm duyệt AI và giao vận ZeroExpress khép kín."
      updatedAt="12/2026"
    >
      <div className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-5 shadow-2xs">
        {steps.map((s) => (
          <div key={s.title} className="flex items-start gap-3 pb-5 border-b border-slate-100 last:border-b-0 last:pb-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">{s.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-emerald-950">Bạn đã sẵn sàng mở gian hàng?</h3>
          <p className="text-xs text-emerald-800">Truy cập ngay Kênh Người Bán để đăng sản phẩm đầu tiên.</p>
        </div>
        <Link
          to="/seller"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shrink-0 self-start sm:self-center"
        >
          Vào Kênh Người Bán <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 5. THANH TOÁN & TRẢ HÀNG (/policy/payment-return)
// -----------------------------------------------------------------------------
export const PaymentReturnPolicyPage: React.FC = () => {
  return (
    <InfoPageLayout
      group="support"
      title="Chính Sách Thanh Toán & Trả Hàng"
      subtitle="Thông tin chi tiết về các phương thức thanh toán an toàn, điều kiện đổi trả trong 7 ngày và cơ chế hoàn tiền minh bạch."
      updatedAt="12/2026"
    >
      {/* Payment Methods */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-4 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-emerald-600" />
          1. Phương thức thanh toán được hỗ trợ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-600">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900">Ví điện tử ZeroPay</p>
            <p className="leading-relaxed">
              Thanh toán tức thì không mất phí, hỗ trợ nạp tiền qua mã QR ngân hàng và nhận hoàn tiền tự động ngay khi hủy đơn hoặc hoàn hàng hợp lệ.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900">Thanh toán khi nhận hàng (COD)</p>
            <p className="leading-relaxed">
              Thanh toán trực tiếp bằng tiền mặt hoặc chuyển khoản cho tài xế ZeroExpress khi kiện hàng được giao đến tận tay.
            </p>
          </div>
        </div>
      </section>

      {/* Return & Refund Policy */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-4 shadow-2xs text-xs sm:text-sm text-slate-600 leading-relaxed">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-emerald-600" />
          2. Điều kiện Trả hàng / Hoàn tiền (Trong vòng 7 ngày)
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Sản phẩm nhận được bị lỗi kỹ thuật, hư hỏng trong quá trình vận chuyển hoặc không đúng mẫu mã / kích cỡ đã đặt.</li>
          <li>Thiếu số lượng sản phẩm hoặc thiếu phụ kiện đi kèm so với đơn hàng.</li>
          <li>Người mua cung cấp ảnh chụp hoặc video mở hộp rõ nét khi tạo yêu cầu tại trang Đơn Mua.</li>
        </ul>

        <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-100 space-y-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <p className="font-bold text-slate-900">Bước 1: Gửi yêu cầu</p>
            <p className="text-slate-600">Chọn đơn hàng cần hoàn và đính kèm lý do + hình ảnh đối chiếu.</p>
          </div>
          <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-100 space-y-1">
            <Truck className="w-4 h-4 text-emerald-600" />
            <p className="font-bold text-slate-900">Bước 2: Hoàn hàng ZMX</p>
            <p className="text-slate-600">ZeroExpress đến lấy kiện hàng hoàn trả về lại kho của Shop.</p>
          </div>
          <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-100 space-y-1">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <p className="font-bold text-slate-900">Bước 3: Hoàn tiền Ví</p>
            <p className="text-slate-600">Tiền được hoàn tự động vào Ví ZeroPay theo đúng số tiền thực thanh toán.</p>
          </div>
        </div>
      </section>
    </InfoPageLayout>
  )
}
