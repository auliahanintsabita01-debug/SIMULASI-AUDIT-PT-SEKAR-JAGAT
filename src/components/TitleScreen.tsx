import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

interface TitleScreenProps {
  onStart: () => void;
}

export function TitleScreen({ onStart }: TitleScreenProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between p-6 md:p-10 pointer-events-none">
      {/* Subtle bottom-left & top-left contrast scrim so live 3D factory remains center-stage */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(115deg, rgba(15,23,34,0.88) 0%, rgba(15,23,34,0.58) 38%, rgba(15,23,34,0.12) 72%, rgba(15,23,34,0.35) 100%)',
        }}
      />

      {/* Top Metadata Line */}
      <div className="relative z-10 flex items-center justify-between text-xs text-slate-300 tracking-wide">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-amber-400">Praktikum Auditing</span>
          <span aria-hidden="true">·</span>
          <span>Siklus Persediaan &amp; Pergudangan</span>
          <span aria-hidden="true">·</span>
          <span>Per 31 Desember 2026</span>
        </div>
      </div>

      {/* Left-Anchored Architectural Title Lockup (keeps 60%+ live 3D viewport calm & visible) */}
      <div className="relative z-10 max-w-xl my-auto pointer-events-auto">
        {/* Bespoke Inline SVG Architectural Isometric Logo Lockup */}
        <div className="mb-5">
          <svg
            width="56"
            height="56"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Logo PT. Sekar Jagad"
          >
            <polygon
              points="32,6 58,20 32,34 6,20"
              fill="#d97706"
              fillOpacity="0.95"
            />
            <polygon
              points="6,20 32,34 32,58 6,44"
              fill="#1e293b"
              stroke="#fbbf24"
              strokeWidth="1.5"
            />
            <polygon
              points="58,20 32,34 32,58 58,44"
              fill="#334155"
              stroke="#fbbf24"
              strokeWidth="1.5"
            />
            <path
              d="M16 32L24 36.5V46L16 41.5V32Z"
              fill="#fbbf24"
              fillOpacity="0.85"
            />
            <path
              d="M40 36.5L48 32V41.5L40 46V36.5Z"
              fill="#38bdf8"
              fillOpacity="0.85"
            />
          </svg>
        </div>

        <p className="text-xs font-medium text-amber-300 tracking-wider mb-2">
          Simulasi Isometric 3D · Manufaktur Mebel Kayu
        </p>

        <h1
          className="font-display text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.1] mb-4"
          style={{ textWrap: 'balance' }}
        >
          PT. Sekar Jagad
        </h1>

        <p className="text-sm md:text-base text-slate-200 leading-relaxed mb-7 max-w-lg">
          Lakukan inspeksi fisik gudang, telusuri alur Job Order Costing dari ruang
          pemotongan hingga loading dock, temukan 4 salah saji material, dan susun
          jurnal koreksi akhir tahun.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-semibold text-sm transition-colors cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            <span>Mulai Praktikum Audit</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <span className="text-xs text-slate-300 font-mono-num">
            4 Kasus Audit · 6 Dokumen Bukti · Neraca Lajur Otomatis
          </span>
        </div>
      </div>

      {/* Single Flat Control-Hint Line */}
      <div className="relative z-10 flex items-center justify-between text-xs text-slate-300 border-t border-white/15 pt-4">
        <p className="tracking-wide">
          Klik Objek Inspeksi · Seret Putar Kamera · Scroll Zoom · H Sembunyikan Panel ·
          Esc Jeda
        </p>
        <span className="hidden sm:inline text-slate-400">Tekan Enter untuk Mulai</span>
      </div>
    </div>
  );
}
