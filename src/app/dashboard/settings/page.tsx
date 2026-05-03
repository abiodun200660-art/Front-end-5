'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Loader2, User, Lock, Save } from 'lucide-react';

export default function SettingsPage() {
  const { user, api, checkAuth } = useAuth();

  const [profile, setProfile] = useState({ name: user?.name || '', avatar: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/users/profile', { name: profile.name });
      await checkAuth();
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="max-w-xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Settings</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
          Manage your account preferences.
        </p>
      </div>

      {/* Profile section */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-6" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <User size={16} style={{ color: 'var(--brand)' }} />
          <h2 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Profile</h2>
        </div>

        {/* Avatar preview */}
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold"
            style={{ background: 'var(--brand-dim)', color: 'var(--brand-hover)' }}
          >
            {initials}
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            <span
              className="badge mt-1"
              style={{
                background: user?.role === 'admin' ? '#312e81' : 'var(--bg-overlay)',
                color:      user?.role === 'admin' ? '#a5b4fc' : 'var(--text-secondary)',
                border: 'none',
              }}
            >
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="label">Display name</label>
            <input
              className="input"
              value={profile.name}
              onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
              placeholder="Your name"
              required
            />
          </div>
          <div>
            <label className="label">Email address</label>
            <input
              className="input"
              value={user?.email || ''}
              disabled
              style={{ opacity: 0.5, cursor: 'not-allowed' }}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Email cannot be changed.</p>
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={savingProfile}
          >
            {savingProfile ? <Loader2 size={15} className="animate-spin" /> : <><Save size={15} /> Save profile</>}
          </button>
        </form>
      </div>

      {/* Password section */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <Lock size={16} style={{ color: 'var(--brand)' }} />
          <h2 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Change password</h2>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="label">Current password</label>
            <input
              className="input"
              type="password"
              placeholder="••••••••"
              value={pwForm.currentPassword}
              onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              className="input"
              type="password"
              placeholder="Min. 8 characters"
              value={pwForm.newPassword}
              onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input
              className="input"
              type="password"
              placeholder="Repeat new password"
              value={pwForm.confirmPassword}
              onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={savingPw}
          >
            {savingPw ? <Loader2 size={15} className="animate-spin" /> : <><Lock size={15} /> Update password</>}
          </button>
        </form>
      </div>
    </div>
  );
}
