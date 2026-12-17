import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  DEFAULT_BG_PRESETS,
  DEFAULT_QUOTES,
  DEFAULT_SETTINGS,
  DEFAULT_THEMES,
  INITIAL_TASKS,
  MODE_ACCENTS,
  createSampleHistory,
} from '../data/defaults';
import { TRANSLATIONS } from '../data/translations';
import { loadJSON, saveJSON, todayKey } from '../utils/storage';

const AppContext = createContext(null);

const KEYS = {
  themeMode: 'ff_theme_mode',
  themes: 'ff_themes_v1',
  lang: 'ff_lang',
  settings: 'ff_settings_v1',
  presets: 'ff_bg_presets_v1',
  quotes: 'ff_quotes_v1',
  tasks: 'ff_tasks_v1',
  activeTaskId: 'ff_active_task_v1',
  sessions: 'ff_sessions_v1',
};

export function AppProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => loadJSON(KEYS.themeMode, 'dark'));
  const [themes, setThemes] = useState(() => {
    const saved = loadJSON(KEYS.themes, null);
    return saved
      ? {
          dark: { ...DEFAULT_THEMES.dark, ...saved.dark },
          light: { ...DEFAULT_THEMES.light, ...saved.light },
        }
      : DEFAULT_THEMES;
  });
  const [lang, setLang] = useState(() => loadJSON(KEYS.lang, 'uz'));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJSON(KEYS.settings, {}),
    durations: {
      ...DEFAULT_SETTINGS.durations,
      ...(loadJSON(KEYS.settings, {})?.durations || {}),
    },
  }));
  const [bgPresets, setBgPresets] = useState(() => loadJSON(KEYS.presets, DEFAULT_BG_PRESETS));
  const [quotes, setQuotes] = useState(() => loadJSON(KEYS.quotes, DEFAULT_QUOTES));
  const [tasks, setTasks] = useState(() => loadJSON(KEYS.tasks, INITIAL_TASKS));
  const [activeTaskId, setActiveTaskId] = useState(() =>
    loadJSON(KEYS.activeTaskId, INITIAL_TASKS[0]?.id || null)
  );
  const [sessions, setSessions] = useState(() => {
    const saved = loadJSON(KEYS.sessions, null);
    if (saved !== null) return saved;
    const seeded = createSampleHistory();
    saveJSON(KEYS.sessions, seeded);
    return seeded;
  });

  const [timerMode, setTimerMode] = useState('pomodoro');
  const [zenMode, setZenMode] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [useThemeGradientOverride, setUseThemeGradientOverride] = useState(false);

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.uz, [lang]);

  useEffect(() => {
    saveJSON(KEYS.themeMode, themeMode);
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
  }, [themeMode]);

  useEffect(() => {
    saveJSON(KEYS.lang, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    saveJSON(KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    saveJSON(KEYS.presets, bgPresets);
  }, [bgPresets]);

  useEffect(() => {
    saveJSON(KEYS.quotes, quotes);
  }, [quotes]);

  useEffect(() => {
    saveJSON(KEYS.tasks, tasks);
  }, [tasks]);

  useEffect(() => {
    saveJSON(KEYS.activeTaskId, activeTaskId);
  }, [activeTaskId]);

  useEffect(() => {
    saveJSON(KEYS.sessions, sessions);
  }, [sessions]);

  const activePreset = useMemo(() => {
    if (!bgPresets.length) return DEFAULT_BG_PRESETS[0];
    const idx = Math.abs(settings.activePresetIndex || 0) % bgPresets.length;
    return bgPresets[idx];
  }, [bgPresets, settings.activePresetIndex]);

  const activeGradientColors = useMemo(() => {
    const currentTheme = themes[themeMode] || DEFAULT_THEMES[themeMode];
    if (useThemeGradientOverride) {
      return [currentTheme.bgGradient1, currentTheme.bgGradient2, currentTheme.bgGradient3];
    }
    if (themeMode === 'light' && activePreset.lightColors) {
      return activePreset.lightColors;
    }
    return activePreset.colors;
  }, [activePreset, themeMode, themes, useThemeGradientOverride]);

  const activeAccents = useMemo(() => {
    const currentTheme = themes[themeMode] || DEFAULT_THEMES[themeMode];
    const modePair = MODE_ACCENTS[themeMode]?.[timerMode];
    if (modePair) return modePair;
    return [currentTheme.accentPrimary, currentTheme.accentSecondary];
  }, [themeMode, timerMode, themes]);

  useEffect(() => {
    const root = document.documentElement;
    const currentTheme = themes[themeMode] || DEFAULT_THEMES[themeMode];
    root.style.setProperty('--bg-primary', currentTheme.bgPrimary);
    root.style.setProperty('--bg-secondary', currentTheme.bgSecondary);
    root.style.setProperty('--bg-gradient-1', activeGradientColors[0]);
    root.style.setProperty('--bg-gradient-2', activeGradientColors[1]);
    root.style.setProperty('--bg-gradient-3', activeGradientColors[2]);
    root.style.setProperty('--card-bg', currentTheme.cardBg);
    root.style.setProperty('--card-border', currentTheme.cardBorder);
    root.style.setProperty('--text-primary', currentTheme.textPrimary);
    root.style.setProperty('--text-secondary', currentTheme.textSecondary);
    root.style.setProperty('--accent-primary', activeAccents[0]);
    root.style.setProperty('--accent-secondary', activeAccents[1]);
  }, [themes, themeMode, activeGradientColors, activeAccents]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
      durations: patch.durations ? { ...prev.durations, ...patch.durations } : prev.durations,
    }));
  }, []);

  const selectPreset = useCallback(
    (index) => {
      setUseThemeGradientOverride(false);
      const count = bgPresets.length || 1;
      const safeIndex = ((index % count) + count) % count;
      setSettings((prev) => ({ ...prev, activePresetIndex: safeIndex }));
    },
    [bgPresets.length]
  );

  const updateThemeField = useCallback((mode, field, value) => {
    if (field.startsWith('bgGradient')) {
      setUseThemeGradientOverride(true);
    }
    setThemes((prev) => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        [field]: value,
      },
    }));
  }, []);

  const saveThemes = useCallback(() => {
    saveJSON(KEYS.themes, themes);
  }, [themes]);

  const resetThemes = useCallback((mode) => {
    setUseThemeGradientOverride(false);
    setThemes((prev) => {
      const next = mode ? { ...prev, [mode]: { ...DEFAULT_THEMES[mode] } } : DEFAULT_THEMES;
      saveJSON(KEYS.themes, next);
      return next;
    });
  }, []);

  const recordSession = useCallback(
    (mode, durationMinutes) => {
      const activeTask = tasks.find((item) => item.id === activeTaskId);
      const entry = {
        id: `s-${Date.now()}`,
        mode,
        duration: durationMinutes,
        taskTitle: activeTask ? activeTask.title : t.modes[mode] || mode,
        completedAt: Date.now(),
        dateKey: todayKey(),
      };
      setSessions((prev) => [entry, ...prev]);

      if (activeTaskId && (mode === 'pomodoro' || mode === 'deepWork' || mode === 'custom')) {
        setTasks((prev) =>
          prev.map((item) =>
            item.id === activeTaskId
              ? { ...item, completedSessions: (item.completedSessions || 0) + 1 }
              : item
          )
        );
      }
    },
    [activeTaskId, tasks, t]
  );

  const clearSessions = useCallback(() => {
    setSessions([]);
  }, []);

  const value = {
    themeMode,
    setThemeMode,
    toggleTheme: () => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark')),
    themes,
    updateThemeField,
    saveThemes,
    resetThemes,
    lang,
    setLang,
    t,
    settings,
    updateSettings,
    bgPresets,
    setBgPresets,
    activePreset,
    activeGradientColors,
    activeAccents,
    selectPreset,
    quotes,
    setQuotes,
    tasks,
    setTasks,
    activeTaskId,
    setActiveTaskId,
    sessions,
    recordSession,
    clearSessions,
    timerMode,
    setTimerMode,
    zenMode,
    setZenMode,
    adminOpen,
    setAdminOpen,
    adminAuthed,
    setAdminAuthed,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
