import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, BarChart3, Clock, Flame, History, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateStreak, todayKey } from '../utils/storage';

const DAY_LABELS = {
  uz: ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
};

export default function AnalyticsPanel() {
  const { sessions, settings, activeAccents, lang, t } = useApp();

  const today = todayKey();

  const { todayMinutes, todayCount, streak, weeklyData } = useMemo(() => {
    let mins = 0;
    let cnt = 0;
    const byDate = {};

    sessions.forEach((s) => {
      byDate[s.dateKey] = (byDate[s.dateKey] || 0) + (Number(s.duration) || 0);
      if (s.dateKey === today) {
        mins += Number(s.duration) || 0;
        cnt += 1;
      }
    });

    const days = [];
    const now = new Date();
    const names = DAY_LABELS[lang] || DAY_LABELS.en;
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        day: names[d.getDay()],
        minutes: byDate[key] || 0,
      });
    }

    return {
      todayMinutes: mins,
      todayCount: cnt,
      streak: calculateStreak(sessions),
      weeklyData: days,
    };
  }, [sessions, today, lang]);

  const goal = Math.max(15, Number(settings.dailyGoalMinutes) || 240);
  const goalPct = Math.min(100, Math.round((todayMinutes / goal) * 100));
  const ringR = 34;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - goalPct / 100);

  const formatMinutes = (m) => {
    if (m < 60) return `${m} ${t.stats.min}`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem ? `${h}${t.stats.hr} ${rem}${t.stats.min}` : `${h} ${t.stats.hr}`;
  };

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl accent-gradient-bg text-white flex items-center justify-center shadow-lg">
            <BarChart3 className="w-4 h-4" />
          </span>
          <h2 className="text-base font-bold">{t.stats.title}</h2>
        </div>
        {goalPct >= 100 && (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            {t.stats.goalReached}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          className="rounded-2xl p-3.5 border"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
        >
          <div className="flex items-center gap-1.5 text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
            <Clock className="w-3.5 h-3.5" />
            <span>{t.stats.todayFocus}</span>
          </div>
          <div className="text-lg font-extrabold font-mono tabular-nums">{formatMinutes(todayMinutes)}</div>
        </div>

        <div
          className="rounded-2xl p-3.5 border"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
        >
          <div className="flex items-center gap-1.5 text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
            <Target className="w-3.5 h-3.5" />
            <span>{t.stats.sessionsDone}</span>
          </div>
          <div className="text-lg font-extrabold font-mono tabular-nums">{todayCount}</div>
        </div>

        <div
          className="rounded-2xl p-3.5 border"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
        >
          <div className="flex items-center gap-1.5 text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>{t.stats.streak}</span>
          </div>
          <div className="text-lg font-extrabold font-mono tabular-nums">
            {streak} <span className="text-xs font-sans font-semibold">{t.stats.days}</span>
          </div>
        </div>

        <div
          className="rounded-2xl p-3 border flex items-center justify-between gap-2"
          style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
        >
          <div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.stats.dailyGoal}
            </div>
            <div className="text-sm font-extrabold font-mono tabular-nums mt-0.5">
              {formatMinutes(goal)}
            </div>
          </div>
          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={ringR}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={ringR}
                fill="none"
                stroke={activeAccents[0]}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="absolute text-[10px] font-mono font-bold">{goalPct}%</span>
          </div>
        </div>
      </div>

      <div
        className="rounded-2xl p-4 border"
        style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.03)' }}
      >
        <div className="text-xs font-bold mb-3" style={{ color: 'var(--text-secondary)' }}>
          {t.stats.weeklyChart}
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="weeklyBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={activeAccents[0]} stopOpacity={0.95} />
                  <stop offset="100%" stopColor={activeAccents[1]} stopOpacity={0.65} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.06)' }}
                contentStyle={{
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '12px',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="minutes" fill="url(#weeklyBarGrad)" radius={[8, 8, 2, 2]} maxBarSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-1.5 text-xs font-bold mb-2.5" style={{ color: 'var(--text-secondary)' }}>
          <History className="w-3.5 h-3.5" />
          <span>{t.stats.history}</span>
        </div>
        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
          {sessions.length === 0 ? (
            <p className="text-xs py-3 text-center" style={{ color: 'var(--text-secondary)' }}>
              {t.stats.noHistory}
            </p>
          ) : (
            sessions.slice(0, 8).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs"
                style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.03)' }}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold truncate">{s.taskTitle}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {t.modes[s.mode] || s.mode} • {s.dateKey}
                  </div>
                </div>
                <span className="font-mono font-bold px-2 py-0.5 rounded-lg accent-gradient-bg text-white shrink-0">
                  {s.duration} {t.stats.min}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
