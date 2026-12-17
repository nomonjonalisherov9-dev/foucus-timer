import { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Target,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTimer } from '../hooks/useTimer';

const MODES = ['pomodoro', 'shortBreak', 'longBreak', 'deepWork', 'custom'];

export default function FocusTimer() {
  const {
    timerMode,
    setTimerMode,
    settings,
    updateSettings,
    activeAccents,
    tasks,
    activeTaskId,
    zenMode,
    setZenMode,
    adminOpen,
    t,
  } = useApp();

  const { secondsLeft, isRunning, progress, toggleStart, reset, skip, addFiveMinutes } = useTimer();
  const [customInput, setCustomInput] = useState(String(settings.durations.custom || 35));

  useEffect(() => {
    setCustomInput(String(settings.durations.custom || 35));
  }, [settings.durations.custom]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (adminOpen) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        toggleStart();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        reset();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setZenMode((prev) => !prev);
      } else if (e.key === 'Escape' && zenMode) {
        setZenMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleStart, reset, setZenMode, zenMode, adminOpen]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const radius = 136;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);

  const activeTask = tasks.find((item) => item.id === activeTaskId);

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const parsed = Math.max(1, Math.min(180, parseInt(customInput, 10) || 25));
    setCustomInput(String(parsed));
    updateSettings({ durations: { custom: parsed } });
  };

  return (
    <section
      className={`glass-card rounded-3xl p-5 sm:p-8 flex flex-col items-center relative overflow-hidden ${
        zenMode ? 'max-w-2xl w-full mx-auto my-auto' : 'w-full'
      }`}
    >
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-6">
        <div
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl border"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.05)' }}
        >
          {MODES.map((m) => {
            const active = timerMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setTimerMode(m)}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  active ? 'accent-gradient-bg text-white shadow-lg scale-[1.02]' : 'hover:bg-white/10'
                }`}
                style={active ? undefined : { color: 'var(--text-secondary)' }}
              >
                {t.modes[m]}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setZenMode((prev) => !prev)}
          className="px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition hover:scale-105"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
          title={zenMode ? t.controls.exitZen : t.controls.zenMode}
        >
          {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          <span className="hidden sm:inline">
            {zenMode ? t.controls.exitZen : t.controls.zenMode}
          </span>
        </button>
      </div>

      {timerMode === 'custom' && (
        <form
          onSubmit={handleApplyCustom}
          className="mb-5 flex items-center gap-2 px-3.5 py-2 rounded-2xl border"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.05)' }}
        >
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {t.controls.customMinutes}:
          </span>
          <input
            type="number"
            min="1"
            max="180"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="w-16 px-2 py-1 rounded-lg text-sm font-mono font-bold text-center bg-black/20 border focus:outline-none"
            style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-lg text-xs font-bold text-white accent-gradient-bg hover:opacity-95 transition"
          >
            {t.controls.set}
          </button>
        </form>
      )}

      <div className="relative flex items-center justify-center my-2">
        <svg
          className="w-[270px] h-[270px] sm:w-[320px] sm:h-[320px] -rotate-90 drop-shadow-2xl"
          viewBox="0 0 320 320"
        >
          <defs>
            <linearGradient id="timerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={activeAccents[0]} />
              <stop offset="100%" stopColor={activeAccents[1]} />
            </linearGradient>
            <filter id="ringGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle
            cx="160"
            cy="160"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="12"
          />

          <circle
            cx="160"
            cy="160"
            r={radius}
            fill="none"
            stroke="url(#timerRingGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
            filter="url(#ringGlow)"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase mb-2 border"
            style={{
              borderColor: 'var(--card-border)',
              background: 'rgba(255,255,255,0.08)',
              color: 'var(--text-secondary)',
            }}
          >
            {t.modes[timerMode]}
          </span>
          <div className="font-mono font-extrabold text-6xl sm:text-7xl tracking-tight tabular-nums leading-none">
            {mins}:{secs}
          </div>
          <span className="mt-3 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          aria-label={t.controls.reset}
          title={t.controls.reset}
          className="w-11 h-11 rounded-2xl border flex items-center justify-center transition hover:scale-105"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleStart}
          className="px-8 h-12 rounded-2xl accent-gradient-bg text-white font-bold text-base flex items-center gap-2.5 shadow-xl transition-transform hover:scale-[1.03] active:scale-[0.98]"
          style={{ boxShadow: `0 12px 30px -6px ${activeAccents[0]}99` }}
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
          <span>{isRunning ? t.controls.pause : t.controls.start}</span>
        </button>

        <button
          type="button"
          onClick={skip}
          aria-label={t.controls.skip}
          title={t.controls.skip}
          className="w-11 h-11 rounded-2xl border flex items-center justify-center transition hover:scale-105"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={addFiveMinutes}
          className="px-3.5 h-11 rounded-2xl border text-xs font-bold flex items-center gap-1 transition hover:scale-105"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.controls.addFive}</span>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs">
        <button
          type="button"
          onClick={() => updateSettings({ autoStartNext: !settings.autoStartNext })}
          className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-semibold transition ${
            settings.autoStartNext ? 'accent-gradient-bg text-white border-transparent' : ''
          }`}
          style={
            settings.autoStartNext
              ? undefined
              : {
                  borderColor: 'var(--card-border)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{t.controls.autoStart}</span>
        </button>
      </div>

      <div
        className="mt-6 w-full rounded-2xl px-4 py-3 border flex items-center gap-3"
        style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.05)' }}
      >
        <span className="w-8 h-8 rounded-xl accent-gradient-bg text-white flex items-center justify-center shrink-0">
          <Target className="w-4 h-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            {t.tasks.activeLabel}
          </div>
          <div className="text-sm font-bold truncate">
            {activeTask ? activeTask.title : t.tasks.noActive}
          </div>
        </div>
        {activeTask && (
          <span
            className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg border shrink-0"
            style={{ borderColor: 'var(--card-border)' }}
          >
            {activeTask.completedSessions}/{activeTask.estimatedSessions}
          </span>
        )}
      </div>
    </section>
  );
}
