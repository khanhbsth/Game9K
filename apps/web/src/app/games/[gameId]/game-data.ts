export type Game = {
  game_id: string;
  title: string;
  summary: string | null;
  description: string | null;
  audience: unknown;
  learning_goals: unknown;
  subject_tags: unknown;
  studio_name: string;
  version_no: string;
  published_at: string | null;
};

export type GameResult = { status: 'found'; game: Game } | { status: 'not-found' } | { status: 'unavailable' };

export async function loadGame(gameId: string): Promise<GameResult> {
  if (!/^[0-9a-f-]{36}$/i.test(gameId)) return { status: 'not-found' };
  const apiBase = process.env.NEXT_PUBLIC_GAME9K_API_URL?.replace(/\/$/, '');
  if (!apiBase) return { status: 'unavailable' };
  try {
    const response = await fetch(`${apiBase}/v1/catalog/games/${gameId}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 404) return { status: 'not-found' };
    if (!response.ok) return { status: 'unavailable' };
    const payload = await response.json() as { game?: Game } | null;
    const game = payload?.game;
    if (!game || typeof game !== 'object' || typeof game.game_id !== 'string' || game.game_id.toLowerCase() !== gameId.toLowerCase() ||
        typeof game.title !== 'string' || typeof game.studio_name !== 'string' || typeof game.version_no !== 'string' ||
        (game.summary !== null && typeof game.summary !== 'string') ||
        (game.description !== null && typeof game.description !== 'string')) return { status: 'unavailable' };
    return { status: 'found', game };
  } catch {
    return { status: 'unavailable' };
  }
}
