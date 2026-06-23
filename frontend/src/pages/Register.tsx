import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Shield, Mail, Lock, User, Briefcase, Globe, Loader2, ArrowRight } from 'lucide-react';

export default function Register() {
  const register = useAuthStore((state) => state.register);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    companyName: '',
    domain: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // Auto-generate domain slug from company name
      if (name === 'companyName') {
        updated.domain = value.toLowerCase().replace(/[^a-z0-9]/g, '');
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register(formData);
      setSuccess(true);
    } catch (err: any) {
      setError(err || 'Registration failed. Please check the inputs.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex bg-[#09090b] text-[#f4f4f5] items-center justify-center p-6 relative">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full blur-[120px]" />
        
        <div className="w-full max-w-md bg-[#09090b]/80 border border-[#18181b] backdrop-blur-md p-10 rounded-3xl text-center space-y-6 shadow-2xl relative z-10">
          <div className="inline-flex p-4 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full">
            <Shield className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-white">Workspace Created!</h2>
          <p className="text-zinc-400">
            We have sent a verification email to <span className="text-white font-semibold">{formData.email}</span>. Please verify your email to unlock your dashboard access.
          </p>
          <div className="pt-4">
            <Link
              to="/login"
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium px-6 py-3 rounded-xl shadow-lg transition"
            >
              <span>Proceed to Login</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#09090b] text-[#f4f4f5] font-sans antialiased overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full blur-[120px]" />

      {/* Form Container */}
      <div className="w-full flex items-center justify-center p-6 sm:p-12 z-10">
        <div className="w-full max-w-xl bg-[#09090b]/80 border border-[#18181b] backdrop-blur-md p-8 sm:p-10 rounded-3xl space-y-8 shadow-2xl">
          <div className="space-y-2 text-center">
            <div className="inline-flex p-2.5 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-400 mb-2">
              <Shield className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white">Get Started with Kiaan Core</h2>
            <p className="text-zinc-400 text-sm">
              Create your tenant workspace and primary administrator profile
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Split row: Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  First Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="firstName"
                    required
                    placeholder="John"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  Last Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="lastName"
                    required
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                </div>
              </div>
            </div>

            {/* Email & Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                </div>
              </div>
            </div>

            {/* Workspace settings */}
            <div className="space-y-4 pt-2 border-t border-[#18181b]">
              <div className="space-y-2">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  Company / Organization
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="companyName"
                    required
                    placeholder="Acme Corp"
                    value={formData.companyName}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-4 text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-zinc-300 text-xs font-semibold uppercase tracking-wider">
                  Workspace URL Slug
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                    <Globe className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="domain"
                    required
                    placeholder="acmecorp"
                    value={formData.domain}
                    onChange={handleChange}
                    className="w-full bg-[#18181b] border border-[#27272a] rounded-xl py-3 pl-11 pr-[110px] text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                  />
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-xs text-zinc-500 font-medium">
                    .kiaan.com
                  </span>
                </div>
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
                  <span>Configuring Workspace...</span>
                </>
              ) : (
                <>
                  <span>Create Workspace</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-sm text-zinc-400">
            Already have a workspace?{' '}
            <Link to="/login" className="text-violet-400 hover:text-violet-300 font-semibold transition">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
