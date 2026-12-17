import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function MotivationSlider() {
  const { quotes, lang, t } = useApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = quotes.length ? index % quotes.length : 0;

  useEffect(() => {
    if (paused || quotes.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % quotes.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [paused, quotes.length]);

  if (!quotes.length) return null;
  const current = quotes[safeIndex];
  const tag = typeof current.tag === 'string' ? current.tag : current.tag?.[lang] || current.tag?.en;
  const text =
    typeof current.text === 'string' ? current.text : current.text?.[lang] || current.text?.en;
  const author =
    typeof current.author === 'string'
      ? current.author
      : current.author?.[lang] || current.author?.en;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="glass-card rounded-2xl p-4 sm:p-5 relative overflow-hidden"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white accent-gradient-bg">
            {tag}
          </span>
          <span className="text-[11px] hidden sm:inline" style={{ color: 'var(--text-secondary)' }}>
            {t.motivation.hoverPause}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + quotes.length) % quotes.length)}
            className="w-7 h-7 rounded-lg border flex items-center justify-center hover:bg-white/10 transition"
            style={{ borderColor: 'var(--card-border)' }}
            aria-label="Previous quote"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % quotes.length)}
            className="w-7 h-7 rounded-lg border flex items-center justify-center hover:bg-white/10 transition"
            style={{ borderColor: 'var(--card-border)' }}
            aria-label="Next quote"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <Quote className="w-5 h-5 shrink-0 mt-0.5 opacity-60" style={{ color: 'var(--accent-secondary)' }} />
        <div className="min-w-0 flex-1">
          <p className="text-sm sm:text-[15px] font-medium leading-relaxed">{text}</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              — {author}
            </span>
            <div className="flex items-center gap-1.5">
              {quotes.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === safeIndex ? 'w-5 accent-gradient-bg' : 'w-1.5 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
