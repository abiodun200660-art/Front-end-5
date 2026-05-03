'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { CheckSquare, Users, Clock, TrendingUp } from 'lucide-react';

interface Task {
  _id: string;
  title: string;
  status: string;
  priority: string;
  createdAt: string;
}

interface Stats {
  total: number;
  completed: number;
  inProgress: number;
  todo: number;
  totalUsers: number;
  totalTeamMembers: number;
}

export default function OverviewPage() {
  const { api, user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0, completed: 0, inProgress: 0, todo: 0, totalUsers: 0, totalTeamMembers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, taskRes] = await Promise.all([
          api.get('/stats'),
          api.get('/tasks'),
        ]);
        const s = statsRes.data.data;
        setStats({
          total:            s.totalTasks,
          completed:        s.tasksDone,
          inProgress:       s.tasksInProgress,
          todo:             s.tasksTodo,
          totalUsers:       s.totalUsers,
          totalTeamMembers: s.totalTeamMembers,
        });
        setTasks(taskRes.data.data.slice(0, 5));
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [api]);

  const completionRate = stats.total > 0
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;

  const statCards = [
    { label: 'Total Tasks',    value: stats.total,            icon: CheckSquare, color: '#6366f1' },
    { label: 'Completed',      value: stats.completed,        icon: TrendingUp,  color: '#22c55e' },
    { label: 'In Progress',    value: stats.inProgress,       icon: Clock,       color: '#f59e0b' },
    { label: 'Team Members',   value: stats.totalTeamMembers, icon: Users,       color: '#38bdf8' },
  ];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      'todo':        'badge badge-todo',
      'in-progress': 'badge badge-inprogress',
      'completed':   'badge badge-completed',
    };
    return map[status] || 'badge badge-todo';
  };

  const priorityBadge = (priority: string) => {
    const map: Record<string, string> = {
      'low':    'badge badge-low',
      'medium': 'badge badge-medium',
      'high':   'badge badge-high',
    };
    return map[priority] || 'badge badge-medium';
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Here&apos;s what&apos;s happening in your workspace.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 mb-8" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card" style={{ padding: '1.25rem' }}>
            <div className="flex items-center justify-between mb-3">
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{label}</span>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: `${color}18` }}
              >
                <Icon size={15} style={{ color }} />
              </div>
            </div>
            <p className="text-3xl font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'DM Mono, monospace' }}>
              {loading ? '—' : value}
            </p>
          </div>
        ))}
      </div>

      {/* Completion bar + recent tasks */}
      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 1fr' }}>

        {/* Completion rate */}
        <div className="card">
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>Completion Rate</h2>
          <div className="flex items-end gap-3 mb-4">
            <span className="text-4xl font-semibold" style={{ fontFamily: 'DM Mono, monospace', color: 'var(--text-primary)' }}>
              {completionRate}%
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', paddingBottom: '6px' }}>
              of tasks done
            </span>
          </div>
          <div className="w-full rounded-full h-2" style={{ background: 'var(--bg-overlay)' }}>
            <div
              className="h-2 rounded-full transition-all duration-700"
              style={{ width: `${completionRate}%`, background: 'var(--brand)' }}
            />
          </div>
          <div className="flex gap-4 mt-4">
            {[
              { label: 'To do',       count: stats.todo,       color: '#a8a29e' },
              { label: 'In progress', count: stats.inProgress, color: '#93c5fd' },
              { label: 'Done',        count: stats.completed,  color: '#86efac' },
            ].map(({ label, count, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'DM Mono, monospace' }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent tasks */}
        <div className="card">
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>Recent Tasks</h2>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-8 rounded-lg animate-pulse" style={{ background: 'var(--bg-overlay)' }} />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No tasks yet. Create your first one!</p>
          ) : (
            <div className="space-y-2">
              {tasks.map(task => (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg"
                  style={{ background: 'var(--bg-elevated)' }}
                >
                  <span
                    className="text-sm truncate flex-1"
                    style={{
                      color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                    }}
                  >
                    {task.title}
                  </span>
                  <span className={priorityBadge(task.priority)}>{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
