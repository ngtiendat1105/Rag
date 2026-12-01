import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, Download, FileSearch, LockKeyhole, MailCheck, MessageSquare, ShieldCheck } from 'lucide-react'
import BrandMark from '@/components/tuan/ui/BrandMark'
import theme from '@/components/tuan/ui/theme.module.css'
import styles from './public-site.module.css'
import { WorkspacePreview } from './WorkspacePreview'

const capabilities = [
  { icon: FileSearch, title: 'Đọc nguồn ngay cạnh câu trả lời', description: 'Xem điều, khoản và trang được dẫn. Mở văn bản khi có bản xem trước để đối chiếu trước khi áp dụng.' },
  { icon: MessageSquare, title: 'Hỏi bằng tiếng Việt', description: 'Mô tả tình huống bằng lời của bạn. Thêm tên văn bản hoặc phòng ban để truy vấn cụ thể hơn.' },
  { icon: Download, title: 'Lưu lại cuộc tra cứu', description: 'Tìm trong lịch sử, lưu trữ hoặc xuất hội thoại khi cần trao đổi với đồng nghiệp.' },
]

const steps = [
  { title: 'Đặt câu hỏi', description: 'Nêu tình huống, tên văn bản hoặc phòng ban liên quan.' },
  { title: 'Đọc phần tổng hợp', description: 'Xem nội dung Legal AI tìm được cùng các tài liệu được dẫn.' },
  { title: 'Đối chiếu văn bản', description: 'Mở nguồn gốc và kiểm tra ngữ cảnh trước khi sử dụng.' },
]

export default function HomePage() {
  return (
    <div className={`${theme.theme} ${styles.site} ${styles.home}`}>
      <a href="#main" className={styles.skipLink}>Đến nội dung chính</a>
      <header className={styles.header}>
        <div className={`${styles.container} ${styles.navigation}`}>
          <Link href="/" className={styles.brand} aria-label="Legal AI, trang chủ">
            <BrandMark size={36} /> Legal AI
          </Link>
          <nav className={styles.navLinks} aria-label="Trang chủ">
            <a href="#features">Tính năng</a>
            <a href="#workflow">Cách sử dụng</a>
            <a href="#security">Quyền truy cập</a>
          </nav>
          <Link href="/login" className={`${theme.primaryButton} ${styles.homePress}`}>
            Đăng nhập <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <h1 id="home-title">
                <span>Hỏi về pháp luật.</span>{' '}
                <span className={styles.heroAccent}>Tìm đến căn cứ.</span>
              </h1>
              <p className={styles.heroDescription}>Tra cứu văn bản pháp luật và quy định nội bộ của doanh nghiệp. Xem câu trả lời cùng nguồn để đối chiếu.</p>
              <div className={styles.heroActions}>
                <Link href="/login" className={`${styles.lightButton} ${styles.homePress}`}>
                  Bắt đầu tra cứu <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a href="#workflow" className={`${styles.heroLink} ${styles.homePress}`}>Xem cách sử dụng <ArrowDown size={16} aria-hidden="true" /></a>
              </div>
            </div>

            <WorkspacePreview />
          </div>
        </section>

        <section id="features" className={`${styles.container} ${styles.features}`} aria-labelledby="features-title">
          <h2 id="features-title">Từ câu hỏi đến văn bản gốc</h2>
          <div className={styles.featureGrid}>
            <div className={styles.featureList}>
              {capabilities.map(({ icon: Icon, title, description }) => (
                <article key={title}>
                  <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                  <div><h3>{title}</h3><p>{description}</p></div>
                </article>
              ))}
            </div>
            <div className={styles.featureVisual}>
              <Image src="/images/legal-ai-balance.webp" alt="" fill sizes="(max-width: 760px) 90vw, (max-width: 1280px) 42vw, 480px" />
            </div>
          </div>
        </section>

        <section id="workflow" className={styles.workflow} aria-labelledby="workflow-title">
          <div className={`${styles.container} ${styles.workflowGrid}`}>
            <div>
              <h2 id="workflow-title">Tra cứu trong ba bước</h2>
              <Link href="/login" className={`${styles.inlineLink} ${styles.homePress}`}>Vào Legal AI <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <ol role="list">
              {steps.map(({ title, description }) => (
                <li key={title}><h3>{title}</h3><p>{description}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section id="security" className={`${styles.container} ${styles.access}`} aria-labelledby="access-title">
          <div className={styles.accessContent}>
            <ShieldCheck size={28} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <h2 id="access-title">Quyền truy cập nội bộ</h2>
              <p>Tài khoản do doanh nghiệp cấp để truy cập Legal AI.</p>
            </div>
          </div>
          <div className={styles.accessDetails}>
            <ul>
              <li><MailCheck size={19} aria-hidden="true" /> Xác thực bằng mã OTP qua email</li>
              <li><LockKeyhole size={19} aria-hidden="true" /> Quyền truy cập theo vai trò được cấp</li>
            </ul>
            <Link href="/register" className={`${styles.lightButton} ${styles.homePress}`}>Cách đăng ký tài khoản <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <span><BrandMark size={21} /> Legal AI</span>
          <p>© {new Date().getFullYear()} Legal AI</p>
        </div>
      </footer>
    </div>
  )
}
