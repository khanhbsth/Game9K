'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import type { Locale } from '@/lib/i18n/server';
type Mode = 'password' | 'signup' | 'magic';
const english: Record<string, string> = {
  "Supabase Auth chưa được cấu hình.": "Supabase Auth is not configured.",
  "Không thể khởi tạo Supabase Auth.": "Could not initialize Supabase Auth.",
  "Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.": "The sign-in link is invalid or has expired. Please try again.",
  "Bạn đã đăng nhập, nhưng GAME9K chưa đồng bộ được tài khoản. Vui lòng thử tải lại hoặc liên hệ quản trị viên.": "You are signed in, but GAME9K could not sync your account. Reload the page or contact an administrator.",
  "Tạo tài khoản thành công.": "Account created successfully.",
  "Kiểm tra email để xác nhận tài khoản GAME9K trước khi đăng nhập.": "Check your email to confirm your GAME9K account before signing in.",
  "Đã gửi Magic Link đến email của bạn. Hãy kiểm tra hộp thư.": "A magic link has been sent to your email. Check your inbox.",
  "Có lỗi xảy ra. Vui lòng thử lại.": "Something went wrong. Please try again.",
  "Không thể bắt đầu đăng nhập Google.": "Could not start Google sign-in.",
  "Bạn đã đăng xuất.": "You have signed out.",
  "Không thể đăng xuất.": "Could not sign out.",
  "Tạo tài khoản": "Create account",
  "Đăng nhập không mật khẩu": "Sign in without a password",
  "Đăng nhập GAME9K": "Sign in to GAME9K",
  "Đang xử lý…": "Working…",
  "Gửi Magic Link": "Send magic link",
  "Đăng nhập": "Sign in",
  "Đã có tài khoản? Đăng nhập": "Already have an account? Sign in",
  "Chưa có tài khoản? Đăng ký": "Need an account? Sign up",
  "Dùng mật khẩu": "Use a password",
  "Gửi Magic Link qua email": "Send a magic link by email",
  "ĐÃ ĐĂNG NHẬP": "SIGNED IN",
  "Chào mừng trở lại.": "Welcome back.",
  "Tài khoản đã được xác thực với Supabase Auth.": "Your account has been authenticated with Supabase Auth.",
  "Vào GAME9K": "Enter GAME9K",
  "Đăng xuất": "Sign out",
  "Tiếp tục hành trình học tập và sáng tạo của bạn.": "Continue your learning and creative journey.",
  "Tiếp tục với Google": "Continue with Google",
  "hoặc dùng email": "or use email",
  "Mật khẩu": "Password",
  "Tối thiểu 8 ký tự": "At least 8 characters",
  "Khi tiếp tục, bạn đồng ý với các điều khoản và chính sách bảo mật của GAME9K.": "By continuing, you agree to GAME9K’s terms and privacy policy."
};
export function AuthForm({ locale }: { locale: Locale }) {
  const t = (vi: string) => locale === 'en' ? (english[vi] ?? vi) : vi;
  function authError(cause: unknown, fallback: string) {
    if (cause instanceof Error && cause.message === 'Supabase Auth chưa được cấu hình.') return t(cause.message);
    const code = typeof cause === 'object' && cause !== null && 'code' in cause ? String(cause.code) : '';
    const messages: Record<string, [string, string]> = {
      invalid_credentials: ['Email hoặc mật khẩu không đúng.', 'Invalid email or password.'],
      email_not_confirmed: ['Vui lòng xác nhận email trước khi đăng nhập.', 'Please confirm your email before signing in.'],
      user_already_exists: ['Tài khoản đã tồn tại.', 'This account already exists.'],
      over_email_send_rate_limit: ['Bạn đã gửi quá nhiều email. Vui lòng thử lại sau.', 'Too many emails sent. Please try again later.'],
      weak_password: ['Mật khẩu chưa đáp ứng yêu cầu bảo mật.', 'The password does not meet the security requirements.'],
    };
    const message = messages[code];
    return message ? message[locale === 'en' ? 1 : 0] : t(fallback);
  }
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
    } catch (cause) { setError(authError(cause, "Không thể khởi tạo Supabase Auth.")); }
  }, []);
  useEffect(() => {
    if (params.get('error') === 'auth_callback') {
      setError(t("Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng thử lại."));
    } else if (params.get('error') === 'provisioning') {
      setError(t("Bạn đã đăng nhập, nhưng GAME9K chưa đồng bộ được tài khoản. Vui lòng thử tải lại hoặc liên hệ quản trị viên."));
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
        if (data.session) { setUser(data.user); setMessage(t("Tạo tài khoản thành công.")); }
        else setMessage(t("Kiểm tra email để xác nhận tài khoản GAME9K trước khi đăng nhập."));
      } else if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo, shouldCreateUser: true } });
        if (error) throw error;
        setMessage(t("Đã gửi Magic Link đến email của bạn. Hãy kiểm tra hộp thư."));
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user); window.location.assign('/');
      }
    } catch (cause) { setError(authError(cause, "Có lỗi xảy ra. Vui lòng thử lại.")); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setError('');
    try {
      const { error } = await createClient().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: new URL('/auth/callback?next=/', window.location.origin).toString() } });
      if (error) throw error;
    } catch (cause) { setError(authError(cause, "Không thể bắt đầu đăng nhập Google.")); setBusy(false); }
  }
  async function signOut() {
    setBusy(true);
    try { const { error } = await createClient().auth.signOut(); if (error) throw error; setUser(null); setMessage(t("Bạn đã đăng xuất.")); }
    catch (cause) { setError(authError(cause, "Không thể đăng xuất.")); }
    finally { setBusy(false); }
  }
  if (user) return <aside className="auth-card"><p className="eyebrow">{t("ĐÃ ĐĂNG NHẬP")}</p><h2>{t("Chào mừng trở lại.")}</h2><p className="auth-muted">{t("Tài khoản đã được xác thực với Supabase Auth.")}</p><div className="account-chip"><span className="account-avatar">{(user.email?.[0] ?? 'G').toUpperCase()}</span><span><strong>{user.email}</strong><small>GAME9K account</small></span></div>{error && <p className="auth-error" role="alert">{error}</p>}<a className="auth-submit auth-link-button" href="/">{t("Vào GAME9K")}</a><button className="auth-secondary" onClick={signOut} disabled={busy}>{t("Đăng xuất")}</button>{message && <p className="auth-message" role="status">{message}</p>}</aside>;
  return <aside className="auth-card">
    <p className="eyebrow">WELCOME BACK</p><h2>{mode === 'signup' ? t("Tạo tài khoản") : mode === 'magic' ? t("Đăng nhập không mật khẩu") : t("Đăng nhập GAME9K")}</h2><p className="auth-muted">{t("Tiếp tục hành trình học tập và sáng tạo của bạn.")}</p>
    <button className="google-button" type="button" onClick={google} disabled={busy}><span className="google-mark">G</span> {t("Tiếp tục với Google")}</button>
    <div className="auth-divider"><span>{t("hoặc dùng email")}</span></div>
    <form onSubmit={submit} className="auth-form"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" placeholder="ban@example.com" value={email} onChange={e => setEmail(e.target.value)} required/>
      {mode !== 'magic' && <><label htmlFor="password">{t("Mật khẩu")}</label><input id="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder={t("Tối thiểu 8 ký tự")} minLength={8} value={password} onChange={e => setPassword(e.target.value)} required/></>}
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? t("Đang xử lý…") : mode === 'signup' ? t("Tạo tài khoản") : mode === 'magic' ? t("Gửi Magic Link") : t("Đăng nhập")}</button>
    </form>
    {error && <p className="auth-error" role="alert">{error}</p>}{message && <p className="auth-message" role="status">{message}</p>}
    <div className="auth-switches"><button type="button" onClick={() => {setMode(mode === 'signup' ? 'password' : 'signup');setError('');setMessage('');}}>{mode === 'signup' ? t("Đã có tài khoản? Đăng nhập") : t("Chưa có tài khoản? Đăng ký")}</button><button type="button" onClick={() => {setMode(mode === 'magic' ? 'password' : 'magic');setError('');setMessage('');}}>{mode === 'magic' ? t("Dùng mật khẩu") : t("Gửi Magic Link qua email")}</button></div>
    <p className="auth-terms">{t("Khi tiếp tục, bạn đồng ý với các điều khoản và chính sách bảo mật của GAME9K.")}</p>
  </aside>;
}
