/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, X } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import {
  DocumentModal,
  type ActiveDocumentModal,
} from './components/DocumentModal';
import { HudOverlay } from './components/HudOverlay';
import { KkpModal } from './components/KkpModal';
import { ReportModal } from './components/ReportModal';
import { TitleScreen } from './components/TitleScreen';
import {
  GUIDED_STEPS,
  INFO_OBJECT_DESCRIPTIONS,
  createInitialJournalInputs,
  gradeAuditSubmission,
  type CameraZoneId,
  type CaseJournalInput,
  type DocumentId,
  type HotspotId,
  type InfoObjectId,
} from './data/auditData';
import { FactoryScene } from './scene/FactoryScene';

type GamePhase = 'title' | 'playing' | 'paused' | 'report';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const markersContainerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<FactoryScene | null>(null);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [activeZone, setActiveZone] = useState<CameraZoneId>('office');
  const [showRoof, setShowRoof] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Audit Simulation Progress State
  const [briefingDone, setBriefingDone] = useState(false);
  const [stockOpnameDone, setStockOpnameDone] = useState(false);
  const [collectedDocs, setCollectedDocs] = useState<DocumentId[]>([]);
  const [journalInputs, setJournalInputs] = useState<CaseJournalInput[]>(
    createInitialJournalInputs,
  );

  // Active Modals & Hover Feedback
  const [docModal, setDocModal] = useState<ActiveDocumentModal | null>(null);
  const [kkpTab, setKkpTab] = useState<'policy' | 'evidence' | 'journals' | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [infoToast, setInfoToast] = useState<{
    title: string;
    zone: string;
    desc: string;
  } | null>(null);

  const [reportData, setReportData] = useState<ReturnType<
    typeof gradeAuditSubmission
  > | null>(null);

  // Compute completed hotspots and current guided step (0..4)
  const completedHotspots = useMemo<HotspotId[]>(() => {
    const done: HotspotId[] = [];
    if (briefingDone) done.push('office-desk');
    if (stockOpnameDone) done.push('raw-wood-rack');
    if (collectedDocs.includes('doc-3')) done.push('stock-clipboard');
    if (collectedDocs.includes('doc-6')) done.push('warehouse-desk');
    if (collectedDocs.includes('doc-5')) done.push('wip-wardrobe');
    if (collectedDocs.includes('doc-4')) done.push('finishing-foreman');
    if (collectedDocs.includes('doc-1') && collectedDocs.includes('doc-2')) {
      done.push('logistics-desk');
    }
    return done;
  }, [briefingDone, stockOpnameDone, collectedDocs]);

  const currentStepIndex = useMemo(() => {
    if (!briefingDone) return 0; // Step 1: Office Briefing
    const step2Done =
      stockOpnameDone &&
      collectedDocs.includes('doc-3') &&
      collectedDocs.includes('doc-6');
    if (!step2Done) return 1; // Step 2: Raw Materials Warehouse
    const step3Done =
      collectedDocs.includes('doc-4') && collectedDocs.includes('doc-5');
    if (!step3Done) return 2; // Step 3: Production Floor (WIP)
    const step4Done =
      collectedDocs.includes('doc-1') && collectedDocs.includes('doc-2');
    if (!step4Done) return 3; // Step 4: Finished Goods & Loading Dock
    return 4; // Step 5: Compose 4 Adjusting Entries & Submit
  }, [briefingDone, stockOpnameDone, collectedDocs]);

  const activeTargetHotspots = useMemo<HotspotId[]>(() => {
    const step = GUIDED_STEPS[currentStepIndex];
    return step ? step.targetHotspots : [];
  }, [currentStepIndex]);

  // Ref for hotspot click handler so FactoryScene never tears down on state changes
  const handleHotspotClick = useCallback((id: HotspotId) => {
    setInfoToast(null);
    soundEngine.playClick();

    switch (id) {
      case 'office-desk':
        setActiveZone('office');
        sceneRef.current?.focusZone('office');
        setDocModal({ type: 'briefing' });
        break;
      case 'raw-wood-rack':
        setActiveZone('raw-materials');
        sceneRef.current?.focusZone('raw-materials');
        soundEngine.playScan();
        sceneRef.current?.triggerStockOpnameScan();
        setDocModal({ type: 'stock-opname', scanning: true });
        window.setTimeout(() => {
          setStockOpnameDone(true);
          setDocModal((curr) =>
            curr && curr.type === 'stock-opname'
              ? { type: 'stock-opname', scanning: false }
              : curr,
          );
          soundEngine.playCollect();
        }, 1250);
        break;
      case 'stock-clipboard':
        setActiveZone('raw-materials');
        sceneRef.current?.focusZone('raw-materials');
        setDocModal({ type: 'document', docIds: ['doc-3'] });
        break;
      case 'warehouse-desk':
        setActiveZone('raw-materials');
        sceneRef.current?.focusZone('raw-materials');
        setDocModal({ type: 'document', docIds: ['doc-6'] });
        break;
      case 'wip-wardrobe':
        setActiveZone('production');
        sceneRef.current?.focusZone('production');
        setDocModal({ type: 'document', docIds: ['doc-5'] });
        break;
      case 'finishing-foreman':
        setActiveZone('production');
        sceneRef.current?.focusZone('production');
        setDocModal({ type: 'document', docIds: ['doc-4'] });
        break;
      case 'logistics-desk':
        setActiveZone('finished-goods');
        sceneRef.current?.focusZone('finished-goods');
        setDocModal({
          type: 'document',
          docIds: ['doc-1', 'doc-2'],
          showLogisticsMap: true,
        });
        break;
    }
  }, []);

  const handleInfoObjectClick = useCallback((id: InfoObjectId) => {
    soundEngine.playClick();
    setInfoToast(INFO_OBJECT_DESCRIPTIONS[id]);
  }, []);

  const hotspotCallbackRef = useRef(handleHotspotClick);
  const infoCallbackRef = useRef(handleInfoObjectClick);
  hotspotCallbackRef.current = handleHotspotClick;
  infoCallbackRef.current = handleInfoObjectClick;

  // Mount Three.js WebGL Scene ONCE inside isolated ref container
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const factory = new FactoryScene(
      mountEl,
      {
        onSelectHotspot: (id) => hotspotCallbackRef.current(id),
        onSelectInfoObject: (id) => infoCallbackRef.current(id),
        onHoverChange: (label) => setHoverLabel(label),
        onContextLost: (lost) => setContextLost(lost),
      },
      markersContainerRef.current,
    );

    sceneRef.current = factory;

    return () => {
      factory.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Keep markers container wired when HUD mounts
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setMarkersContainer(markersContainerRef.current);
    }
  }, [phase]);

  // Sync 3D beacon states whenever progress changes
  useEffect(() => {
    sceneRef.current?.updateHotspotStates(activeTargetHotspots, completedHotspots);
  }, [activeTargetHotspots, completedHotspots]);

  // Sync roof state
  useEffect(() => {
    sceneRef.current?.setShowRoof(showRoof);
  }, [showRoof]);

  // Global keyboard shortcuts (H = toggle dock, Esc = close modal / pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'title') return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === 'Escape') {
        if (docModal) {
          setDocModal(null);
        } else if (kkpTab) {
          setKkpTab(null);
        } else if (phase === 'playing') {
          setPhase('paused');
        } else if (phase === 'paused') {
          setPhase('playing');
        }
        return;
      }

      if (!isTyping && (e.key === 'h' || e.key === 'H')) {
        if (!docModal && !kkpTab && phase === 'playing') {
          setDockCollapsed((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, docModal, kkpTab]);

  // Actions
  const handleStartSimulation = useCallback(() => {
    soundEngine.playClick();
    setPhase('playing');
    setActiveZone('office');
    sceneRef.current?.setMode('playing');
  }, []);

  const handleSelectZone = useCallback((zone: CameraZoneId) => {
    soundEngine.playWhoosh();
    setActiveZone(zone);
    setInfoToast(null);
    sceneRef.current?.focusZone(zone);
  }, []);

  const handleCollectDoc = useCallback((docId: DocumentId) => {
    setCollectedDocs((prev) => {
      if (prev.includes(docId)) return prev;
      soundEngine.playCollect();
      return [...prev, docId];
    });
  }, []);

  const handleCompleteBriefing = useCallback(() => {
    soundEngine.playCollect();
    setBriefingDone(true);
    setDocModal(null);
    // Smoothly guide camera to Step 2 (Raw Materials) if just starting
    if (!stockOpnameDone) {
      setActiveZone('raw-materials');
      sceneRef.current?.focusZone('raw-materials');
    }
  }, [stockOpnameDone]);

  const handleSubmitAudit = useCallback(() => {
    const graded = gradeAuditSubmission(journalInputs);
    setReportData(graded);
    setKkpTab(null);
    setPhase('report');
    soundEngine.playComplete(graded.totalScore >= 75);
  }, [journalInputs]);

  const handleRestart = useCallback(() => {
    soundEngine.playClick();
    setBriefingDone(false);
    setStockOpnameDone(false);
    setCollectedDocs([]);
    setJournalInputs(createInitialJournalInputs());
    setReportData(null);
    setDocModal(null);
    setKkpTab(null);
    setInfoToast(null);
    setShowRoof(false);
    setPhase('playing');
    setActiveZone('office');
    sceneRef.current?.setMode('playing');
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#11161d]">
      {/* Isolated Full-Bleed Three.js WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Graceful WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-6 text-center">
          <div className="max-w-md rounded-xl bg-slate-900 border border-slate-700 p-6">
            <h2 className="font-display text-lg font-bold text-white mb-2">
              Koneksi Grafis 3D Terputus Sementara
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Konteks WebGL sedang dipulihkan oleh peramban. Muat ulang halaman jika tampilan
              3D tidak kembali dalam beberapa detik.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs cursor-pointer"
            >
              Muat Ulang Simulasi
            </button>
          </div>
        </div>
      )}

      {/* Title Screen */}
      {phase === 'title' && <TitleScreen onStart={handleStartSimulation} />}

      {/* Active Gameplay HUD */}
      {phase !== 'title' && (
        <HudOverlay
          markersContainerRef={markersContainerRef}
          currentStepIndex={currentStepIndex}
          activeZone={activeZone}
          showRoof={showRoof}
          dockCollapsed={dockCollapsed}
          muted={muted}
          collectedDocsCount={collectedDocs.length}
          stockOpnameDone={stockOpnameDone}
          completedHotspots={completedHotspots}
          activeTargetHotspots={activeTargetHotspots}
          hoverLabel={docModal || kkpTab || phase !== 'playing' ? null : hoverLabel}
          infoToast={infoToast}
          onDismissToast={() => setInfoToast(null)}
          onSelectZone={handleSelectZone}
          onToggleRoof={() => {
            soundEngine.playClick();
            setShowRoof((prev) => !prev);
          }}
          onToggleDock={() => {
            soundEngine.playClick();
            setDockCollapsed((prev) => !prev);
          }}
          onToggleMute={handleToggleMute}
          onOpenPause={() => {
            soundEngine.playClick();
            setPhase('paused');
          }}
          onOpenKkp={(tab) => {
            soundEngine.playClick();
            setInfoToast(null);
            setKkpTab(tab);
          }}
          onClickMarker={handleHotspotClick}
        />
      )}

      {/* Document / Briefing / Stock Opname Modal */}
      {docModal && (
        <DocumentModal
          modal={docModal}
          collectedDocs={collectedDocs}
          briefingDone={briefingDone}
          onCollectDoc={handleCollectDoc}
          onCompleteBriefing={handleCompleteBriefing}
          onOpenKkpJournals={() => {
            setDocModal(null);
            setKkpTab('journals');
          }}
          onClose={() => setDocModal(null)}
        />
      )}

      {/* KKP Working Paper & Adjusting Journal Entries Modal */}
      {kkpTab && (
        <KkpModal
          initialTab={kkpTab}
          collectedDocs={collectedDocs}
          stockOpnameDone={stockOpnameDone}
          journalInputs={journalInputs}
          onChangeJournalInputs={setJournalInputs}
          onNavigateZone={handleSelectZone}
          onSubmitAudit={handleSubmitAudit}
          onClose={() => setKkpTab(null)}
        />
      )}

      {/* Pause & Guide Modal */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-4">
          <div className="bg-[#121a26] border border-slate-700/90 rounded-xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs text-amber-400 font-medium">Simulasi Dijeda</div>
                <h2 className="font-display text-lg font-bold text-white">
                  Panduan Praktikum Audit 3D
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPhase('playing')}
                aria-label="Lanjutkan"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-slate-300 mb-6">
              {GUIDED_STEPS.map((s) => (
                <li
                  key={s.stepNumber}
                  className="flex items-start gap-2.5 rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-2"
                >
                  <span className="font-mono-num font-bold text-amber-400 shrink-0">
                    0{s.stepNumber}.
                  </span>
                  <div>
                    <div className="font-semibold text-white">{s.title}</div>
                    <div className="text-slate-400 mt-0.5">{s.shortDesc}</div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mulai Ulang</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Lanjutkan Audit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Final Audit Report & Score Modal */}
      {phase === 'report' && reportData && (
        <ReportModal
          totalScore={reportData.totalScore}
          results={reportData.results}
          workingTrialBalance={reportData.workingTrialBalance}
          onEditJournals={() => {
            setPhase('playing');
            setKkpTab('journals');
          }}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
