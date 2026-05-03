'use client';
import { useState } from 'react';
import { api } from '@/context/AuthContext';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Zap, Mail, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset email sent!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-base)' }}>
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)' }}
      />
      <div className="w-full max-w-sm animate-in">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: 'var(--brand)' }}>
            <Zap size={16} color="#fff" fill="#fff" />
          </div>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>WorkSpace</span>
        </div>

        {sent ? (
          <div className="card text-center py-8">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: 'var(--brand-dim)' }}>
              <Mail size={22} style={{ color: 'var(--brand-hover)' }} />
            </div>
            <h2 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Check your email</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              We sent a reset link to <strong>{email}</strong>. It expires in 10 minutes.
            </p>
            <Link href="/login" className="btn btn-ghost text-sm justify-center w-full">
              <ArrowLeft size={14} /> Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Forgot password?</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
              Enter your email and we'll send you a reset link.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                  <input
                    className="input pl-9"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary w-full justify-center"
                disabled={loading}
                style={{ padding: '0.65rem 1rem' }}
              >
                {loading ? <Loader2 size={15} className="animate-spin" /> : <>Send reset link <ArrowRight size={15} /></>}
              </button>
            </form>
            <p className="text-sm text-center mt-6" style={{ color: 'var(--text-muted)' }}>
              <Link href="/login" style={{ color: 'var(--brand-hover)' }}>
                <ArrowLeft size={13} style={{ display: 'inline', marginRight: 4 }} />Back to sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
