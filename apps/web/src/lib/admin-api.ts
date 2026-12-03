import { createClient } from './supabase/client';
import { fetchAdmin } from './admin-fetch';

const apiBase = process.env.NEXT_PUBLIC_GAME9K_API_URL?.replace(/\/$/, '');

export async function adminApi<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiBase) throw new Error('Thiếu NEXT_PUBLIC_GAME9K_API_URL; Admin chưa kết nối API.');
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  const response = await fetchAdmin(`${apiBase}/v1/admin/curation${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload.message === 'string' ? payload.message : 'Admin API request failed.';
    throw new Error(message);
  }
  return payload as T;
}
