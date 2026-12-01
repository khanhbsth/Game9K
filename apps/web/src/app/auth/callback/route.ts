import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function safePath(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

function redirectToLogin(request: NextRequest, error: 'auth_callback' | 'provisioning') {
  return NextResponse.redirect(new URL(`/login?error=${error}`, request.url));
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const next = safePath(request.nextUrl.searchParams.get('next'));

  if (!code) return redirectToLogin(request, 'auth_callback');

  const supabase = await createClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) return redirectToLogin(request, 'auth_callback');

  try {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.access_token) {
      return redirectToLogin(request, 'provisioning');
    }

    const apiBaseUrl = process.env.GAME9K_API_URL ?? 'https://game9k-api.vercel.app';
    const response = await fetch(new URL('/v1/me', apiBaseUrl), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) return redirectToLogin(request, 'provisioning');
  } catch {
    return redirectToLogin(request, 'provisioning');
  }

  return NextResponse.redirect(new URL(next, request.url));
}
