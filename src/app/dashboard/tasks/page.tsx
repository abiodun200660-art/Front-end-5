'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Loader2, X, Check } from 'lucide-react';

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
}

const EMPTY: Omit<Task, '_id'> = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

export default function TasksPage() {
  const { api } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState<Omit<Task, '_id'>>(EMPTY);
  const [filter, setFilter] = useState<'all' | 'todo' | 'in-progress' | 'completed'>('all');

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.data);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit   = (t: Task) => { setEditing(t); setForm({ title: t.title, description: t.description || '', status: t.status, priority: t.priority, dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '' }); setShowModal(true); };
  const closeModal = () => setShowModal(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { data } = await api.put(`/tasks/${editing._id}`, form);
        setTasks(ts => ts.map(t => t._id === editing._id ? data.data : t));
        toast.success('Task updated');
      } else {
        const { data } = await api.post('/tasks', form);
        setTasks(ts => [data.data, ...ts]);
        toast.success('Task created');
      }
      closeModal();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(ts => ts.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const toggleStatus = async (task: Task) => {
    const next = task.status === 'completed' ? 'todo' : 'completed';
    try {
      const { data } = await api.put(`/tasks/${task._id}`, { ...task, status: next });
      setTasks(ts => ts.map(t => t._id === task._id ? data.data : t));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  const statusColor: Record<string, string> = {
    'todo': '#a8a29e', 'in-progress': '#93c5fd', 'completed': '#86efac'
  };
  const priorityClass: Record<string, string> = {
    'low': 'badge badge-low', 'medium': 'badge badge-medium', 'high': 'badge badge-high'
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Tasks</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '2px' }}>
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={15} /> New Task
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 p-1 rounded-lg w-fit" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
        {(['all', 'todo', 'in-progress', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-md text-xs font-medium transition-all"
            style={{
              background: filter === f ? 'var(--bg-overlay)' : 'transparent',
              color:      filter === f ? 'var(--text-primary)' : 'var(--text-muted)',
              textTransform: 'capitalize',
            }}
          >
            {f === 'all' ? 'All' : f.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Task list */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--text-muted)' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-14">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No tasks here. Create one to get started.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(task => (
            <div
              key={task._id}
              className="flex items-center gap-4 px-4 py-3 rounded-xl transition-all"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
            >
              {/* Status toggle */}
              <button
                onClick={() => toggleStatus(task)}
                className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center border-2 transition-all"
                style={{
                  borderColor: task.status === 'completed' ? 'var(--success)' : 'var(--border)',
                  background:  task.status === 'completed' ? 'var(--success)' : 'transparent',
                }}
              >
                {task.status === 'completed' && <Check size={11} color="#fff" strokeWidth={3} />}
              </button>

              {/* Title + description */}
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm font-medium"
                  style={{
                    color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </p>
                {task.description && (
                  <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{task.description}</p>
                )}
              </div>

              {/* Status dot */}
              <div className="flex items-center gap-1.5 hidden sm:flex">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor[task.status] }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {task.status.replace('-', ' ')}
                </span>
              </div>

              {/* Priority badge */}
              <span className={priorityClass[task.priority]}>{task.priority}</span>

              {/* Due date */}
              {task.dueDate && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'DM Mono, monospace' }}>
                  {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}

              {/* Actions */}
              <div className="flex items-center gap-1">
                <button className="btn btn-ghost p-1.5" onClick={() => openEdit(task)} style={{ border: 'none' }}>
                  <Pencil size={13} />
                </button>
                <button className="btn btn-danger p-1.5" onClick={() => handleDelete(task._id)} style={{ border: 'none' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 animate-in"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {editing ? 'Edit task' : 'New task'}
              </h2>
              <button className="btn btn-ghost p-1.5" onClick={closeModal} style={{ border: 'none' }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input
                  className="input"
                  placeholder="Task title"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input"
                  placeholder="Optional description..."
                  rows={3}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Task['status'] }))}>
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Due date</label>
                <input
                  className="input"
                  type="date"
                  value={form.dueDate}
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" className="btn btn-ghost flex-1 justify-center" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary flex-1 justify-center" disabled={saving}>
                  {saving ? <Loader2 size={15} className="animate-spin" /> : editing ? 'Save changes' : 'Create task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
