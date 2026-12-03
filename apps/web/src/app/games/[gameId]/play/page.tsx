import { getLocale } from '@/lib/i18n/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';

import { loadGame } from '../game-data';
import { ServiceUnavailable } from '../service-unavailable';

export default async function GamePlayPage({ params }: { params: Promise<{ gameId: string }> }) {
  const locale = await getLocale();
  const { gameId } = await params;
  const result = await loadGame(gameId);
  if (result.status === 'not-found') notFound();
  if (result.status === 'unavailable') return <ServiceUnavailable locale={locale} />;
  const game = result.game;

  return (
    <main className="shell detail-shell">
      <SiteHeader active="discover"><Link className="login-cta" href={`/games/${game.game_id}`}>{locale === "en" ? "Back to game" : "Quay lại game"}</Link></SiteHeader>
      <section id="main-content" tabIndex={-1} className="game-detail-hero detail-theme-hero">
        <div className="detail-theme-copy">
        <p className="game-card-kicker">{game.studio_name} · {locale === "en" ? "Version" : "Phiên bản"} {game.version_no}</p>
        <h1>{game.title}</h1>
        {game.summary && <p className="intro">{game.summary}</p>}
        </div><SectionIllustration variant="game" />
      </section>
      <section className="catalog-empty play-status">
        <p className="game-card-kicker">{locale === "en" ? "Launch status" : "Trạng thái khởi chạy"}</p>
        <h2>{locale === "en" ? "Published. The play environment is being prepared." : "Đã xuất bản. Đang hoàn thiện môi trường chơi."}</h2>
        <p>{locale === "en" ? "GAME9K has not received a safe launch URL for this version. To protect players, it does not open build references or embed content from unverified sources." : "GAME9K chưa nhận được địa chỉ khởi chạy an toàn cho phiên bản này. Để bảo vệ người chơi, hệ thống không tự mở build reference hoặc nhúng nội dung từ nguồn chưa xác minh."}</p>
        <p>{locale === "en" ? "Publication does not mean the game is playable. The play button will appear when the runtime is connected and its source verified." : "Trạng thái xuất bản không đồng nghĩa với trạng thái có thể chơi. Khi Game Runtime được kết nối và kiểm tra nguồn chạy, nút chơi sẽ được bật tại đây."}</p>
        <Link className="game-card-link" href={`/games/${game.game_id}`}>{locale === "en" ? "View game details" : "Xem thông tin game"}</Link>
      </section>
      <footer><span>{locale === "en" ? "GAME9K · Safe game launch" : "GAME9K · Khởi chạy game an toàn"}</span><Link href="/games">{locale === "en" ? "Explore other games" : "Khám phá game khác"}</Link></footer>
    </main>
  );
}
