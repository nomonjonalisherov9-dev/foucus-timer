export const DEFAULT_THEMES = {
  dark: {
    bgPrimary: '#0B1020',
    bgSecondary: '#111830',
    bgGradient1: '#4F46E5',
    bgGradient2: '#06B6D4',
    bgGradient3: '#A855F7',
    cardBg: 'rgba(17, 24, 48, 0.62)',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    textPrimary: '#F8FAFC',
    textSecondary: '#B4C0D9',
    accentPrimary: '#6366F1',
    accentSecondary: '#06B6D4',
  },
  light: {
    bgPrimary: '#F4F7FF',
    bgSecondary: '#E8EEFF',
    bgGradient1: '#818CF8',
    bgGradient2: '#38BDF8',
    bgGradient3: '#F472B6',
    cardBg: 'rgba(255, 255, 255, 0.78)',
    cardBorder: 'rgba(99, 102, 241, 0.18)',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accentPrimary: '#4F46E5',
    accentSecondary: '#0284C7',
  },
};

export const MODE_ACCENTS = {
  dark: {
    pomodoro: null,
    deepWork: ['#8B5CF6', '#06B6D4'],
    shortBreak: ['#10B981', '#34D399'],
    longBreak: ['#F59E0B', '#FB7185'],
    custom: null,
  },
  light: {
    pomodoro: null,
    deepWork: ['#7C3AED', '#0284C7'],
    shortBreak: ['#059669', '#14B8A6'],
    longBreak: ['#EA580C', '#E11D48'],
    custom: null,
  },
};

export const DEFAULT_BG_PRESETS = [
  {
    id: 'aurora-indigo',
    name: { uz: 'Aurora Indigo', en: 'Aurora Indigo', ru: 'Аврора Индиго' },
    colors: ['#4F46E5', '#06B6D4', '#A855F7'],
    lightColors: ['#818CF8', '#38BDF8', '#C084FC'],
  },
  {
    id: 'sunset-glow',
    name: { uz: 'Sunset Glow', en: 'Sunset Glow', ru: 'Закатное Сияние' },
    colors: ['#F43F5E', '#FB923C', '#FACC15'],
    lightColors: ['#FB7185', '#FDBA74', '#FDE047'],
  },
  {
    id: 'emerald-pulse',
    name: { uz: 'Emerald Pulse', en: 'Emerald Pulse', ru: 'Изумрудный Пульс' },
    colors: ['#10B981', '#06B6D4', '#34D399'],
    lightColors: ['#34D399', '#38BDF8', '#6EE7B7'],
  },
  {
    id: 'cyber-violet',
    name: { uz: 'Cyber Violet', en: 'Cyber Violet', ru: 'Кибер Фиолет' },
    colors: ['#7C3AED', '#EC4899', '#6366F1'],
    lightColors: ['#A78BFA', '#F472B6', '#818CF8'],
  },
  {
    id: 'ocean-breeze',
    name: { uz: 'Ocean Breeze', en: 'Ocean Breeze', ru: 'Океанский Бриз' },
    colors: ['#0284C7', '#14B8A6', '#38BDF8'],
    lightColors: ['#38BDF8', '#2DD4BF', '#7DD3FC'],
  },
  {
    id: 'solar-amber',
    name: { uz: 'Solar Amber', en: 'Solar Amber', ru: 'Солнечный Янтарь' },
    colors: ['#F59E0B', '#EA580C', '#FB7185'],
    lightColors: ['#FBBF24', '#FB923C', '#FDA4AF'],
  },
];

export const DEFAULT_QUOTES = [
  {
    id: 'q1',
    tag: { uz: 'Pomodoro Texnikasi', en: 'Pomodoro Technique', ru: 'Техника Помодоро' },
    text: {
      uz: '25 daqiqa to‘liq diqqat va 5 daqiqa dam olish — miyani charchatmasdan eng yuqori natijaga erishish siri.',
      en: '25 minutes of pure focus followed by a 5-minute reset keeps your mind sharp without burnout.',
      ru: '25 минут полной концентрации и 5 минут отдыха — секрет высокой продуктивности без выгорания.',
    },
    author: { uz: 'Francesco Cirillo', en: 'Francesco Cirillo', ru: 'Франческо Чирилло' },
  },
  {
    id: 'q2',
    tag: { uz: 'Deep Work', en: 'Deep Work', ru: 'Глубокая работа' },
    text: {
      uz: 'Chalg‘ishlarsiz bir soatlik chuqur mehnat, uzilib-uzilib qilingan to‘rt soatlik ishdan unumliroqdir.',
      en: 'One hour of distraction-free deep work outperforms four hours of fragmented attention.',
      ru: 'Один час глубокой работы без отвлечений эффективнее четырех часов прерывистых усилий.',
    },
    author: { uz: 'Cal Newport', en: 'Cal Newport', ru: 'Кэл Ньюпорт' },
  },
  {
    id: 'q3',
    tag: { uz: '52 / 17 Qoidasi', en: '52 / 17 Rule', ru: 'Правило 52 / 17' },
    text: {
      uz: 'Eng samarali mutaxassislar 52 daqiqa uzluksiz ishlaydi va 17 daqiqa ekrandan butunlay uzoqlashib tiklanadi.',
      en: 'Top performers sprint for 52 focused minutes and recharge for 17 minutes away from screens.',
      ru: 'Самые продуктивные специалисты работают 52 минуты и 17 минут полностью отдыхают от экрана.',
    },
    author: { uz: 'DeskTime Tadqiqoti', en: 'DeskTime Study', ru: 'Исследование DeskTime' },
  },
  {
    id: 'q4',
    tag: { uz: 'Motivatsiya', en: 'Motivation', ru: 'Мотивация' },
    text: {
      uz: 'Katta natijalar bir kunda emas, har kuni takrorlangan kichik va intizomli fokus sessiyalaridan tug‘iladi.',
      en: 'Extraordinary outcomes are built from small, disciplined focus sessions repeated every single day.',
      ru: 'Большие результаты рождаются из небольших, но регулярных и дисциплинированных сессий фокуса.',
    },
    author: { uz: 'FocusFlow Studio', en: 'FocusFlow Studio', ru: 'FocusFlow Studio' },
  },
  {
    id: 'q5',
    tag: { uz: 'Diqqat Qoidasi', en: 'Single-Tasking', ru: 'Однозадачность' },
    text: {
      uz: 'Bir vaqtda bitta muhim vazifani tanlang va taymer tugaguncha faqat unga e’tibor qarating.',
      en: 'Pick one meaningful task at a time and give it your undivided presence until the bell rings.',
      ru: 'Выберите одну важную задачу и посвятите ей всё внимание до самого сигнала таймера.',
    },
    author: { uz: 'Minimalist Fokus', en: 'Minimalist Focus', ru: 'Минималистичный фокус' },
  },
];

export const DEFAULT_SETTINGS = {
  durations: {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    deepWork: 50,
    custom: 35,
  },
  autoStartNext: false,
  soundNotification: true,
  browserNotification: true,
  dailyGoalMinutes: 240,
  customCursorEnabled: true,
  bgAutoPlay: true,
  bgIntervalSeconds: 20,
  bgIntensity: 0.75,
  particlesIntensity: 0.7,
  activePresetIndex: 0,
};

export const INITIAL_TASKS = [
  {
    id: 't1',
    title: 'UI dizayn va asosiy komponentlarni yakunlash',
    completed: false,
    estimatedSessions: 4,
    completedSessions: 1,
    createdAt: Date.now() - 3600000,
  },
  {
    id: 't2',
    title: 'Algoritm masalalaridan 3 tasini yechish',
    completed: false,
    estimatedSessions: 2,
    completedSessions: 0,
    createdAt: Date.now() - 1800000,
  },
];

export function createSampleHistory() {
  const now = new Date();
  const list = [];
  const sampleMins = [45, 75, 50, 90, 60, 100, 25];
  for (let i = 6; i >= 1; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateKey = d.toISOString().slice(0, 10);
    const mins = sampleMins[6 - i];
    list.push({
      id: `seed-${i}`,
      mode: mins >= 50 ? 'deepWork' : 'pomodoro',
      duration: mins,
      taskTitle: i % 2 === 0 ? 'Deep Work Session' : 'Pomodoro Sprint',
      completedAt: d.getTime(),
      dateKey,
    });
  }
  return list;
}
