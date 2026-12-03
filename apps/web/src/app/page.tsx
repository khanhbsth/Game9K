import { getLocale } from '@/lib/i18n/server';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { TestRigObject } from '@/components/test-rig/TestRigObject';

const pillars = [
  { code: 'K1', title: 'Khám phá tri thức', detail: 'Game giáo dục được tuyển chọn theo độ tuổi, chủ đề và mục tiêu học tập.' },
  { code: 'K2', title: 'Phát triển cùng nhau', detail: 'Tìm hiểu định hướng Passport cho hành trình học tập của bạn.' },
  { code: 'K3', title: 'Sáng tạo tương lai', detail: 'Tìm hiểu định hướng Creator Studio, Launchpad và quy trình thẩm định.' },
];

const pillarEnglish: Record<string, { title: string; detail: string }> = {
  "K1": { title: "Discover knowledge", detail: "Educational games curated by age, subject and learning goals." },
  "K2": { title: "Grow together", detail: "Explore the planned Passport for your learning journey." },
  "K3": { title: "Create the future", detail: "Explore the direction for Creator Studio, Launchpad and game review." }
};

export default async function Home() {
  const locale = await getLocale();
  return (
    <main className="shell home-shell">
      <SiteHeader>
        <Link className="login-cta" href="/games">{locale === "en" ? "Explore games" : "Khám phá game"}</Link>
        <Link className="primary" href="/login">{locale === "en" ? "Join GAME9K" : "Tham gia GAME9K"}</Link>
      </SiteHeader>

      <section id="main-content" tabIndex={-1} className="hero">
        <div className="hero-copy">
          <h1>{locale === "en" ? "Play thoughtfully. Learn through experience." : "Chơi có chọn lọc. Học qua trải nghiệm."}</h1>
          <p className="intro">{locale === "en" ? "A carefully curated space for educational games, where children learn through discovery and creativity." : "Một không gian game giáo dục được tuyển chọn kỹ lưỡng, nơi trẻ học bằng cách khám phá và sáng tạo."}</p>
          <div className="actions">
            <Link className="primary" href="/games">{locale === "en" ? "Find a game" : "Tìm game phù hợp"}</Link>
            <span className="status">{locale === "en" ? "Learning through play" : "Nền tảng học tập qua trò chơi"}</span>
          </div>
        </div>

        <div className="home-field-guide">
          <div className="home-field-guide-caption"><span>{locale === 'en' ? 'A considered place to play' : 'Một không gian chơi có chọn lọc'}</span><span>GAME9K</span></div>
          <div className="home-landscape-scene">
          <div className="home-landscape" aria-hidden="true">
            <div className="home-landscape-sun" />
            <div className="home-landscape-hill home-landscape-hill-back" />
            <div className="home-landscape-hill home-landscape-hill-front" />
            <div className="home-landscape-path" />
            <div className="home-landscape-gate"><span /><span /><span /></div>
          </div>
          <div className="home-rig-card">
            <div className="home-rig-heading"><span>{locale === 'en' ? 'INTERACTIVE OBJECT / 06' : 'VẬT THỂ TƯƠNG TÁC / 06'}</span><strong>{locale === 'en' ? 'TEST RIG / PRESS & PULL' : 'GIÀN THỬ / NHẤN & KÉO'}</strong></div>
            <div className="home-rig-frame"><TestRigObject locale={locale} /></div>
            <div className="home-rig-footer"><span>{locale === 'en' ? 'Press and drag, or use Space and arrow keys.' : 'Nhấn kéo, hoặc dùng Space và phím mũi tên.'}</span> <a href="/anatomy/THIRD_PARTY_NOTICES.txt">Anatomy · MIT</a></div>
          </div>
          </div>
          <p className="home-field-guide-note">{locale === 'en' ? 'Curiosity, creativity and care.' : 'Tò mò, sáng tạo và quan tâm.'}</p>
        </div>
      </section>

      <section id="pillars" className="pillar-section">
        <h2 className="section-heading">{locale === "en" ? "More than a place to play." : "Không chỉ là nơi để chơi."}</h2>
        <div className="grid">
          {pillars.map((item) => (
            <article className="pillar" key={item.code}>
              <p>{item.code}</p>
              <h3>{locale === "en" ? pillarEnglish[item.code].title : item.title}</h3>
              <span>{locale === "en" ? pillarEnglish[item.code].detail : item.detail}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="home-creator-band" aria-labelledby="home-creator-title">
        <div className="home-creator-copy">
          <h2 id="home-creator-title">{locale === 'en' ? 'Make space for meaningful play.' : 'Mở lối cho những ý tưởng ý nghĩa.'}</h2>
          <p>{locale === 'en' ? 'Learn about the planned review process for educational games and the direction for Launchpad.' : 'Tìm hiểu quy trình thẩm định game giáo dục dự kiến và định hướng của Launchpad.'}</p>
          <div className="home-creator-actions">
            <Link className="primary" href="/creator">Creator Studio</Link>
            <Link className="home-creator-link" href="/launchpad">{locale === 'en' ? 'Explore Launchpad' : 'Tìm hiểu Launchpad'}</Link>
          </div>
        </div>
        <div className="home-creator-motif" aria-hidden="true"><span /><span /><span /></div>
      </section>

      <section className="concept-callout" aria-labelledby="home-exhibits-title">
        <div><h2 id="home-exhibits-title">{locale === 'en' ? 'Explore ideas and illustrations.' : 'Khám phá ý tưởng và minh họa.'}</h2><p>{locale === 'en' ? 'Visit six game concepts and four interactive Folio illustrations. These are prototypes, not published games.' : 'Xem sáu ý tưởng game và bốn minh họa Folio tương tác. Đây là prototype, không phải game đã xuất bản.'}</p></div>
        <div className="concept-callout-links"><Link href="/concepts">{locale === 'en' ? 'Game concepts' : 'Ý tưởng game'} ↗</Link><Link href="/exhibits">{locale === 'en' ? 'Folio exhibits' : 'Trưng bày Folio'} ↗</Link></div>
      </section>

      <footer>
        <span>{locale === "en" ? "GAME9K · Play thoughtfully, learn through experience" : "GAME9K · Chơi có chọn lọc, học bằng trải nghiệm"}</span>
        <span>{locale === "en" ? "Built for learners, families and creators" : "Được xây dựng cho người học, gia đình và nhà sáng tạo"}</span>
      </footer>
    </main>
  );
}
