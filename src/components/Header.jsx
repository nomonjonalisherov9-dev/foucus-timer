import { Flame, Globe, Moon, MousePointerClick, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

const LANGS = [
  { code: 'uz', label: 'UZ' },
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
];

export default function Header() {
  const { themeMode, toggleTheme, lang, setLang, settings, updateSettings, t } = useApp();

  return (
    <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-3 relative z-20">
      <div className="glass-card rounded-2xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl accent-gradient-bg text-white flex items-center justify-center shadow-lg">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-none">
              {t.brand}
            </h1>
            <p className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {t.tagline}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateSettings({ customCursorEnabled: !settings.customCursorEnabled })}
            className={`px-3 h-9 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition hover:scale-105 ${
              settings.customCursorEnabled ? 'accent-gradient-bg text-white border-transparent shadow-md' : ''
            }`}
            style={
              settings.customCursorEnabled
                ? undefined
                : { borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }
            }
            title={t.header.customCursor}
          >
            <MousePointerClick className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.header.customCursor}:</span>
            <span>
              {settings.customCursorEnabled ? t.header.cursorOn : t.header.cursorOff}
            </span>
          </button>

          <div
            className="flex items-center p-1 rounded-xl border h-9"
            style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.05)' }}
          >
            <Globe className="w-3.5 h-3.5 mx-1.5 opacity-70" />
            {LANGS.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code)}
                className={`px-2 py-0.5 rounded-lg text-xs font-bold transition ${
                  lang === item.code ? 'accent-gradient-bg text-white shadow' : 'hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeMode === 'dark' ? t.header.lightMode : t.header.darkMode}
            title={themeMode === 'dark' ? t.header.lightMode : t.header.darkMode}
            className="w-9 h-9 rounded-xl border flex items-center justify-center transition hover:scale-105"
            style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.06)' }}
          >
            {themeMode === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
