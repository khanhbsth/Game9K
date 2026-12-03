import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { getLocale } from '@/lib/i18n/server';
import { games } from './concept-data';
import { conceptText } from './concept-translations';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: locale === 'en' ? 'Game concepts | GAME9K' : 'Ý tưởng game | GAME9K', description: locale === 'en' ? 'Explore six illustrative game concepts.' : 'Khám phá sáu ý tưởng game minh họa.' };
}

export default async function ConceptsPage() {
  const locale = await getLocale();
  return <main className="shell concept-shell">
    <SiteHeader active="discover"><Link className="login-cta" href="/games">{locale === 'en' ? 'Published games' : 'Game đã xuất bản'}</Link></SiteHeader>
    <section id="main-content" tabIndex={-1} className="catalog-hero">
      <h1>{locale === 'en' ? 'A register of game concepts.' : 'Sổ đăng ký ý tưởng game.'}</h1>
      <p className="intro">{locale === 'en' ? 'Six ideas for discussion, adapted from the Game9K-Theme prototype.' : 'Sáu ý tưởng để thảo luận, được chuyển thể từ prototype Game9K-Theme.'}</p>
      <p className="concept-notice">{locale === 'en' ? 'Concepts only: these are not playable games, published titles or evidence of review approval. Ages and mechanics are proposals.' : 'Chỉ là ý tưởng: đây không phải game có thể chơi, game đã xuất bản hay bằng chứng đã được phê duyệt. Độ tuổi và cơ chế chỉ là đề xuất.'}</p>
    </section>
    <section className="concept-register" aria-label={locale === 'en' ? 'Game concepts' : 'Ý tưởng game'}>
      {games.map(game => <article className="concept-card" key={game.slug}>
        <div><p className="concept-meta">{conceptText(game.category, locale)} · {conceptText(game.age, locale)}</p><h2><Link href={`/concepts/${game.slug}`}>{game.title}</Link></h2><p>{conceptText(game.subtitle, locale)}</p></div>
        <p>{conceptText(game.description, locale)}</p>
        <Link href={`/concepts/${game.slug}`}>{locale === 'en' ? 'View concept' : 'Xem ý tưởng'} <span aria-hidden="true">↗</span></Link>
      </article>)}
    </section>
    <footer><span>GAME9K · {locale === 'en' ? 'Concept register' : 'Sổ ý tưởng'}</span><Link href="/exhibits">{locale === 'en' ? 'Folio exhibits' : 'Trưng bày Folio'}</Link></footer>
  </main>;
}
