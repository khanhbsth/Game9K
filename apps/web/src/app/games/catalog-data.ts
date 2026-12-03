export type Game = {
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

type CatalogResult = {
  data: CatalogResponse | null;
  unavailable: boolean;
  subjects: SubjectFacet[];
  subjectsUnavailable: boolean;
};

type CatalogQuery = { q: string; subject: string; page: number; sort: string };

/** The optional subjects endpoint must not hide a working catalogue. */
export async function loadCatalog(apiBase: string | undefined, query: CatalogQuery): Promise<CatalogResult> {
  const unavailable: CatalogResult = { data: null, unavailable: true, subjects: [], subjectsUnavailable: false };
  if (!apiBase) return unavailable;
  try {
    const base = apiBase.replace(/\/$/, '');
    const url = new URL(`${base}/v1/catalog/games`);
    if (query.q) url.searchParams.set('q', query.q);
    if (query.subject) url.searchParams.set('subject', query.subject);
    url.searchParams.set('page', String(query.page));
    url.searchParams.set('page_size', '20');
    url.searchParams.set('sort', query.sort);
    const [catalogResult, facetsResult] = await Promise.allSettled([
      fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) }),
      fetch(new URL(`${base}/v1/catalog/games/subjects`), { cache: 'no-store', signal: AbortSignal.timeout(5000) }),
    ]);
    if (catalogResult.status !== 'fulfilled' || !catalogResult.value.ok) return unavailable;
    const data = await catalogResult.value.json() as CatalogResponse;
    const pagination = data?.pagination;
    if (!data || !Array.isArray(data.items) || !data.items.every((game) => game && typeof game.game_id === 'string' && game.game_id.trim() && typeof game.title === 'string' && typeof game.studio_name === 'string' && typeof game.version_no === 'string' && (game.summary === null || typeof game.summary === 'string')) ||
        new Set(data.items.map((game) => game.game_id)).size !== data.items.length || !pagination ||
        !Number.isSafeInteger(pagination.page) || pagination.page !== query.page ||
        !Number.isSafeInteger(pagination.page_size) || pagination.page_size < 1 || pagination.page_size > 50 ||
        !Number.isSafeInteger(pagination.total) || pagination.total < 0 ||
        !Number.isSafeInteger(pagination.total_pages) || pagination.total_pages !== Math.ceil(pagination.total / pagination.page_size)) return unavailable;
    let subjects: SubjectFacet[] = [];
    let subjectsUnavailable = false;
    try {
      if (facetsResult.status !== 'fulfilled' || !facetsResult.value.ok) throw new Error('Subject filters unavailable');
      const facets = await facetsResult.value.json() as { items: SubjectFacet[] };
      if (!facets || !Array.isArray(facets.items) || !facets.items.every((item) => item && typeof item.subject === 'string' && item.subject.trim() && Number.isSafeInteger(item.game_count) && item.game_count >= 0) || new Set(facets.items.map((item) => item.subject)).size !== facets.items.length) throw new Error('Invalid subject filters');
      subjects = facets.items;
    } catch {
      subjectsUnavailable = true;
    }
    return { data, unavailable: false, subjects, subjectsUnavailable };
  } catch {
    return unavailable;
  }
}
