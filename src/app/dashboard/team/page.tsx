'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { UserPlus, Trash2, Loader2, X, Shield } from 'lucide-react';

interface Member {
  _id: string;
  user: { _id: string; name: string; email: string; avatar: string; role: string };
  role: string;
  department?: string;
  joinedAt: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

export default function TeamPage() {
  const { api, user: me } = useAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ userId: '', role: 'member', department: '' });

  const isAdmin = me?.role === 'admin';

  useEffect(() => {
    const fetch = async () => {
      try {
        const requests: Promise<any>[] = [api.get('/team')];
        if (isAdmin) requests.push(api.get('/users'));

        const [teamRes, userRes] = await Promise.all(requests);
        setMembers(teamRes.data.data);
        if (userRes) setUsers(userRes.data.data);
      } catch {
        toast.error('Failed to load team');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [api, isAdmin]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/team', form);
      setMembers(m => [...m, data.data]);
      toast.success('Member added');
      setShowModal(false);
      setForm({ userId: '', role: 'member', department: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    if (!confirm('Remove this team member?')) return;
    try {
      await api.delete(`/team/${id}`);
      setMembers(m => m.filter(x => x._id !== id));
      toast.success('Member removed');
    } catch {
      toast.error('Failed to remove member');
    }
  };

  const initials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const roleColors: Record<string, { bg: string; text: string }> = {
    admin:  { bg: '#312e81', text: '#a5b4fc' },
    member: { bg: '#172554', text: '#93c5fd' },
    viewer: { bg: '#1c1917', text: '#a8a29e' },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Team</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
            {members.length} member{members.length !== 1 ? 's' : ''}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <UserPlus size={15} /> Add member
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--text-muted)' }} />
        </div>
      ) : members.length === 0 ? (
        <div className="card text-center py-14">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No team members yet.</p>
        </div>
      ) : (
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {members.map(member => {
            const rc = roleColors[member.role] || roleColors.member;
            return (
              <div
                key={member._id}
                className="card flex items-center gap-4"
                style={{ padding: '1rem 1.25rem' }}
              >
                {/* Avatar */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold"
                  style={{ background: rc.bg, color: rc.text }}
                >
                  {initials(member.user.name)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {member.user.name}
                    </p>
                    {member.role === 'admin' && <Shield size={12} style={{ color: '#a5b4fc', flexShrink: 0 }} />}
                  </div>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{member.user.email}</p>
                  {member.department && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{member.department}</p>
                  )}
                </div>

                {/* Role badge */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span
                    className="badge"
                    style={{ background: rc.bg, color: rc.text, border: `1px solid ${rc.bg}` }}
                  >
                    {member.role}
                  </span>
                  {isAdmin && (
                    <button
                      className="btn btn-danger p-1"
                      style={{ border: 'none' }}
                      onClick={() => handleRemove(member._id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add member modal */}
      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 animate-in"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Add team member</h2>
              <button className="btn btn-ghost p-1.5" style={{ border: 'none' }} onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="label">Select user</label>
                <select
                  className="input"
                  value={form.userId}
                  onChange={e => setForm(f => ({ ...f, userId: e.target.value }))}
                  required
                >
                  <option value="">Choose a user...</option>
                  {users
                    .filter(u => !members.some(m => m.user._id === u._id))
                    .map(u => (
                      <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                    ))}
                </select>
              </div>
              <div>
                <label className="label">Role</label>
                <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="viewer">Viewer</option>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="label">Department</label>
                <input
                  className="input"
                  placeholder="e.g. Engineering"
                  value={form.department}
                  onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" className="btn btn-ghost flex-1 justify-center" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary flex-1 justify-center" disabled={saving}>
                  {saving ? <Loader2 size={15} className="animate-spin" /> : 'Add member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
