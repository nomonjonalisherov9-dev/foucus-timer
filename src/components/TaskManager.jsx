import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ListTodo,
  Pencil,
  Pin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audioEngine';

export default function TaskManager() {
  const { tasks, setTasks, activeTaskId, setActiveTaskId, settings, t } = useApp();
  const [title, setTitle] = useState('');
  const [estimated, setEstimated] = useState(2);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editEst, setEditEst] = useState(2);

  const handleAdd = (e) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    const newTask = {
      id: `t-${Date.now()}`,
      title: clean,
      completed: false,
      estimatedSessions: Math.max(1, Math.min(12, Number(estimated) || 1)),
      completedSessions: 0,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    if (!activeTaskId) setActiveTaskId(newTask.id);
    setTitle('');
    setEstimated(2);
  };

  const toggleComplete = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextCompleted = !task.completed;
        if (nextCompleted && settings.soundNotification) {
          audioEngine.playTaskDone();
        }
        return { ...task, completed: nextCompleted };
      })
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (activeTaskId === id) {
      const next = tasks.find((item) => item.id !== id && !item.completed);
      setActiveTaskId(next ? next.id : null);
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditEst(task.estimatedSessions);
  };

  const saveEdit = (id) => {
    const clean = editTitle.trim();
    if (!clean) return;
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: clean,
              estimatedSessions: Math.max(1, Math.min(12, Number(editEst) || 1)),
            }
          : item
      )
    );
    setEditingId(null);
  };

  const completedTotal = tasks.filter((item) => item.completed).length;

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl accent-gradient-bg text-white flex items-center justify-center shadow-lg">
            <ListTodo className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-bold leading-tight">{t.tasks.title}</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {completedTotal}/{tasks.length} {t.tasks.completedCount}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.tasks.placeholder}
          className="flex-1 px-3.5 py-2.5 rounded-xl text-sm border bg-black/15 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
          style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
        />
        <div className="flex items-center gap-2">
          <label
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border bg-black/15 text-xs"
            style={{ borderColor: 'var(--card-border)', color: 'var(--text-secondary)' }}
          >
            <span>{t.tasks.sessionsLabel}:</span>
            <input
              type="number"
              min="1"
              max="12"
              value={estimated}
              onChange={(e) => setEstimated(e.target.value)}
              className="w-10 bg-transparent text-center font-mono font-bold focus:outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl accent-gradient-bg text-white text-sm font-bold flex items-center gap-1.5 hover:opacity-95 transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.tasks.add}</span>
          </button>
        </div>
      </form>

      <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
        {tasks.length === 0 && (
          <div
            className="rounded-2xl border border-dashed p-6 text-center text-sm"
            style={{ borderColor: 'var(--card-border)', color: 'var(--text-secondary)' }}
          >
            {t.tasks.empty}
          </div>
        )}

        {tasks.map((task) => {
          const isPinned = task.id === activeTaskId;
          const isEditing = editingId === task.id;

          return (
            <div
              key={task.id}
              className={`rounded-2xl p-3 border transition-all duration-200 ${
                isPinned ? 'ring-1 ring-indigo-400/60' : ''
              } ${task.completed ? 'opacity-65' : ''}`}
              style={{
                borderColor: isPinned ? 'var(--accent-primary)' : 'var(--card-border)',
                background: isPinned ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255,255,255,0.04)',
              }}
            >
              {isEditing ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg text-sm bg-black/20 border focus:outline-none"
                    style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                  />
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={editEst}
                    onChange={(e) => setEditEst(e.target.value)}
                    className="w-14 px-2 py-1.5 rounded-lg text-sm font-mono text-center bg-black/20 border focus:outline-none"
                    style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(task.id)}
                    className="p-1.5 rounded-lg accent-gradient-bg text-white"
                    aria-label={t.tasks.save}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-1.5 rounded-lg border hover:bg-white/10"
                    style={{ borderColor: 'var(--card-border)' }}
                    aria-label={t.tasks.cancel}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleComplete(task.id)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-transform active:scale-90 shrink-0 ${
                      task.completed ? 'accent-gradient-bg border-transparent text-white' : ''
                    }`}
                    style={task.completed ? undefined : { borderColor: 'var(--card-border)' }}
                    aria-label="Toggle task complete"
                  >
                    {task.completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-semibold truncate ${
                        task.completed ? 'line-through' : ''
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>
                      {task.completedSessions} / {task.estimatedSessions} {t.tasks.sessionsLabel.toLowerCase()}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTaskId(isPinned ? null : task.id)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                        isPinned ? 'accent-gradient-bg text-white' : 'hover:bg-white/10'
                      }`}
                      style={isPinned ? undefined : { color: 'var(--text-secondary)' }}
                      title={t.tasks.pin}
                    >
                      <Pin className="w-3 h-3" />
                      <span className="hidden sm:inline">
                        {isPinned ? t.tasks.pinned : t.tasks.pin}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => startEdit(task)}
                      className="p-1.5 rounded-lg hover:bg-white/10 transition"
                      style={{ color: 'var(--text-secondary)' }}
                      aria-label={t.tasks.edit}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 hover:text-rose-400 transition"
                      style={{ color: 'var(--text-secondary)' }}
                      aria-label={t.tasks.delete}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
