import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Shield, Mail, Lock, ArrowRight, Loader2, Sparkles } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err || 'Something went wrong. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#09090b] text-[#f4f4f5] font-sans antialiased overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full blur-[120px]" />

      {/* Left Column: Premium Branding */}
      <div className="hidden lg:flex lg:w-1/2 justify-center items-center p-12 relative border-r border-[#18181b]">
        <div className="max-w-md space-y-6 relative z-10">
          <div className="inline-flex p-3 bg-violet-500/10 border border-violet-500/20 rounded-2xl text-violet-400">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight leading-tight">
            Build once.
            <span className="block bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Reuse everywhere.
            </span>
          </h1>
          <p className="text-zinc-400 text-lg">
            Kiaan Core is the ultimate multi-tenant SaaS foundation. Speed up your workflow and launch products in days, not months.
          </p>
          <div className="flex items-center space-x-3 text-sm text-zinc-500">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Robust RBAC, isolation, auditing & AI module ready.</span>
          </div>
        </div>
      </div>

      {/* Right Column: Form Container */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10">
        <div className="w-full max-w-md bg-[#09090b]/80 border border-[#18181b] backdrop-blur-md p-8 sm:p-10 rounded-3xl space-y-8 shadow-2xl">
          <div className="space-y-2">
            <div className="lg:hidden inline-flex p-2.5 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-400 mb-2">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white">Welcome back</h2>
            <p className="text-zinc-400 text-sm">
              Sign in to manage your company SaaS dashboard
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-violet-400 hover:text-violet-300 transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] disabled:active:scale-100 disabled:opacity-60 text-white font-medium py-3 rounded-xl shadow-lg shadow-violet-500/20 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-sm text-zinc-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-violet-400 hover:text-violet-300 font-semibold transition">
              Create a Workspace
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
