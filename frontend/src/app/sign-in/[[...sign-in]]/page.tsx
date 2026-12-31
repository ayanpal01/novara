'use client';

import { useState } from 'react';
import { useAuth, formatFirebaseAuthError } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SignInPage() {
  const { signInWithGoogle, signInWithEmail, resetPassword } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
      toast.success('Welcome back!');
      router.push(redirectTo);
    } catch (err: any) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await signInWithEmail(email, password);
      toast.success('Signed in successfully');
      router.push(redirectTo);
    } catch (err: any) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await resetPassword(email);
      setResetSent(true);
      toast.success('Password reset email sent!');
    } catch (err: any) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#f3f1e8] flex items-center justify-center py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-7 bg-white/85 backdrop-blur-sm p-8 sm:p-10 border border-[#173c31]/15 shadow-[0_24px_60px_-28px_rgba(23,60,49,0.22)]">
        <div className="text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#66805a] mb-2">
            Ayan Bastralaya Account
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#173c31]">
            {resetMode ? 'Reset Password' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-[#52715d]">
            {resetMode ? (
              'Enter your email to receive a secure reset link.'
            ) : (
              <>
                New here?{' '}
                <Link
                  href={redirectTo !== '/' ? `/sign-up?redirect=${encodeURIComponent(redirectTo)}` : '/sign-up'}
                  className="font-semibold text-[#173c31] underline underline-offset-4 hover:text-[#b9503e]"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>

        {error && (
          <div className="bg-[#b9503e]/10 border border-[#b9503e]/30 text-[#b9503e] px-4 py-3 text-xs font-medium text-center">
            {error}
          </div>
        )}

        {resetMode ? (
          resetSent ? (
            <div className="text-center space-y-4 py-4">
              <CheckCircle2 className="mx-auto text-[#2a5c45]" size={36} />
              <p className="text-sm text-[#173c31]">
                We sent a password reset link to <span className="font-semibold">{email}</span>. Check your inbox.
              </p>
              <Button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setResetSent(false);
                }}
                className="w-full rounded-none bg-[#173c31] text-white hover:bg-[#b9503e]"
              >
                Back to Sign In
              </Button>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 rounded-none border-[#173c31]/25 bg-white"
              />
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-none bg-[#173c31] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#b9503e]"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError('');
                }}
                className="w-full text-center text-xs font-semibold text-[#52715d] hover:text-[#173c31]"
              >
                Back to Sign In
              </button>
            </form>
          )
        ) : (
          <div className="space-y-6">
            <Button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              variant="outline"
              className="w-full h-12 rounded-none border-[#173c31]/25 bg-white text-[#173c31] hover:bg-[#f3f1e8] font-medium flex items-center justify-center gap-3"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#173c31]/15" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-[0.14em]">
                <span className="px-3 bg-white text-[#52715d]">Or with email</span>
              </div>
            </div>

            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div>
                <Input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 rounded-none border-[#173c31]/25 bg-white"
                />
              </div>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 rounded-none border-[#173c31]/25 bg-white pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#52715d] hover:text-[#173c31]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setError('');
                  }}
                  className="text-xs font-medium text-[#52715d] hover:text-[#b9503e] underline underline-offset-4"
                >
                  Forgot password?
                </button>
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-none bg-[#173c31] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#b9503e] flex items-center justify-center gap-2"
              >
                {loading ? 'Signing in...' : <>Sign In <ArrowRight size={15} /></>}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
