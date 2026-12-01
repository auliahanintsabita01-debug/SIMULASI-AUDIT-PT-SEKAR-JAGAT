import type { RefObject } from 'react';
import {
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  FileSpreadsheet,
  MapPin,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GUIDED_STEPS,
  type CameraZoneId,
  type HotspotId,
} from '../data/auditData';
import { HOTSPOT_METAS } from '../scene/FactoryScene';

interface HudOverlayProps {
  markersContainerRef: RefObject<HTMLDivElement | null>;
  currentStepIndex: number; // 0..4
  activeZone: CameraZoneId;
  showRoof: boolean;
  dockCollapsed: boolean;
  muted: boolean;
  collectedDocsCount: number;
  stockOpnameDone: boolean;
  completedHotspots: HotspotId[];
  activeTargetHotspots: HotspotId[];
  hoverLabel: string | null;
  infoToast: { title: string; zone: string; desc: string } | null;
  onDismissToast: () => void;
  onSelectZone: (zone: CameraZoneId) => void;
  onToggleRoof: () => void;
  onToggleDock: () => void;
  onToggleMute: () => void;
  onOpenPause: () => void;
  onOpenKkp: (tab: 'policy' | 'evidence' | 'journals') => void;
  onClickMarker: (id: HotspotId) => void;
}

const ZONE_BUTTONS: { id: CameraZoneId; label: string }[] = [
  { id: 'overview', label: 'Ikhtisar' },
  { id: 'office', label: '1. Kantor' },
  { id: 'raw-materials', label: '2. Bahan Mentah' },
  { id: 'production', label: '3. Produksi (WIP)' },
  { id: 'finished-goods', label: '4. Barang Jadi' },
];

export function HudOverlay({
  markersContainerRef,
  currentStepIndex,
  activeZone,
  showRoof,
  dockCollapsed,
  muted,
  collectedDocsCount,
  stockOpnameDone,
  completedHotspots,
  activeTargetHotspots,
  hoverLabel,
  infoToast,
  onDismissToast,
  onSelectZone,
  onToggleRoof,
  onToggleDock,
  onToggleMute,
  onOpenPause,
  onOpenKkp,
  onClickMarker,
}: HudOverlayProps) {
  const step = GUIDED_STEPS[Math.min(currentStepIndex, GUIDED_STEPS.length - 1)];
  const completedSet = new Set(completedHotspots);
  const activeSet = new Set(activeTargetHotspots);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* Projected 3D Hotspot Labels (Positioned directly via RAF without React re-renders) */}
      <div
        ref={markersContainerRef}
        className="absolute inset-0 overflow-hidden transition-opacity duration-200 pointer-events-none"
      >
        {HOTSPOT_METAS.map((meta) => {
          const isDone = completedSet.has(meta.id);
          const isActive = activeSet.has(meta.id) && !isDone;
          return (
            <button
              key={meta.id}
              type="button"
              data-hotspot-id={meta.id}
              onClick={() => onClickMarker(meta.id)}
              className={`absolute top-0 left-0 pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border shadow-md transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                  : isDone
                    ? 'bg-[#0f1722]/90 text-emerald-300 border-emerald-500/50 hover:bg-[#162231]'
                    : 'bg-[#0f1722]/85 text-slate-200 border-slate-600/70 hover:bg-[#1a2636]'
              }`}
              style={{ willChange: 'transform' }}
            >
              {isDone ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {/* Top-Left Compact Mission Cluster (Solid/rgba dark surface, zero backdrop-filter) */}
      <div className="absolute top-4 left-4 pointer-events-auto max-w-md bg-[#0f1722]/92 border border-slate-700/80 rounded-lg px-4 py-3 shadow-lg">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
          <span className="font-semibold text-amber-400">PT. Sekar Jagad</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            Langkah {step.stepNumber}/5
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num text-slate-300">
            {collectedDocsCount}/6 Dokumen
          </span>
          {stockOpnameDone && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">Opname Selesai</span>
            </>
          )}
        </div>
        <div className="text-sm font-semibold text-white leading-snug">
          {step.title}
        </div>
        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
          {step.shortDesc}
        </p>
      </div>

      {/* Top-Right Compact Utility Controls */}
      <div className="absolute top-4 right-4 pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          title={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          className="h-10 w-10 flex items-center justify-center rounded-lg bg-[#0f1722]/92 hover:bg-[#1a2636] border border-slate-700/80 text-slate-200 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenPause}
          aria-label="Menu jeda dan bantuan"
          title="Jeda & Panduan (Esc)"
          className="h-10 px-3 flex items-center gap-1.5 rounded-lg bg-[#0f1722]/92 hover:bg-[#1a2636] border border-slate-700/80 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Pause className="w-3.5 h-3.5" />
          <span>Menu</span>
        </button>
      </div>

      {/* Subtle Hover Tooltip at Bottom-Above-Dock */}
      {hoverLabel && !infoToast && (
        <div
          className="fixed left-1/2 -translate-x-1/2 pointer-events-none bg-[#0f1722]/94 border border-slate-700/80 text-slate-100 text-xs font-medium px-3.5 py-1.5 rounded-md shadow-md whitespace-nowrap transition-transform duration-150"
          style={{ bottom: dockCollapsed ? '52px' : '94px' }}
        >
          {hoverLabel}
        </div>
      )}

      {/* Discreet Operational Info Toast when clicking machines/trucks */}
      {infoToast && (
        <div
          className="fixed left-1/2 -translate-x-1/2 pointer-events-auto max-w-lg w-[92vw] bg-[#0f1722]/96 border border-slate-600/80 rounded-lg px-4 py-3 shadow-xl"
          style={{ bottom: dockCollapsed ? '52px' : '96px' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-amber-400 font-medium mb-0.5">
                {infoToast.zone}
              </div>
              <div className="text-sm font-semibold text-white">{infoToast.title}</div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {infoToast.desc}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissToast}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded border border-slate-700 cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Left/Right Side Clutter) */}
      <div
        className="fixed bottom-4 left-1/2 z-20 flex flex-col items-center pointer-events-none transition-transform duration-200"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 26px))'
            : 'translate(-50%, 0)',
          maxWidth: 'min(980px, 95vw)',
        }}
      >
        {/* Collapse / Expand Handle */}
        <button
          type="button"
          onClick={onToggleDock}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md bg-[#0f1722]/95 border border-b-0 border-slate-700/80 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Tampilkan Panel (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Sembunyikan Panel (H)</span>
            </>
          )}
        </button>

        {/* Main Horizontal Dock Bar */}
        <div className="pointer-events-auto w-full bg-[#0f1722]/95 border border-slate-700/80 rounded-lg px-3 py-2 shadow-2xl flex flex-wrap items-center justify-center gap-2">
          {/* Camera Zone Switcher */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-md border border-slate-800">
            {ZONE_BUTTONS.map((z) => {
              const active = activeZone === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onSelectZone(z.id)}
                  className={`px-2.5 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {z.label}
                </button>
              );
            })}
          </div>

          <div className="hidden md:block w-px h-6 bg-slate-700/80" />

          {/* Cutaway vs Exterior Sawtooth Roof Toggle */}
          <button
            type="button"
            onClick={onToggleRoof}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showRoof
                ? 'bg-sky-500/20 text-sky-200 border-sky-400/60'
                : 'bg-slate-800/90 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>{showRoof ? 'Mode Potongan' : 'Tutup Atap'}</span>
          </button>

          {/* KKP Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenKkp('policy')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Neraca Saldo</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenKkp('evidence')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span className="font-mono-num">Tas Bukti ({collectedDocsCount}/6)</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenKkp('journals')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>KKP &amp; Jurnal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
