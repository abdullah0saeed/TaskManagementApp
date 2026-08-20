import React, { useState } from 'react';
import api from '../utils/api';
import { LogIn, UserPlus, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (token: string, user: { id: string; name: string; email: string }) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ field: string; message: string }[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setValidationErrors([]);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { name, email, password };

      const res = await api.post(endpoint, payload);

      if (res.data.status === 'success') {
        const { token, user } = res.data.data;
        onAuthSuccess(token, user);
      }
    } catch (err: any) {
      console.error(err);
      if (err.response?.data?.errors) {
        setValidationErrors(err.response.data.errors);
      } else {
        setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (fieldName: string) => {
    return validationErrors.find(e => e.field === fieldName)?.message;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Background glowing blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-25 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-20 animate-pulse delay-1000"></div>

      <div className="w-full max-w-5xl grid md:grid-cols-2 rounded-2xl overflow-hidden glass-panel shadow-2xl relative z-10">

        {/* Left Side: Branding / Intro Panel */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950/80 border-r border-slate-800 relative">

          <div className="space-y-6 my-auto">
            <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Manage Tasks with <br />
              <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                Precision & Style
              </span>
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              A high-performance workspace engineered to organize your projects. Experience smooth fluid layouts, interactive boards, and robust file sharing.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-center space-x-3 text-slate-300">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" />
                <span className="text-sm">Fluid Drag & Drop Task Board</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-300">
                <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" />
                <span className="text-sm">Smart pagination, file uploading & filter engines</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Authentication Form */}
        <div className="flex flex-col justify-center p-8 md:p-12 bg-slate-900/50">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {isLogin ? 'Sign in to continue tracking your progress' : 'Get started with your developer productivity dashboard'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-950/50 border border-red-500/30 text-red-200 text-sm flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg glass-input text-sm text-white"
                  placeholder="John Doe"
                />
                {getFieldError('name') && (
                  <p className="mt-1 text-xs text-red-400">{getFieldError('name')}</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg glass-input text-sm text-white"
                placeholder="you@example.com"
              />
              {getFieldError('email') && (
                <p className="mt-1 text-xs text-red-400">{getFieldError('email')}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg glass-input text-sm text-white"
                placeholder="••••••••"
              />
              {getFieldError('password') && (
                <p className="mt-1 text-xs text-red-400">{getFieldError('password')}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-semibold text-sm transition-all duration-300 shadow-lg shadow-brand-500/20 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : isLogin ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm">
            <span className="text-slate-400">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
            </span>{' '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setValidationErrors([]);
              }}
              className="text-brand-400 hover:text-brand-300 font-semibold underline decoration-brand-500/30 underline-offset-4"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
