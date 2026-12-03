import { getLocale } from '@/lib/i18n/server';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { SectionIllustration } from '@/components/section-illustration';
import { loadCatalog } from './catalog-data';
import { parseCatalogPage } from './catalog-page';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return locale === 'en' ? {"title": "Explore games | GAME9K", "description": "Explore educational games reviewed and published by GAME9K."} : {"title": "Khám phá game | GAME9K", "description": "Khám phá các game giáo dục đã được GAME9K thẩm định và xuất bản."};
}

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
  const page = parseCatalogPage(params.page);
  const sort = params.sort === 'title_asc' ? 'title_asc' : 'newest';
  const { data, unavailable, subjects, subjectsUnavailable } = await loadCatalog(
    process.env.NEXT_PUBLIC_GAME9K_API_URL,
    { q, subject, page, sort },
  );

  return (
    <main className="shell catalog-shell">
      <SiteHeader active="discover">
        <Link className="login-cta" href="/login">{locale === "en" ? "Sign in" : "Đăng nhập"}</Link>
      </SiteHeader>
      <section id="main-content" tabIndex={-1} className="catalog-hero section-theme-hero">
        
        <div className="section-theme-copy"><h1>{locale === "en" ? "Games worth discovering." : "Những trò chơi đáng để khám phá."}</h1>
        <p className="intro">{locale === "en" ? "Each game in the catalogue has been reviewed and published by GAME9K." : "Mỗi trò chơi trong danh mục đều đã qua thẩm định và được xuất bản bởi GAME9K."}</p>
        </div><SectionIllustration variant="catalog" />
      </section>
      <section className="concept-callout" aria-labelledby="concept-callout-title">
        <div><h2 id="concept-callout-title">{locale === 'en' ? 'Explore game concepts' : 'Khám phá ý tưởng game'}</h2><p>{locale === 'en' ? 'Six illustrative ideas, separate from the published catalogue. Not playable or approved.' : 'Sáu ý tưởng minh họa, tách biệt với danh mục đã xuất bản. Chưa thể chơi hoặc được phê duyệt.'}</p></div>
        <Link href="/concepts">{locale === 'en' ? 'View concepts' : 'Xem ý tưởng'} ↗</Link>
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
        <section className="catalog-empty"><h2>{page > 1 ? (locale === "en" ? "No games on this page" : "Không có game trên trang này") : (locale === "en" ? "No matching games" : "Chưa có game phù hợp")}</h2><p>{locale === "en" ? "The catalogue only shows approved and published games." : "Danh mục chỉ hiển thị game đã được duyệt và xuất bản."}</p>{page > 1 && <Link href={`/games?${new URLSearchParams({ ...(q ? { q } : {}), ...(subject ? { subject } : {}), sort, page: '1' })}`}>{locale === 'en' ? 'Return to first page' : 'Về trang đầu'}</Link>}</section>
      ) : (
        <>
          <h2 className="catalog-register-heading">{locale === "en" ? "Game catalogue" : "Danh mục trò chơi"}</h2>
          <p className="catalog-count">{data?.pagination.total ?? 0} {locale === "en" ? "published games" : "game đã xuất bản"}</p>
          <section className="catalog-grid" aria-label={locale === "en" ? "Published games" : "Game đã xuất bản"}>
            {data?.items.map((game) => (
              <article className="game-card" key={game.game_id}>
                <p className="game-card-kicker">{game.studio_name} · v{game.version_no}</p>
                <h2><Link href={`/games/${encodeURIComponent(game.game_id)}`}>{game.title}</Link></h2>
                <p>{game.summary || (locale === 'en' ? 'An educational game curated by GAME9K.' : 'Game giáo dục đã được GAME9K tuyển chọn.')}</p>
                <div className="game-tags">{values(game.subject_tags).map((tag) => <span key={tag}>{tag}</span>)}</div>
                <Link className="game-card-link" href={`/games/${encodeURIComponent(game.game_id)}`}>{locale === "en" ? "View details" : "Xem chi tiết"}</Link>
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
