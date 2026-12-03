import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';
import { audienceText } from '../audience';

import { loadGame } from './game-data';
import { ServiceUnavailable } from './service-unavailable';

export async function generateMetadata({ params }: { params: Promise<{ gameId: string }> }): Promise<Metadata> {
  const locale = await getLocale();
  const { gameId } = await params;
  const result = await loadGame(gameId);
  const game = result.status === 'found' ? result.game : null;
  return {
    title: game ? `${game.title} | GAME9K` : result.status === 'unavailable' ? (locale === 'en' ? 'Game temporarily unavailable | GAME9K' : 'Game tạm thời chưa khả dụng | GAME9K') : (locale === 'en' ? 'Game not found | GAME9K' : 'Game không tồn tại | GAME9K'),
    description: game?.summary ?? (locale === 'en' ? 'Educational games curated by GAME9K.' : 'Game giáo dục được GAME9K tuyển chọn.'),
  };
}

function list(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string').slice(0, 12);
}

export default async function GameDetailPage({ params }: { params: Promise<{ gameId: string }> }) {
  const locale = await getLocale();
  const { gameId } = await params;
  const result = await loadGame(gameId);
  if (result.status === 'not-found') notFound();
  if (result.status === 'unavailable') return <ServiceUnavailable locale={locale} />;
  const game = result.game;
  return (
    <main className="shell detail-shell">
      <SiteHeader active="discover"><Link className="login-cta" href="/games">{locale === "en" ? "Game catalogue" : "Danh mục game"}</Link></SiteHeader>
      <section id="main-content" tabIndex={-1} className="game-detail-hero detail-theme-hero">
        <div className="detail-theme-copy">
        <p className="game-card-kicker">{game.studio_name} · {locale === "en" ? "Version" : "Phiên bản"} {game.version_no}</p>
        <h1>{game.title}</h1>
        {game.summary && <p className="intro">{game.summary}</p>}
        <Link className="login-cta" href={`/games/${game.game_id}/play`}>{locale === "en" ? "Check play availability" : "Kiểm tra khả năng chơi"}</Link>
        </div><SectionIllustration variant="game" />
      </section>
      {game.description && <section className="game-detail-section"><h2>{locale === "en" ? "About this game" : "Về trò chơi"}</h2><p>{game.description}</p></section>}
      <section className="game-detail-section">
        <h2>{locale === "en" ? "What will you learn?" : "Bạn sẽ học được gì?"}</h2>
        {list(game.learning_goals).length ? <ul>{list(game.learning_goals).map((goal) => <li key={goal}>{goal}</li>)}</ul> : <p>{locale === "en" ? "Learning goals will be updated." : "Thông tin mục tiêu học tập sẽ được cập nhật."}</p>}
      </section>
      <section className="game-detail-section">
        <h2>{locale === "en" ? "Who is it for?" : "Dành cho ai?"}</h2>
        <p>{audienceText(game.audience, locale)}</p>
      </section>
      <div className="game-tags">{list(game.subject_tags).map((tag) => <span key={tag}>{tag}</span>)}</div>
      <footer><span>{locale === "en" ? "GAME9K · Play thoughtfully" : "GAME9K · Chơi có chọn lọc"}</span><Link href="/games">{locale === "en" ? "Explore more games" : "Khám phá thêm game"}</Link></footer>
    </main>
  );
}
