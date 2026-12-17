import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BackgroundSlider() {
  const { bgPresets, settings, updateSettings, selectPreset, activePreset, lang, t, themeMode } =
    useApp();
  const [progressPct, setProgressPct] = useState(0);

  const intervalMs = Math.max(5, Number(settings.bgIntervalSeconds) || 20) * 1000;

  useEffect(() => {
    if (!settings.bgAutoPlay || bgPresets.length <= 1) {
      setProgressPct(0);
      return;
    }

    const start = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / intervalMs) * 100);
      setProgressPct(pct);
      if (elapsed >= intervalMs) {
        selectPreset((settings.activePresetIndex || 0) + 1);
      }
    }, 100);

    return () => clearInterval(tick);
  }, [settings.bgAutoPlay, settings.activePresetIndex, intervalMs, bgPresets.length, selectPreset]);

  const activeName =
    typeof activePreset?.name === 'string'
      ? activePreset.name
      : activePreset?.name?.[lang] || activePreset?.name?.en || '';

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl accent-gradient-bg flex items-center justify-center text-white shadow-lg">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold leading-tight">{t.bgSlider.title}</h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {activeName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => selectPreset((settings.activePresetIndex || 0) - 1)}
            aria-label={t.bgSlider.prev}
            className="w-8 h-8 rounded-xl flex items-center justify-center border transition hover:scale-105"
            style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ bgAutoPlay: !settings.bgAutoPlay })}
            className={`px-3 h-8 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition hover:scale-105 ${
              settings.bgAutoPlay ? 'accent-gradient-bg text-white shadow-md' : 'border'
            }`}
            style={
              settings.bgAutoPlay
                ? undefined
                : { borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }
            }
          >
            {settings.bgAutoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{settings.bgAutoPlay ? t.bgSlider.autoplay : t.bgSlider.paused}</span>
          </button>

          <button
            type="button"
            onClick={() => selectPreset((settings.activePresetIndex || 0) + 1)}
            aria-label={t.bgSlider.next}
            className="w-8 h-8 rounded-xl flex items-center justify-center border transition hover:scale-105"
            style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="w-full h-1 rounded-full overflow-hidden mb-3.5 bg-white/10">
        <div
          className="h-full rounded-full accent-gradient-bg transition-[width] duration-100 ease-linear"
          style={{ width: `${settings.bgAutoPlay ? progressPct : 0}%` }}
        />
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3.5">
        {bgPresets.map((preset, idx) => {
          const isActive = idx === (settings.activePresetIndex || 0) % bgPresets.length;
          const colors =
            themeMode === 'light' && preset.lightColors ? preset.lightColors : preset.colors;
          const label =
            typeof preset.name === 'string'
              ? preset.name
              : preset.name?.[lang] || preset.name?.en || '';

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(idx)}
              className={`group relative rounded-xl p-1.5 text-left transition-all duration-200 ${
                isActive ? 'ring-2 ring-white scale-[1.03]' : 'opacity-80 hover:opacity-100 hover:scale-[1.02]'
              }`}
              style={{
                background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})`,
                boxShadow: isActive ? `0 8px 20px -4px ${colors[0]}88` : 'none',
              }}
            >
              <div className="h-7 rounded-lg" />
              <span className="block text-[10px] font-bold text-white truncate drop-shadow mt-1 px-0.5">
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t" style={{ borderColor: 'var(--card-border)' }}>
        <label className="flex items-center gap-2.5 flex-1 min-w-[160px]">
          <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
            {t.bgSlider.intensity}
          </span>
          <input
            type="range"
            min="0.2"
            max="1"
            step="0.05"
            value={settings.bgIntensity}
            onChange={(e) => updateSettings({ bgIntensity: parseFloat(e.target.value) })}
            className="studio-range flex-1"
          />
          <span className="text-xs font-mono tabular-nums w-9 text-right">
            {Math.round(settings.bgIntensity * 100)}%
          </span>
        </label>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            {t.bgSlider.interval}:
          </span>
          {[15, 20, 30].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => updateSettings({ bgIntervalSeconds: sec })}
              className={`px-2 py-0.5 rounded-lg text-xs font-semibold transition ${
                settings.bgIntervalSeconds === sec ? 'accent-gradient-bg text-white' : 'hover:bg-white/10'
              }`}
            >
              {sec}
              {t.bgSlider.sec}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
