import { getLocale } from '@/lib/i18n/server';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

const pillars = [
  { code: 'K1', title: 'Khám phá tri thức', detail: 'Game giáo dục được tuyển chọn theo độ tuổi, chủ đề và mục tiêu học tập.' },
  { code: 'K2', title: 'Phát triển cùng nhau', detail: 'Hành trình học tập ghi nhận tiến bộ và kết nối gia đình.' },
  { code: 'K3', title: 'Sáng tạo tương lai', detail: 'Creator Studio và Launchpad hỗ trợ quy trình phát triển game minh bạch.' },
];

const pillarEnglish: Record<string, { title: string; detail: string }> = {
  "K1": { title: "Discover knowledge", detail: "Educational games curated by age, subject and learning goals." },
  "K2": { title: "Grow together", detail: "A learning journey that tracks progress and connects families." },
  "K3": { title: "Create the future", detail: "Creator Studio and Launchpad support a transparent game development process." }
};

export default async function Home() {
  const locale = await getLocale();
  return (
    <main className="shell home-shell">
      <SiteHeader>
        <span className="tag">Know · Kinship · Create</span>
        <Link className="login-cta" href="/games">{locale === "en" ? "Explore games" : "Khám phá game"}</Link>
        <Link className="primary" href="/login">{locale === "en" ? "Join GAME9K" : "Tham gia GAME9K"}</Link>
      </SiteHeader>

      <section className="hero">
        <div className="hero-copy">
          <h1>{locale === "en" ? "Play thoughtfully. Learn through experience." : "Chơi có chọn lọc. Học qua trải nghiệm."}</h1>
          <p className="intro">{locale === "en" ? "A carefully curated space for educational games, where children learn through discovery and creativity." : "Một không gian game giáo dục được tuyển chọn kỹ lưỡng, nơi trẻ học bằng cách khám phá và sáng tạo."}</p>
          <div className="actions">
            <Link className="primary" href="/games">{locale === "en" ? "Find a game" : "Tìm game phù hợp"}</Link>
            <span className="status">{locale === "en" ? "Learning through play" : "Nền tảng học tập qua trò chơi"}</span>
          </div>
        </div>

        <aside className="hero-index" aria-label={locale === "en" ? "The three GAME9K pillars" : "Ba trụ cột GAME9K"}>
          <h2 className="hero-index-heading">{locale === "en" ? "One journey. Three values." : "Một hành trình. Ba giá trị."}</h2>
          {pillars.map((item) => (
            <div className="hero-index-row" key={item.code}>
              <span className="hero-index-code">{item.code}</span>
              <strong>{locale === "en" ? pillarEnglish[item.code].title : item.title}</strong>
              <span>{locale === "en" ? pillarEnglish[item.code].detail : item.detail}</span>
            </div>
          ))}
        </aside>
      </section>

      <section id="pillars" className="pillar-section">
        <h2 className="section-heading">{locale === "en" ? "More than a place to play." : "Không chỉ là nơi để chơi."}</h2>
        <div className="grid">
          {pillars.map((item) => (
            <article className="pillar" key={item.code}>
              <p>{item.code}</p>
              <h2>{locale === "en" ? pillarEnglish[item.code].title : item.title}</h2>
              <span>{locale === "en" ? pillarEnglish[item.code].detail : item.detail}</span>
            </article>
          ))}
        </div>
      </section>

      <footer>
        <span>{locale === "en" ? "GAME9K · Play thoughtfully, learn through experience" : "GAME9K · Chơi có chọn lọc, học bằng trải nghiệm"}</span>
        <span>{locale === "en" ? "Built for learners, families and creators" : "Được xây dựng cho người học, gia đình và nhà sáng tạo"}</span>
      </footer>
    </main>
  );
}
