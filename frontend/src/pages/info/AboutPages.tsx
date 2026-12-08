import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  Truck,
  Wallet,
  Bot,
  ShieldCheck,
  MapPin,
  Mail,
  Clock,
  CheckCircle2,
  Briefcase,
  ArrowRight,
  Lock,
  Eye,
  Database,
  Scale,
  AlertTriangle,
  X,
} from 'lucide-react'
import { InfoPageLayout } from './InfoPageLayout'

// -----------------------------------------------------------------------------
// 1. GIỚI THIỆU VỀ ZEROMALL VIỆT NAM (/about)
// -----------------------------------------------------------------------------
export const AboutZeroMallPage: React.FC = () => {
  const pillars = [
    {
      icon: <Sparkles className="w-5 h-5 text-emerald-600" />,
      title: 'Phòng Thử Đồ AI (Virtual Try-On)',
      desc: 'Cho phép khách hàng tải ảnh cá nhân để xem trước phom dáng, độ vừa vặn và phối màu trang phục trước khi đặt mua, giảm thiểu tối đa rủi ro hoàn hàng.',
    },
    {
      icon: <Bot className="w-5 h-5 text-emerald-600" />,
      title: 'Trợ lý Mua Sắm & Kiểm Duyệt ZeroAI',
      desc: 'Hỗ trợ tư vấn sản phẩm theo nhu cầu thực tế, đồng thời kiểm duyệt tự động hình ảnh & nội dung đăng bán để ngăn chặn hàng giả, hàng cấm.',
    },
    {
      icon: <Truck className="w-5 h-5 text-emerald-600" />,
      title: 'Mạng Lưới Giao Vận ZeroExpress (ZMX)',
      desc: 'Theo dõi hành trình vận đơn minh bạch từng chặng từ Shop, Bưu cục lấy hàng, Trung tâm phân loại tự động SOC đến tận tay người nhận.',
    },
    {
      icon: <Wallet className="w-5 h-5 text-emerald-600" />,
      title: 'Ví ZeroPay & Đối Soát Minh Bạch',
      desc: 'Thanh toán linh hoạt COD / Ví ZeroPay, cơ chế tạm giữ tiền bảo vệ người mua và đối soát dòng tiền tự động cho nhà bán hàng.',
    },
  ]

  return (
    <InfoPageLayout
      group="about"
      title="Giới Thiệu Về ZeroMall Việt Nam"
      subtitle="Nền tảng thương mại điện tử thế hệ mới kết hợp trí tuệ nhân tạo (AI) và hệ sinh thái giao vận khép kín ZeroExpress."
      updatedAt="12/2026"
    >
      {/* Vision & Mission */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-4 shadow-2xs">
        <h2 className="text-lg font-bold text-slate-900">Sứ mệnh của ZeroMall</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          <strong>ZeroMall Việt Nam</strong> được xây dựng với mục tiêu nâng tầm trải nghiệm mua sắm trực tuyến
          bằng công nghệ thực chất. Thay vì để người mua phải đắn đo khi chọn size, phối màu hay lo lắng về chất lượng
          sản phẩm, ZeroMall tích hợp trực tiếp <strong>Phòng Thử Đồ AI</strong>, <strong>Trợ lý ZeroAI</strong> và
          hệ thống giao vận <strong>ZeroExpress (ZMX)</strong> trên cùng một nền tảng thống nhất.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          Với nhà bán hàng, ZeroMall cung cấp bộ công cụ quản trị gian hàng toàn diện từ đăng sản phẩm chuẩn hóa,
          quản lý chương trình Flash Sale / Voucher đến đối soát doanh thu và ví Shop minh bạch theo từng đơn hàng.
        </p>
      </section>

      {/* 4 Core Pillars */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">4 Trụ Cột Công Nghệ Của Hệ Sinh Thái</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-2.5 shadow-2xs"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Corporate Info */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-4 shadow-2xs">
        <h2 className="text-lg font-bold text-slate-900">Thông Tin Pháp Nhân &amp; Liên Hệ</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-100">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800 mb-0.5">Công ty TNHH ZeroMall Việt Nam</p>
              <p>Tầng 28, Tòa nhà Trung tâm Lotte Hà Nội, 54 Liễu Giai, Phường Cống Vị, Quận Ba Đình, Hà Nội.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-100">
            <Mail className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800 mb-0.5">Kênh hỗ trợ &amp; hợp tác</p>
              <p>Email: support@zeromall.id.vn • Mã số doanh nghiệp: 0102030405</p>
            </div>
          </div>
        </div>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            to="/virtual-tryon"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
          >
            Trải nghiệm Phòng Thử Đồ AI
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/seller"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
          >
            Đăng ký Kênh Người Bán
          </Link>
        </div>
      </section>
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 2. TUYỂN DỤNG (/careers)
// -----------------------------------------------------------------------------
interface JobRole {
  id: string
  title: string
  department: 'Kỹ thuật & AI' | 'Vận hành Logistics' | 'Sản phẩm & Thiết kế' | 'Chăm sóc Khách hàng'
  location: string
  type: string
  summary: string
  requirements: string[]
}

const OPEN_ROLES: JobRole[] = [
  {
    id: 'ai-cv-engineer',
    title: 'AI Computer Vision Engineer (Virtual Try-On)',
    department: 'Kỹ thuật & AI',
    location: 'Hà Nội / TP.HCM (Hybrid)',
    type: 'Toàn thời gian',
    summary: 'Nghiên cứu và tối ưu pipeline thử đồ ảo AI (Pose Estimation, Human Parsing, Diffusion Inpainting) cùng hệ thống kiểm duyệt hình ảnh đa phương thức.',
    requirements: [
      'Kinh nghiệm Python, PyTorch, OpenCV và các mô hình CLIP / Diffusion.',
      'Hiểu biết về tối ưu latency inference trên GPU/CPU và Docker.',
    ],
  },
  {
    id: 'backend-microservices',
    title: 'Senior Backend Engineer (NestJS / Microservices)',
    department: 'Kỹ thuật & AI',
    location: 'TP.HCM / Hà Nội',
    type: 'Toàn thời gian',
    summary: 'Phát triển kiến trúc microservices chịu tải cao cho Order, Payment, Discount và Delivery sử dụng PostgreSQL, Redis Lua, Kafka và Kong Gateway.',
    requirements: [
      'Thành thạo TypeScript, NestJS, Prisma ORM và thiết kế transaction an toàn.',
      'Có kinh nghiệm xử lý concurrency, chống oversell và tối ưu truy vấn SQL.',
    ],
  },
  {
    id: 'soc-ops-lead',
    title: 'Chuyên Viên Điều Phối Trung Tâm Phân Loại (SOC Operations)',
    department: 'Vận hành Logistics',
    location: 'TP.HCM / Hà Nội / Đà Nẵng',
    type: 'Toàn thời gian',
    summary: 'Giám sát luồng nhập - xuất kho, tối ưu tuyến xe tải liên vùng Linehaul và đối soát COD trên hệ thống ZeroExpress (ZMX).',
    requirements: [
      'Có kinh nghiệm vận hành kho bãi, chuyển phát nhanh hoặc logistics TMĐT.',
      'Kỹ năng phân tích số liệu SLA và phối hợp xử lý sự cố vận đơn.',
    ],
  },
  {
    id: 'product-designer',
    title: 'Product Designer (UI/UX)',
    department: 'Sản phẩm & Thiết kế',
    location: 'TP.HCM (Hybrid)',
    type: 'Toàn thời gian',
    summary: 'Thiết kế trải nghiệm mua sắm, luồng thanh toán đa voucher và công cụ quản trị cho Kênh Người Bán & ZeroExpress.',
    requirements: [
      'Thành thạo Figma, xây dựng Design System và kiểm thử usability.',
      'Tư duy hệ thống, ưu tiên trải nghiệm rõ ràng và tối giản.',
    ],
  },
  {
    id: 'cskh-dispute',
    title: 'Chuyên Viên Chăm Sóc Khách Hàng & Giải Quyết Khiếu Nại',
    department: 'Chăm sóc Khách hàng',
    location: 'TP.HCM / Hà Nội',
    type: 'Toàn thời gian',
    summary: 'Tiếp nhận hỗ trợ trực tuyến, thẩm định khiếu nại trả hàng/hoàn tiền công bằng giữa Người mua và Shop dựa trên bằng chứng đối soát.',
    requirements: [
      'Giao tiếp rõ ràng, trung thực, xử lý tình huống bình tĩnh và khách quan.',
      'Ưu tiên ứng viên có kinh nghiệm CSKH trên sàn thương mại điện tử.',
    ],
  },
]

export const CareersPage: React.FC = () => {
  const [selectedDept, setSelectedDept] = useState<string>('Tất cả')
  const [applyingJob, setApplyingJob] = useState<JobRole | null>(null)
  const [applicantName, setApplicantName] = useState('')
  const [applicantEmail, setApplicantEmail] = useState('')
  const [applicantNote, setApplicantNote] = useState('')
  const [submittedJobTitle, setSubmittedJobTitle] = useState<string | null>(null)

  const departments = ['Tất cả', 'Kỹ thuật & AI', 'Vận hành Logistics', 'Sản phẩm & Thiết kế', 'Chăm sóc Khách hàng']
  const filteredJobs =
    selectedDept === 'Tất cả' ? OPEN_ROLES : OPEN_ROLES.filter((j) => j.department === selectedDept)

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!applyingJob || !applicantName.trim() || !applicantEmail.trim()) return
    setSubmittedJobTitle(applyingJob.title)
    setApplyingJob(null)
    setApplicantName('')
    setApplicantEmail('')
    setApplicantNote('')
  }

  return (
    <InfoPageLayout
      group="about"
      title="Tuyển Dụng Tại ZeroMall"
      subtitle="Cùng xây dựng nền tảng thương mại điện tử ứng dụng AI và mạng lưới logistics minh bạch hàng đầu Việt Nam."
      updatedAt="12/2026"
    >
      {/* Benefits */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            title: 'Môi trường kỹ thuật thực chiến',
            desc: 'Làm việc trực tiếp với hệ thống Microservices, AI Vision, Kafka, Redis và dữ liệu thực tế.',
          },
          {
            title: 'Chế độ đãi ngộ minh bạch',
            desc: 'Lương thưởng cạnh tranh theo năng lực, bảo hiểm sức khỏe toàn diện và review định kỳ 2 lần/năm.',
          },
          {
            title: 'Linh hoạt & tôn trọng hiệu quả',
            desc: 'Hỗ trợ làm việc Hybrid, ngân sách đào tạo chứng chỉ công nghệ và không gian sáng tạo mở.',
          },
        ].map((b) => (
          <div key={b.title} className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-1.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">{b.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{b.desc}</p>
          </div>
        ))}
      </section>

      {submittedJobTitle && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-3">
          <span>
            Đã ghi nhận hồ sơ quan tâm cho vị trí <strong>{submittedJobTitle}</strong>. Bộ phận Tuyển dụng ZeroMall sẽ liên hệ qua email trong 2–3 ngày làm việc!
          </span>
          <button
            type="button"
            onClick={() => setSubmittedJobTitle(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Filter & Open Roles */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-600" />
            Vị Trí Đang Tuyển ({filteredJobs.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  selectedDept === dept
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredJobs.map((job) => (
            <div key={job.id} className="py-5 first:pt-2 last:pb-0 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900">{job.title}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      {job.department}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {job.type}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setApplyingJob(job)}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-xs font-semibold transition cursor-pointer shrink-0 self-start"
                >
                  Ứng tuyển ngay
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{job.summary}</p>
              <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                {job.requirements.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Apply Modal */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Ứng tuyển vị trí</h3>
                <p className="text-xs text-emerald-700 font-semibold">{applyingJob.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyingJob(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleApplySubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email liên hệ *</label>
                <input
                  type="email"
                  required
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Link CV / Portfolio &amp; Giới thiệu ngắn</label>
                <textarea
                  rows={3}
                  value={applicantNote}
                  onChange={(e) => setApplicantNote(e.target.value)}
                  placeholder="Đính kèm link LinkedIn, GitHub hoặc giới thiệu kinh nghiệm nổi bật..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                >
                  Gửi hồ sơ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 3. ĐIỀU KHOẢN ZEROMALL (/terms)
// -----------------------------------------------------------------------------
export const TermsPage: React.FC = () => {
  const sections = [
    {
      title: '1. Phạm vi áp dụng & Chấp nhận điều khoản',
      points: [
        'Khi đăng ký tài khoản, truy cập hoặc thực hiện giao dịch trên ZeroMall (bao gồm Kênh Người Mua, Kênh Người Bán và ZeroExpress), bạn đồng ý tuân thủ các Điều khoản Dịch vụ này và chính sách liên quan.',
        'Người dùng phải đủ năng lực hành vi dân sự theo quy định pháp luật Việt Nam và cung cấp thông tin chính xác, trung thực khi tạo tài khoản.',
      ],
    },
    {
      title: '2. Quyền & Nghĩa vụ của Người mua',
      points: [
        'Được cung cấp thông tin minh bạch về giá bán, phí vận chuyển, mã giảm giá và tiến trình giao hàng trên ZeroExpress.',
        'Có quyền kiểm tra tình trạng đơn hàng và gửi yêu cầu Trả hàng / Hoàn tiền trong thời hạn quy định nếu sản phẩm sai mô tả, hư hỏng hoặc thiếu hàng.',
        'Không sử dụng công cụ gian lận mã khuyến mãi, đặt đơn ảo hoặc lợi dụng chính sách hoàn tiền trái quy định.',
      ],
    },
    {
      title: '3. Quyền & Nghĩa vụ của Người bán (Shop)',
      points: [
        'Đảm bảo sản phẩm đăng bán có nguồn gốc rõ ràng, hình ảnh thực tế khớp đúng tên và ngành hàng, vượt qua kiểm duyệt tự động của ZeroAI.',
        'Đóng gói hàng hóa đúng quy cách và bàn giao đúng hạn cho đơn vị vận chuyển ZeroExpress (ZMX).',
        'Tuân thủ biểu phí sàn, phí Freeship Xtra (nếu đăng ký) và nghĩa vụ thuế theo quy định hiện hành.',
      ],
    },
    {
      title: '4. Danh mục hàng hóa cấm kinh doanh',
      points: [
        'Tuyệt đối cấm đăng bán vũ khí, súng đạn, dao kiếm sát thương, pháo nổ, chất kích thích / ma túy, tiền giả, thiết bị quay lén ngụy trang và các mặt hàng vi phạm pháp luật Việt Nam.',
        'Hệ thống kiểm duyệt hình ảnh và nội dung ZeroAI sẽ tự động chặn đăng bán và báo cáo lên bộ phận CSKH / Quản trị để khóa gian hàng vi phạm nghiêm trọng.',
      ],
    },
    {
      title: '5. Cơ chế giải quyết tranh chấp',
      points: [
        'Mọi tranh chấp phát sinh giữa Người mua và Người bán được tiếp nhận trực tiếp tại cổng Tranh chấp / CSKH ZeroMall dựa trên ảnh/video bằng chứng mở hộp và nhật ký vận đơn ZMX.',
        'Quyết định hoàn tiền hoặc giải ngân được thực hiện minh bạch thông qua hệ thống Sổ cái (Ledger) của Ví ZeroPay.',
      ],
    },
  ]

  return (
    <InfoPageLayout
      group="about"
      title="Điều Khoản Dịch Vụ ZeroMall"
      subtitle="Các quy định pháp lý, quyền và nghĩa vụ áp dụng cho Người mua, Người bán và đối tác trên sàn thương mại điện tử ZeroMall."
      updatedAt="12/2026"
    >
      <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Vui lòng đọc kỹ Điều khoản Dịch vụ trước khi sử dụng nền tảng. Việc tiếp tục sử dụng ZeroMall đồng nghĩa với việc bạn chấp nhận các quy định dưới đây.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-6 shadow-2xs">
        {sections.map((sec) => (
          <section key={sec.title} className="space-y-2.5 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-600 shrink-0" />
              {sec.title}
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {sec.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </InfoPageLayout>
  )
}

// -----------------------------------------------------------------------------
// 4. CHÍNH SÁCH BẢO MẬT (/privacy)
// -----------------------------------------------------------------------------
export const PrivacyPolicyPage: React.FC = () => {
  const highlights = [
    {
      icon: <Lock className="w-5 h-5 text-emerald-600" />,
      title: 'Mã hóa kết nối & xác thực an toàn',
      desc: 'Toàn bộ lưu lượng được truyền qua HTTPS/TLS, mật khẩu băm an toàn và bảo vệ tiêu đề CSP, X-Frame-Options, nosniff.',
    },
    {
      icon: <Eye className="w-5 h-5 text-emerald-600" />,
      title: 'Cam kết riêng tư Phòng Thử Đồ AI',
      desc: 'Ảnh chân dung/toàn thân bạn tải lên chỉ phục vụ duy nhất mục đích mô phỏng thử trang phục cho chính bạn, không chia sẻ cho bên thứ ba.',
    },
    {
      icon: <Database className="w-5 h-5 text-emerald-600" />,
      title: 'Kiểm soát dữ liệu cá nhân',
      desc: 'Bạn có quyền xem, chỉnh sửa địa chỉ nhận hàng, quản lý tài khoản ngân hàng hoặc yêu cầu xóa dữ liệu cá nhân bất cứ lúc nào.',
    },
  ]

  return (
    <InfoPageLayout
      group="about"
      title="Chính Sách Bảo Mật Thông Tin"
      subtitle="ZeroMall cam kết tôn trọng và bảo vệ tuyệt đối quyền riêng tư, dữ liệu cá nhân và thông tin thanh toán của khách hàng."
      updatedAt="12/2026"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {highlights.map((h) => (
          <div key={h.title} className="bg-white rounded-xl border border-slate-200/80 p-5 space-y-2 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
              {h.icon}
            </div>
            <h3 className="text-sm font-bold text-slate-900">{h.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{h.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 space-y-6 shadow-2xs text-xs sm:text-sm text-slate-600 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            1. Thông tin chúng tôi thu thập
          </h2>
          <p>
            ZeroMall chỉ thu thập các thông tin cần thiết để vận hành đơn hàng và bảo vệ tài khoản: họ tên, email,
            số điện thoại, địa chỉ giao nhận, lịch sử đơn hàng và thông tin tài khoản ngân hàng phục vụ rút tiền/hoàn tiền.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Mục đích sử dụng dữ liệu</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Xử lý đặt hàng, thanh toán Ví ZeroPay, áp dụng mã giảm giá và giao nhận qua ZeroExpress.</li>
            <li>Cung cấp tính năng Phòng Thử Đồ AI và gợi ý sản phẩm phù hợp qua Trợ lý ZeroAI.</li>
            <li>Phòng chống gian lận, phát hiện bất thường giao dịch và hỗ trợ giải quyết khiếu nại CSKH.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Lưu trữ &amp; Chia sẻ với bên thứ ba</h2>
          <p>
            ZeroMall không bán hoặc cho thuê thông tin cá nhân của khách hàng. Dữ liệu giao nhận chỉ được chia sẻ ở mức tối thiểu
            cần thiết cho Nhà bán hàng và đơn vị vận chuyển ZeroExpress để thực hiện giao hàng đúng địa chỉ.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Liên hệ về quyền riêng tư</h2>
          <p>
            Nếu bạn có câu hỏi hoặc yêu cầu liên quan đến bảo mật dữ liệu cá nhân, vui lòng liên hệ đội ngũ CSKH ZeroMall
            qua email <strong>privacy@zeromall.id.vn</strong> hoặc gửi yêu cầu tại{' '}
            <Link to="/help" className="text-emerald-600 font-semibold hover:underline">
              Trung Tâm Trợ Giúp ZeroMall
            </Link>.
          </p>
        </section>
      </div>
    </InfoPageLayout>
  )
}
