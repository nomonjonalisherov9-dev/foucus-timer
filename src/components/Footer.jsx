import { Keyboard, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { setAdminOpen, t } = useApp();

  return (
    <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-8 relative z-20">
      <div className="glass-card rounded-3xl px-5 py-6 flex flex-col items-center gap-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-1.5">
            <span style={{ color: 'var(--text-secondary)' }}>{t.footer.authorLabel}:</span>
            <span className="font-bold">{t.footer.authorName}</span>
          </div>

          <a
            href="https://t.me/Nomonjon_Alisherov"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-semibold text-xs sm:text-sm transition hover:scale-105"
            style={{
              borderColor: 'var(--card-border)',
              background: 'rgba(255,255,255,0.06)',
            }}
          >
            <svg className="w-4 h-4 fill-current text-sky-400" viewBox="0 0 24 24">
              <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
            </svg>
            <span>{t.footer.telegram}</span>
          </a>
        </div>

        <div
          className="inline-flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-full border"
          style={{
            borderColor: 'var(--card-border)',
            background: 'rgba(255,255,255,0.04)',
            color: 'var(--text-secondary)',
          }}
        >
          <Keyboard className="w-3.5 h-3.5 shrink-0" />
          <span>{t.footer.shortcuts}</span>
        </div>

        <div className="pt-2 border-t w-full flex justify-center" style={{ borderColor: 'var(--card-border)' }}>
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition hover:scale-105"
            style={{
              borderColor: 'var(--card-border)',
              background: 'rgba(255,255,255,0.06)',
              color: 'var(--text-secondary)',
            }}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{t.footer.adminBtn}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
