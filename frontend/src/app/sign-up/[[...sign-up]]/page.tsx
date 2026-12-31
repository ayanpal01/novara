'use client';

import { useState } from 'react';
import { useAuth, formatFirebaseAuthError } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SignUpPage() {
  const { signInWithGoogle, signUpWithEmail } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleGoogleSignUp = async () => {
    try {
      setLoading(true);
      setError('');
      await signInWithGoogle();
      toast.success('Account ready!');
      router.push(redirectTo);
    } catch (err: any) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await signUpWithEmail(email, password, name);
      toast.success('Welcome to Ayan Bastralaya!');
      router.push(redirectTo);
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
            Join Ayan Bastralaya
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#173c31]">
            Create an account
          </h1>
          <p className="mt-2 text-sm text-[#52715d]">
            Already a member?{' '}
            <Link
              href={redirectTo !== '/' ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}` : '/sign-in'}
              className="font-semibold text-[#173c31] underline underline-offset-4 hover:text-[#b9503e]"
            >
              Sign in here
            </Link>
          </p>
        </div>

        {error && (
          <div className="bg-[#b9503e]/10 border border-[#b9503e]/30 text-[#b9503e] px-4 py-3 text-xs font-medium text-center">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <Button
            type="button"
            onClick={handleGoogleSignUp}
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
            {loading ? 'Creating account...' : 'Continue with Google'}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#173c31]/15" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-[0.14em]">
              <span className="px-3 bg-white text-[#52715d]">Or sign up with email</span>
            </div>
          </div>

          <form onSubmit={handleEmailSignUp} className="space-y-4">
            <Input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-11 rounded-none border-[#173c31]/25 bg-white"
            />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 rounded-none border-[#173c31]/25 bg-white"
            />
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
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
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-none bg-[#173c31] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#b9503e] flex items-center justify-center gap-2"
            >
              {loading ? 'Creating account...' : <>Create Account <ArrowRight size={15} /></>}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
