'use client';
import { useAuth } from '@/context/AuthContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, CheckSquare, Users, Settings, LogOut, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const navItems = [
  { href: '/dashboard',          label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/tasks',    label: 'Tasks',    icon: CheckSquare },
  { href: '/dashboard/team',     label: 'Team',     icon: Users },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/login');
    } catch {
      toast.error('Logout failed');
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-base)' }}>

      {/* Sidebar */}
      <aside
        className="flex flex-col w-60 shrink-0"
        style={{
          background: 'var(--bg-surface)',
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <div
            className="flex items-center justify-center w-7 h-7 rounded-lg"
            style={{ background: 'var(--brand)' }}
          >
            <Zap size={14} color="#fff" fill="#fff" />
          </div>
          <span className="font-semibold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>
            WorkSpace
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150"
                style={{
                  color:      active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: active ? 'var(--bg-overlay)'   : 'transparent',
                  fontWeight: active ? '500' : '400',
                }}
              >
                <Icon size={16} style={{ color: active ? 'var(--brand)' : 'var(--text-muted)' }} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1" style={{ background: 'var(--bg-elevated)' }}>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold"
              style={{ background: 'var(--brand-dim)', color: 'var(--brand-hover)' }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-ghost w-full justify-start text-xs"
            style={{ color: 'var(--text-muted)', border: 'none', paddingLeft: '0.75rem' }}
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-8 py-8 animate-in">
          {children}
        </div>
      </main>
    </div>
  );
}
