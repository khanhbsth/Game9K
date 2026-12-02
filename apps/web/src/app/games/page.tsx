import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Explore games | GAME9K", "description": "Explore educational games reviewed and published by GAME9K."} : {"title": "Khám phá game | GAME9K", "description": "Khám phá các game giáo dục đã được GAME9K thẩm định và xuất bản."};
}

type Game = {
  game_id: string;
  title: string;
  summary: string | null;
  audience: unknown;
  learning_goals: unknown;
  subject_tags: unknown;
  studio_name: string;
  version_no: string;
  published_at: string | null;
};
type SubjectFacet = { subject: string; game_count: number };
type CatalogResponse = {
  items: Game[];
  pagination: { page: number; page_size: number; total: number; total_pages: number };
};

function values(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string').slice(0, 8);
}

export default async function GamesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; subject?: string | string[]; page?: string | string[]; sort?: string | string[] }>;
}) {
  const locale = await getLocale();
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.slice(0, 120) : '';
  const subject = typeof params.subject === 'string' ? params.subject.slice(0, 48) : '';
  const pageParam = typeof params.page === 'string' ? params.page : '';
  const page = /^\d+$/.test(pageParam) ? Math.max(1, Number(pageParam)) : 1;
  const sort = params.sort === 'title_asc' ? 'title_asc' : 'newest';
  const apiBase = process.env.NEXT_PUBLIC_GAME9K_API_URL?.replace(/\/$/, '');
  let data: CatalogResponse | null = null;
  let unavailable = false;
  let subjects: SubjectFacet[] = [];
  let subjectsUnavailable = false;

  if (apiBase) {
    try {
      const url = new URL(`${apiBase}/v1/catalog/games`);
      if (q) url.searchParams.set('q', q);
      if (subject) url.searchParams.set('subject', subject);
      url.searchParams.set('page', String(page));
      url.searchParams.set('page_size', '20');
      url.searchParams.set('sort', sort);
      const [catalogResult, facetsResult] = await Promise.allSettled([
        fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) }),
        fetch(new URL(`${apiBase}/v1/catalog/games/subjects`), { cache: 'no-store', signal: AbortSignal.timeout(5000) }),
      ]);
      if (catalogResult.status !== 'fulfilled' || !catalogResult.value.ok) throw new Error('Catalog API unavailable');
      data = await catalogResult.value.json() as CatalogResponse;
      try {
        if (facetsResult.status !== 'fulfilled' || !facetsResult.value.ok) throw new Error('Subject filters unavailable');
        const facets = await facetsResult.value.json() as { items: SubjectFacet[] };
        if (!Array.isArray(facets.items)) throw new Error('Invalid subject filters');
        subjects = facets.items;
      } catch {
        subjectsUnavailable = true;
      }
    } catch {
      unavailable = true;
    }
  } else {
    unavailable = true;
  }

  return (
    <main className="shell">
      <SiteHeader active="discover">
        <span className="tag">KNOW · KINSHIP · CREATE</span>
        <Link className="login-cta" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
      </SiteHeader>
      <section className="catalog-hero">
        
        <h1>{locale === "en" ? "Games worth discovering." : "Những trò chơi đáng để khám phá."}</h1>
        <p className="intro">{locale === "en" ? "Each game in the catalogue has been reviewed and published by GAME9K." : "Mỗi trò chơi trong danh mục đều đã qua thẩm định và được xuất bản bởi GAME9K."}</p>
      </section>
      <form className="catalog-filters" action="/games">
        <label>{locale === "en" ? "Find games" : "Tìm game"}<input name="q" type="search" maxLength={120} placeholder={locale === "en" ? "Game title or keywords…" : "Tên game hoặc từ khóa…"} defaultValue={q}/></label>
        <label>{locale === "en" ? "Subject / topic" : "Môn học / chủ đề"}<select name="subject" defaultValue={subject}><option value="">{locale === "en" ? "All subjects" : "Tất cả chủ đề"}</option>{subject && !subjects.some((facet) => facet.subject === subject) && <option value={subject}>{subject}</option>}{subjects.map((facet) => <option key={facet.subject} value={facet.subject}>{facet.subject} ({facet.game_count})</option>)}</select></label>
        <label>{locale === "en" ? "Sort by" : "Sắp xếp"}<select name="sort" defaultValue={sort}><option value="newest">{locale === "en" ? "Recently published" : "Mới xuất bản"}</option><option value="title_asc">{locale === "en" ? "Game title A–Z" : "Tên game A–Z"}</option></select></label>
        <button className="primary" type="submit">{locale === "en" ? "Search" : "Tìm kiếm"}</button>
      </form>
      {subjectsUnavailable && !unavailable && <p role="status" className="catalog-count">{locale === "en" ? "Subject filters are temporarily unavailable. The game list is still available." : "Bộ lọc chủ đề tạm thời chưa khả dụng. Danh sách game vẫn hiển thị."}</p>}
      {unavailable ? (
        <section className="catalog-empty"><h2>{locale === "en" ? "Catalogue temporarily unavailable" : "Danh mục tạm thời chưa khả dụng"}</h2><p>{locale === "en" ? "GAME9K cannot connect to the catalogue API. Please try again later." : "GAME9K chưa kết nối được Catalog API. Vui lòng thử lại sau."}</p></section>
      ) : data && data.items.length === 0 ? (
        <section className="catalog-empty"><h2>{locale === "en" ? "No matching games" : "Chưa có game phù hợp"}</h2><p>{locale === "en" ? "The catalogue only shows approved and published games." : "Danh mục chỉ hiển thị game đã được duyệt và xuất bản."}</p></section>
      ) : (
        <>
          <p className="catalog-count">{data?.pagination.total ?? 0} {locale === "en" ? "published games" : "game đã xuất bản"}</p>
          <section className="catalog-grid">
            {data?.items.map((game) => (
              <article className="game-card" key={game.game_id}>
                <p className="game-card-kicker">{game.studio_name} · v{game.version_no}</p>
                <h2><Link href={`/games/${game.game_id}`}>{game.title}</Link></h2>
                <p>{game.summary || (locale === 'en' ? 'An educational game curated by GAME9K.' : 'Game giáo dục đã được GAME9K tuyển chọn.')}</p>
                <div className="game-tags">{values(game.subject_tags).map((tag) => <span key={tag}>{tag}</span>)}</div>
                <Link className="game-card-link" href={`/games/${game.game_id}`}>{locale === "en" ? "View details" : "Xem chi tiết"}</Link>
              </article>
            ))}
          </section>
          {data && data.pagination.total_pages > 1 && (
            <nav className="catalog-pagination" aria-label={locale === 'en' ? 'Pagination' : 'Phân trang'}>
              {page > 1 && <Link href={`/games?${new URLSearchParams({ ...(q ? {q} : {}), ...(subject ? {subject} : {}), sort, page: String(page - 1) })}`}>{locale === "en" ? "Previous page" : "Trang trước"}</Link>}
              <span>{locale === "en" ? "Page" : "Trang"} {data.pagination.page} / {data.pagination.total_pages}</span>
              {page < data.pagination.total_pages && <Link href={`/games?${new URLSearchParams({ ...(q ? {q} : {}), ...(subject ? {subject} : {}), sort, page: String(page + 1) })}`}>{locale === "en" ? "Next page" : "Trang sau"}</Link>}
            </nav>
          )}
        </>
      )}
      <footer><span>{locale === "en" ? "GAME9K · Reviewed games" : "GAME9K · Game đã qua thẩm định"}</span><Link href="/">{locale === "en" ? "Home" : "Trang chủ"}</Link></footer>
    </main>
  );
}
