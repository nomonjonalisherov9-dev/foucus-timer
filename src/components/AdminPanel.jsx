import { useState } from 'react';
import {
  BarChart3,
  Download,
  Lock,
  LogOut,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const ADMIN_PASS = 'n1monjon_alisherov';

const COLOR_FIELDS = [
  { key: 'bgPrimary', isHex: true },
  { key: 'bgSecondary', isHex: true },
  { key: 'bgGradient1', isHex: true },
  { key: 'bgGradient2', isHex: true },
  { key: 'bgGradient3', isHex: true },
  { key: 'cardBg', isHex: false },
  { key: 'cardBorder', isHex: false },
  { key: 'textPrimary', isHex: true },
  { key: 'textSecondary', isHex: true },
  { key: 'accentPrimary', isHex: true },
  { key: 'accentSecondary', isHex: true },
];

export default function AdminPanel() {
  const {
    adminOpen,
    setAdminOpen,
    adminAuthed,
    setAdminAuthed,
    themes,
    themeMode,
    setThemeMode,
    updateThemeField,
    saveThemes,
    resetThemes,
    bgPresets,
    setBgPresets,
    settings,
    updateSettings,
    quotes,
    setQuotes,
    sessions,
    tasks,
    clearSessions,
    lang,
    t,
  } = useApp();

  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState('theme');
  const [editThemeTab, setEditThemeTab] = useState(themeMode);
  const [toast, setToast] = useState('');

  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetColors, setNewPresetColors] = useState(['#6366F1', '#EC4899', '#06B6D4']);

  const [newQuote, setNewQuote] = useState({
    tagUz: '',
    tagEn: '',
    tagRu: '',
    textUz: '',
    textEn: '',
    textRu: '',
    author: '',
  });

  if (!adminOpen) return null;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASS) {
      setAdminAuthed(true);
      setError(false);
      setPassword('');
    } else {
      setError(true);
    }
  };

  const handleSwitchThemeEdit = (mode) => {
    setEditThemeTab(mode);
    setThemeMode(mode);
  };

  const handleAddPreset = (e) => {
    e.preventDefault();
    const clean = newPresetName.trim();
    if (!clean) return;
    const item = {
      id: `custom-${Date.now()}`,
      name: { uz: clean, en: clean, ru: clean },
      colors: [...newPresetColors],
      lightColors: [...newPresetColors],
    };
    setBgPresets((prev) => [...prev, item]);
    setNewPresetName('');
    showToast(t.admin.savedToast);
  };

  const handleDeletePreset = (id) => {
    if (bgPresets.length <= 1) return;
    setBgPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddQuote = (e) => {
    e.preventDefault();
    if (!newQuote.textUz.trim() && !newQuote.textEn.trim() && !newQuote.textRu.trim()) return;
    const fallbackText = newQuote.textUz || newQuote.textEn || newQuote.textRu;
    const fallbackTag = newQuote.tagUz || newQuote.tagEn || newQuote.tagRu || 'Focus';
    const item = {
      id: `q-${Date.now()}`,
      tag: {
        uz: newQuote.tagUz || fallbackTag,
        en: newQuote.tagEn || fallbackTag,
        ru: newQuote.tagRu || fallbackTag,
      },
      text: {
        uz: newQuote.textUz || fallbackText,
        en: newQuote.textEn || fallbackText,
        ru: newQuote.textRu || fallbackText,
      },
      author: {
        uz: newQuote.author || 'FocusFlow',
        en: newQuote.author || 'FocusFlow',
        ru: newQuote.author || 'FocusFlow',
      },
    };
    setQuotes((prev) => [item, ...prev]);
    setNewQuote({
      tagUz: '',
      tagEn: '',
      tagRu: '',
      textUz: '',
      textEn: '',
      textRu: '',
      author: '',
    });
    showToast(t.admin.savedToast);
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      themes,
      settings,
      tasks,
      sessions,
      bgPresets,
      quotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow-pro-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalMinutes = sessions.reduce((acc, s) => acc + (Number(s.duration) || 0), 0);
  const completedTasksCount = tasks.filter((item) => item.completed).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      {!adminAuthed ? (
        <div className="glass-card rounded-3xl w-full max-w-md p-6 sm:p-8 relative">
          <button
            type="button"
            onClick={() => {
              setAdminOpen(false);
              setError(false);
              setPassword('');
            }}
            className="absolute top-4 right-4 w-9 h-9 rounded-xl border flex items-center justify-center hover:bg-white/10"
            style={{ borderColor: 'var(--card-border)' }}
            aria-label={t.admin.close}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-2xl accent-gradient-bg text-white flex items-center justify-center mb-4 shadow-lg">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold">{t.admin.loginTitle}</h2>
          <p className="text-sm mt-1 mb-5" style={{ color: 'var(--text-secondary)' }}>
            {t.admin.loginSubtitle}
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              placeholder={t.admin.passwordPlaceholder}
              autoFocus
              className="w-full px-4 py-3 rounded-xl border bg-black/20 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              style={{ borderColor: error ? '#F43F5E' : 'var(--card-border)', color: 'var(--text-primary)' }}
            />
            {error && <p className="text-xs font-semibold text-rose-400">{t.admin.wrongPassword}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl accent-gradient-bg text-white font-bold text-sm shadow-lg hover:opacity-95 transition"
            >
              {t.admin.loginBtn}
            </button>
          </form>
        </div>
      ) : (
        <div className="glass-card rounded-3xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
          <div
            className="px-5 sm:px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl accent-gradient-bg text-white flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </span>
              <h2 className="text-base sm:text-lg font-extrabold">{t.admin.panelTitle}</h2>
              {toast && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {toast}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAdminAuthed(false)}
                className="px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 hover:bg-white/10"
                style={{ borderColor: 'var(--card-border)' }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.admin.logout}</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                className="w-9 h-9 rounded-xl border flex items-center justify-center hover:bg-white/10"
                style={{ borderColor: 'var(--card-border)' }}
                aria-label={t.admin.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="px-5 sm:px-6 py-3 border-b flex flex-wrap gap-2"
            style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.03)' }}
          >
            {[
              { id: 'theme', icon: Palette, label: t.admin.tabs.theme },
              { id: 'backgrounds', icon: Sparkles, label: t.admin.tabs.backgrounds },
              { id: 'settings', icon: Settings, label: t.admin.tabs.settings },
              { id: 'analytics', icon: BarChart3, label: t.admin.tabs.analytics },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  activeTab === id ? 'accent-gradient-bg text-white shadow' : 'hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
            {activeTab === 'theme' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1.5 p-1 rounded-xl border"
                    style={{ borderColor: 'var(--card-border)' }}
                  >
                    {['dark', 'light'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleSwitchThemeEdit(m)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                          editThemeTab === m ? 'accent-gradient-bg text-white' : 'hover:bg-white/10'
                        }`}
                      >
                        {m === 'dark' ? t.admin.themeEditor.darkTab : t.admin.themeEditor.lightTab}
                      </button>
                    ))}
                  </div>

                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {t.admin.themeEditor.liveHint}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {COLOR_FIELDS.map(({ key, isHex }) => {
                    const val = themes[editThemeTab]?.[key] || '';
                    return (
                      <div
                        key={key}
                        className="rounded-2xl p-3.5 border space-y-2"
                        style={{
                          borderColor: 'var(--card-border)',
                          background: 'rgba(255,255,255,0.04)',
                        }}
                      >
                        <label className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {t.admin.themeEditor[key]}
                        </label>
                        <div className="flex items-center gap-2">
                          {isHex && (
                            <input
                              type="color"
                              value={val.startsWith('#') ? val : '#6366F1'}
                              onChange={(e) => updateThemeField(editThemeTab, key, e.target.value)}
                              className="w-10 h-9 rounded-lg border-0 bg-transparent shrink-0"
                            />
                          )}
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => updateThemeField(editThemeTab, key, e.target.value)}
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-xs font-mono bg-black/20 border focus:outline-none"
                            style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveThemes();
                      showToast(t.admin.savedToast);
                    }}
                    className="px-5 py-2.5 rounded-xl accent-gradient-bg text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:opacity-95"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t.admin.themeEditor.saveBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      resetThemes(editThemeTab);
                      showToast(t.admin.resetToast);
                    }}
                    className="px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 hover:bg-white/10"
                    style={{ borderColor: 'var(--card-border)' }}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.admin.themeEditor.resetBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'backgrounds' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    className="rounded-2xl p-4 border space-y-2"
                    style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                  >
                    <label className="text-xs font-bold">{t.admin.bgManager.autoplaySpeed}</label>
                    <input
                      type="number"
                      min="5"
                      max="120"
                      value={settings.bgIntervalSeconds}
                      onChange={(e) =>
                        updateSettings({ bgIntervalSeconds: Math.max(5, Number(e.target.value) || 15) })
                      }
                      className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                  </div>

                  <div
                    className="rounded-2xl p-4 border space-y-2"
                    style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                  >
                    <label className="text-xs font-bold flex justify-between">
                      <span>{t.admin.bgManager.bgIntensity}</span>
                      <span className="font-mono">{Math.round(settings.bgIntensity * 100)}%</span>
                    </label>
                    <input
                      type="range"
                      min="0.2"
                      max="1"
                      step="0.05"
                      value={settings.bgIntensity}
                      onChange={(e) => updateSettings({ bgIntensity: parseFloat(e.target.value) })}
                      className="studio-range w-full"
                    />
                  </div>

                  <div
                    className="rounded-2xl p-4 border space-y-2"
                    style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                  >
                    <label className="text-xs font-bold flex justify-between">
                      <span>{t.admin.bgManager.particlesIntensity}</span>
                      <span className="font-mono">{Math.round(settings.particlesIntensity * 100)}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.particlesIntensity}
                      onChange={(e) =>
                        updateSettings({ particlesIntensity: parseFloat(e.target.value) })
                      }
                      className="studio-range w-full"
                    />
                  </div>
                </div>

                <form
                  onSubmit={handleAddPreset}
                  className="rounded-2xl p-4 border space-y-3"
                  style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                >
                  <h3 className="text-sm font-bold">{t.admin.bgManager.addTitle}</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="text"
                      value={newPresetName}
                      onChange={(e) => setNewPresetName(e.target.value)}
                      placeholder={t.admin.bgManager.nameLabel}
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl text-sm bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                    <div className="flex items-center gap-2">
                      {newPresetColors.map((c, idx) => (
                        <input
                          key={idx}
                          type="color"
                          value={c}
                          onChange={(e) => {
                            const next = [...newPresetColors];
                            next[idx] = e.target.value;
                            setNewPresetColors(next);
                          }}
                          className="w-9 h-9 rounded-lg bg-transparent border-0"
                        />
                      ))}
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl accent-gradient-bg text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.admin.bgManager.addBtn}</span>
                    </button>
                  </div>
                </form>

                <div>
                  <h3 className="text-sm font-bold mb-3">{t.admin.bgManager.presetsList}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {bgPresets.map((p) => {
                      const label =
                        typeof p.name === 'string' ? p.name : p.name?.[lang] || p.name?.en;
                      return (
                        <div
                          key={p.id}
                          className="rounded-2xl p-3 border flex items-center justify-between gap-2"
                          style={{
                            borderColor: 'var(--card-border)',
                            background: 'rgba(255,255,255,0.04)',
                          }}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-10 h-10 rounded-xl shrink-0"
                              style={{
                                background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]}, ${p.colors[2]})`,
                              }}
                            />
                            <span className="text-xs font-bold truncate">{label}</span>
                          </div>
                          {bgPresets.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeletePreset(p.id)}
                              className="p-2 rounded-lg hover:bg-rose-500/20 hover:text-rose-400"
                              aria-label={t.admin.bgManager.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div
                  className="rounded-2xl p-4 border space-y-4"
                  style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                >
                  <h3 className="text-sm font-bold">{t.admin.sysSettings.timerDefaults}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {['pomodoro', 'shortBreak', 'longBreak', 'deepWork', 'custom'].map((modeKey) => (
                      <div key={modeKey} className="space-y-1">
                        <label className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {t.modes[modeKey]}
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="180"
                          value={settings.durations[modeKey]}
                          onChange={(e) =>
                            updateSettings({
                              durations: {
                                [modeKey]: Math.max(1, Math.min(180, Number(e.target.value) || 1)),
                              },
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-black/20 border"
                          style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-2">
                    <label className="flex items-center gap-2 text-xs font-semibold">
                      <span>{t.admin.sysSettings.dailyGoal}:</span>
                      <input
                        type="number"
                        min="15"
                        max="720"
                        value={settings.dailyGoalMinutes}
                        onChange={(e) =>
                          updateSettings({
                            dailyGoalMinutes: Math.max(15, Number(e.target.value) || 60),
                          })
                        }
                        className="w-20 px-2.5 py-1.5 rounded-lg font-mono bg-black/20 border"
                        style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                      />
                    </label>

                    <label className="flex items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={settings.customCursorEnabled}
                        onChange={(e) =>
                          updateSettings({ customCursorEnabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-indigo-500"
                      />
                      <span>{t.admin.sysSettings.cursorDefault}</span>
                    </label>
                  </div>
                </div>

                <form
                  onSubmit={handleAddQuote}
                  className="rounded-2xl p-4 border space-y-3"
                  style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                >
                  <h3 className="text-sm font-bold">{t.admin.sysSettings.quotesTitle}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={newQuote.tagUz}
                      onChange={(e) => setNewQuote({ ...newQuote, tagUz: e.target.value })}
                      placeholder={t.admin.sysSettings.tagUz}
                      className="px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                    <input
                      type="text"
                      value={newQuote.tagEn}
                      onChange={(e) => setNewQuote({ ...newQuote, tagEn: e.target.value })}
                      placeholder={t.admin.sysSettings.tagEn}
                      className="px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                    <input
                      type="text"
                      value={newQuote.tagRu}
                      onChange={(e) => setNewQuote({ ...newQuote, tagRu: e.target.value })}
                      placeholder={t.admin.sysSettings.tagRu}
                      className="px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <textarea
                      rows="2"
                      value={newQuote.textUz}
                      onChange={(e) => setNewQuote({ ...newQuote, textUz: e.target.value })}
                      placeholder={t.admin.sysSettings.textUz}
                      className="px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                    <textarea
                      rows="2"
                      value={newQuote.textEn}
                      onChange={(e) => setNewQuote({ ...newQuote, textEn: e.target.value })}
                      placeholder={t.admin.sysSettings.textEn}
                      className="px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                    <textarea
                      rows="2"
                      value={newQuote.textRu}
                      onChange={(e) => setNewQuote({ ...newQuote, textRu: e.target.value })}
                      placeholder={t.admin.sysSettings.textRu}
                      className="px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      value={newQuote.author}
                      onChange={(e) => setNewQuote({ ...newQuote, author: e.target.value })}
                      placeholder={t.admin.sysSettings.authorLabel}
                      className="flex-1 min-w-[160px] px-3 py-2 rounded-xl text-xs bg-black/20 border"
                      style={{ borderColor: 'var(--card-border)', color: 'var(--text-primary)' }}
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl accent-gradient-bg text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.admin.sysSettings.addQuote}</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {quotes.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl p-3 border flex items-center justify-between gap-3 text-xs"
                      style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.03)' }}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-bold mr-2 accent-gradient-text">
                          [{q.tag?.[lang] || q.tag?.en}]
                        </span>
                        <span>{q.text?.[lang] || q.text?.en}</span>
                      </div>
                      {quotes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setQuotes((prev) => prev.filter((item) => item.id !== q.id))}
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 hover:text-rose-400 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: t.admin.dataManager.totalSessions, value: sessions.length },
                    { label: t.admin.dataManager.totalMinutes, value: totalMinutes },
                    { label: t.admin.dataManager.totalTasks, value: tasks.length },
                    { label: t.admin.dataManager.completedTasks, value: completedTasksCount },
                  ].map((stat, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl p-4 border"
                      style={{ borderColor: 'var(--card-border)', background: 'rgba(255,255,255,0.04)' }}
                    >
                      <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                        {stat.label}
                      </div>
                      <div className="text-2xl font-extrabold font-mono">{stat.value}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="px-5 py-2.5 rounded-xl accent-gradient-bg text-white text-xs font-bold flex items-center gap-2 shadow-lg hover:opacity-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.admin.dataManager.exportJson}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.admin.dataManager.confirmClear)) {
                        clearSessions();
                        showToast(t.admin.resetToast);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl border border-rose-500/40 text-rose-400 bg-rose-500/10 text-xs font-bold flex items-center gap-2 hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>{t.admin.dataManager.clearStats}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
