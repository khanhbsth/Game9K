'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
type Mode = 'password' | 'signup' | 'magic';
export function AuthForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => setUser(data.user));
      const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
      return () => data.subscription.unsubscribe();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể khởi tạo Supabase Auth.'); }
  }, []);
  useEffect(() => {
    if (params.get('error') === 'auth_callback') {
      setError('Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.');
    } else if (params.get('error') === 'provisioning') {
      setError('Bạn đã đăng nhập, nhưng GAME9K chưa đồng bộ được tài khoản. Vui lòng thử tải lại hoặc liên hệ quản trị viên.');
    }
  }, [params]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const supabase = createClient();
      const emailRedirectTo = new URL('/auth/callback?next=/', window.location.origin).toString();
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo } });
        if (error) throw error;
        if (data.session) { setUser(data.user); setMessage('Tạo tài khoản thành công.'); }
        else setMessage('Kiểm tra email để xác nhận tài khoản GAME9K trước khi đăng nhập.');
      } else if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo, shouldCreateUser: true } });
        if (error) throw error;
        setMessage('Đã gửi Magic Link đến email của bạn. Hãy kiểm tra hộp thư.');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user); window.location.assign('/');
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Có lỗi xảy ra. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setError('');
    try {
      const { error } = await createClient().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: new URL('/auth/callback?next=/', window.location.origin).toString() } });
      if (error) throw error;
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể bắt đầu đăng nhập Google.'); setBusy(false); }
  }
  async function signOut() {
    setBusy(true);
    try { const { error } = await createClient().auth.signOut(); if (error) throw error; setUser(null); setMessage('Bạn đã đăng xuất.'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Không thể đăng xuất.'); }
    finally { setBusy(false); }
  }
  if (user) return <aside className="auth-card"><p className="eyebrow">ĐÃ ĐĂNG NHẬP</p><h2>Chào mừng trở lại.</h2><p className="auth-muted">Tài khoản đã được xác thực với Supabase Auth.</p><div className="account-chip"><span className="account-avatar">{(user.email?.[0] ?? 'G').toUpperCase()}</span><span><strong>{user.email}</strong><small>GAME9K account</small></span></div>{error && <p className="auth-error" role="alert">{error}</p>}<a className="auth-submit auth-link-button" href="/">Vào GAME9K</a><button className="auth-secondary" onClick={signOut} disabled={busy}>Đăng xuất</button>{message && <p className="auth-message" role="status">{message}</p>}</aside>;
  return <aside className="auth-card">
    <p className="eyebrow">WELCOME BACK</p><h2>{mode === 'signup' ? 'Tạo tài khoản' : mode === 'magic' ? 'Đăng nhập không mật khẩu' : 'Đăng nhập GAME9K'}</h2><p className="auth-muted">Tiếp tục hành trình học tập và sáng tạo của bạn.</p>
    <button className="google-button" type="button" onClick={google} disabled={busy}><span className="google-mark">G</span> Tiếp tục với Google</button>
    <div className="auth-divider"><span>hoặc dùng email</span></div>
    <form onSubmit={submit} className="auth-form"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" placeholder="ban@example.com" value={email} onChange={e => setEmail(e.target.value)} required/>
      {mode !== 'magic' && <><label htmlFor="password">Mật khẩu</label><input id="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="Tối thiểu 8 ký tự" minLength={8} value={password} onChange={e => setPassword(e.target.value)} required/></>}
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Đang xử lý…' : mode === 'signup' ? 'Tạo tài khoản' : mode === 'magic' ? 'Gửi Magic Link' : 'Đăng nhập'}</button>
    </form>
    {error && <p className="auth-error" role="alert">{error}</p>}{message && <p className="auth-message" role="status">{message}</p>}
    <div className="auth-switches"><button type="button" onClick={() => {setMode(mode === 'signup' ? 'password' : 'signup');setError('');setMessage('');}}>{mode === 'signup' ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}</button><button type="button" onClick={() => {setMode(mode === 'magic' ? 'password' : 'magic');setError('');setMessage('');}}>{mode === 'magic' ? 'Dùng mật khẩu' : 'Gửi Magic Link qua email'}</button></div>
    <p className="auth-terms">Khi tiếp tục, bạn đồng ý với các điều khoản và chính sách bảo mật của GAME9K.</p>
  </aside>;
}
