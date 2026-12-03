import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { IllustrationFrame } from '@/components/illustration-frame';
import { getLocale } from '@/lib/i18n/server';
import { getGame, games } from '../concept-data';
import { conceptText } from '../concept-translations';

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return games.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const game = getGame((await params).slug); const locale = await getLocale(); return { title: `${game?.title ?? (locale === 'en' ? 'Concept' : 'Ý tưởng')} | GAME9K` }; }
export default async function ConceptPage({ params }: Props) {
  const game = getGame((await params).slug); if (!game) notFound();
  const locale = await getLocale(); const t = (s: string) => conceptText(s, locale);
  return <main className="shell concept-shell">
    <SiteHeader active="discover"><Link className="login-cta" href="/concepts">{locale === 'en' ? 'All concepts' : 'Tất cả ý tưởng'}</Link></SiteHeader>
    <section id="main-content" tabIndex={-1} className="concept-detail-hero">
      <div><p className="concept-meta">{t(game.category)} · {t(game.age)} · {t(game.format)}</p><h1>{game.title}</h1><p className="intro">{t(game.subtitle)}</p><p>{t(game.description)}</p>
        <p className="concept-notice">{locale === 'en' ? 'Illustrative concept only: not playable, published or approved. Age, mechanics and learning goals are proposals, not verified outcomes.' : 'Chỉ là ý tưởng minh họa: chưa thể chơi, chưa xuất bản hoặc được phê duyệt. Độ tuổi, cơ chế và mục tiêu học tập là đề xuất, chưa phải kết quả được xác minh.'}</p>
      </div>
      <figure className="illustration-exhibit"><IllustrationFrame kind="anatomy" name={game.anatomy} locale={locale} title={locale === 'en' ? `Interactive Anatomy illustration for ${game.title}` : `Minh họa Anatomy tương tác cho ${game.title}`} /><figcaption>{locale === 'en' ? 'Illustration, not gameplay.' : 'Minh họa, không phải màn chơi.'} <a href="/anatomy/THIRD_PARTY_NOTICES.txt">Anatomy · MIT</a></figcaption></figure>
    </section>
    <section className="page-panel"><h2>{locale === 'en' ? 'Learning goals (proposed)' : 'Mục tiêu học tập dự kiến'}</h2><p>{t(game.learning)}</p><p>{t(game.story)}</p></section>
    <section className="page-panel"><h2>{locale === 'en' ? 'Proposed mechanics' : 'Cơ chế dự kiến'}</h2><ol>{game.mechanics.map(item => <li key={item}>{t(item)}</li>)}</ol><h2>{locale === 'en' ? 'Values' : 'Giá trị'}</h2><p>{game.values.map(t).join(' · ')}</p></section>
    <footer><Link href="/concepts">{locale === 'en' ? 'Back to concepts' : 'Về danh sách ý tưởng'}</Link><Link href="/games">{locale === 'en' ? 'Published catalogue' : 'Danh mục đã xuất bản'}</Link></footer>
  </main>;
}
