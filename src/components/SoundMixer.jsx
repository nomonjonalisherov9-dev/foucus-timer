import { useState } from 'react';
import {
  Clock,
  CloudRain,
  Headphones,
  Radio,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../utils/audioEngine';

const CHANNELS = [
  { id: 'rain', icon: CloudRain, descKey: 'rainDesc' },
  { id: 'brown', icon: Waves, descKey: 'brownDesc' },
  { id: 'alpha', icon: Radio, descKey: 'alphaDesc' },
  { id: 'tick', icon: Clock, descKey: 'tickDesc' },
];

export default function SoundMixer() {
  const { t } = useApp();
  const [volumes, setVolumes] = useState({ rain: 0, brown: 0, alpha: 0, tick: 0 });
  const [muted, setMuted] = useState(false);

  const handleVolumeChange = (id, val) => {
    const num = parseFloat(val);
    setVolumes((prev) => ({ ...prev, [id]: num }));
    if (muted && num > 0) {
      setMuted(false);
      audioEngine.setMuted(false);
    }
    audioEngine.setChannelVolume(id, num);
  };

  const toggleChannel = (id) => {
    const next = volumes[id] > 0 ? 0 : 0.45;
    handleVolumeChange(id, next);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const activeCount = Object.values(volumes).filter((v) => v > 0).length;

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl accent-gradient-bg text-white flex items-center justify-center shadow-lg">
            <Headphones className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-bold leading-tight">{t.sounds.title}</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {t.sounds.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition hover:scale-105 ${
            muted ? 'bg-rose-500/20 text-rose-300 border-rose-400/40' : ''
          }`}
          style={
            muted
              ? undefined
              : { borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }
          }
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{muted ? t.sounds.unmuteAll : t.sounds.muteAll}</span>
          {activeCount > 0 && !muted && (
            <span className="px-1.5 py-0.5 rounded-md text-[10px] accent-gradient-bg text-white">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CHANNELS.map(({ id, icon: Icon, descKey }) => {
          const vol = volumes[id];
          const isOn = vol > 0 && !muted;

          return (
            <div
              key={id}
              className="rounded-2xl p-3.5 border transition-all duration-200"
              style={{
                borderColor: isOn ? 'var(--accent-primary)' : 'var(--card-border)',
                background: isOn ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255,255,255,0.04)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => toggleChannel(id)}
                  className="flex items-center gap-2.5 text-left min-w-0"
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                      isOn ? 'accent-gradient-bg text-white shadow-md' : 'bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{t.sounds[id]}</div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                      {t.sounds[descKey]}
                    </div>
                  </div>
                </button>
                <span className="text-xs font-mono font-bold tabular-nums w-9 text-right">
                  {Math.round(vol * 100)}%
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={vol}
                onChange={(e) => handleVolumeChange(id, e.target.value)}
                className="studio-range w-full"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
