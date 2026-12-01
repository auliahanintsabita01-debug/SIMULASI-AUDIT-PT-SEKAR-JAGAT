import { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  HelpCircle,
  Send,
  X,
} from 'lucide-react';
import {
  AUDIT_CASES,
  CHART_OF_ACCOUNTS,
  COMPANY_PROFILE,
  STOCK_OPNAME_RESULT,
  VIRTUAL_DOCUMENTS,
  formatRupiah,
  parseAmountInput,
  type CameraZoneId,
  type CaseJournalInput,
  type DocumentId,
} from '../data/auditData';

interface KkpModalProps {
  initialTab: 'policy' | 'evidence' | 'journals';
  collectedDocs: DocumentId[];
  stockOpnameDone: boolean;
  journalInputs: CaseJournalInput[];
  onChangeJournalInputs: (next: CaseJournalInput[]) => void;
  onNavigateZone: (zone: CameraZoneId) => void;
  onSubmitAudit: () => void;
  onClose: () => void;
}

const DOC_ZONE_MAP: Record<DocumentId, CameraZoneId> = {
  'doc-1': 'finished-goods',
  'doc-2': 'finished-goods',
  'doc-3': 'raw-materials',
  'doc-4': 'production',
  'doc-5': 'production',
  'doc-6': 'raw-materials',
};

const ALL_DOC_IDS: DocumentId[] = [
  'doc-1',
  'doc-2',
  'doc-3',
  'doc-4',
  'doc-5',
  'doc-6',
];

export function KkpModal({
  initialTab,
  collectedDocs,
  stockOpnameDone,
  journalInputs,
  onChangeJournalInputs,
  onNavigateZone,
  onSubmitAudit,
  onClose,
}: KkpModalProps) {
  const [tab, setTab] = useState<'policy' | 'evidence' | 'journals'>(initialTab);
  const [selectedEvidenceDoc, setSelectedEvidenceDoc] = useState<DocumentId | null>(
    collectedDocs[0] ?? null,
  );
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});

  const updateLine = (
    caseId: string,
    side: 'debits' | 'credits',
    lineIdx: number,
    field: 'accountCode' | 'amount',
    value: string,
  ) => {
    const next = journalInputs.map((entry) => {
      if (entry.caseId !== caseId) return entry;
      const updatedLines = entry[side].map((line, idx) => {
        if (idx !== lineIdx) return line;
        if (field === 'amount') {
          return { ...line, amount: value.replace(/[^0-9]/g, '') };
        }
        return { ...line, accountCode: value };
      });
      return { ...entry, [side]: updatedLines };
    });
    onChangeJournalInputs(next);
  };

  const toggleHint = (caseId: string) => {
    setOpenHints((prev) => ({ ...prev, [caseId]: !prev[caseId] }));
  };

  const totalUnadjDebit = CHART_OF_ACCOUNTS.reduce((s, a) => s + a.unadjustedDebit, 0);
  const totalUnadjCredit = CHART_OF_ACCOUNTS.reduce((s, a) => s + a.unadjustedCredit, 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/78 p-3 md:p-6">
      <div className="bg-[#121a26] border border-slate-700/90 rounded-xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 shrink-0">
          <div>
            <div className="text-xs text-amber-400 font-medium">
              Kertas Kerja Pemeriksaan (KKP) · {COMPANY_PROFILE.name}
            </div>
            <h2 className="font-display text-lg font-bold text-white mt-0.5">
              Audit Laporan Keuangan Per {COMPANY_PROFILE.auditDate}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup KKP"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 py-2.5 bg-slate-900/75 border-b border-slate-800 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('policy')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'policy'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Kebijakan &amp; Neraca Saldo</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('evidence')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'evidence'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span className="font-mono-num">
              Tas Bukti Audit ({collectedDocs.length}/6)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('journals')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tab === 'journals'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>Jurnal Penyesuaian (4 Kasus)</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto audit-scroll p-6">
          {/* TAB 1: POLICY & UNADJUSTED TRIAL BALANCE */}
          {tab === 'policy' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-white mb-3">
                  01. Kebijakan Akuntansi Utama
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {COMPANY_PROFILE.policies.map((p) => (
                    <div
                      key={p.title}
                      className="rounded-lg bg-slate-900/90 border border-slate-800 p-4"
                    >
                      <div className="text-xs font-semibold text-amber-300 mb-1">
                        {p.title}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{p.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white mb-3">
                  02. Neraca Saldo Sebelum Audit ({COMPANY_PROFILE.auditDate})
                </h3>
                <div className="rounded-lg border border-slate-800 overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-900 text-slate-300 border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3.5 font-medium">Kode</th>
                        <th className="py-2.5 px-3.5 font-medium">Nama Akun</th>
                        <th className="py-2.5 px-3.5 font-medium">Kategori</th>
                        <th className="py-2.5 px-3.5 font-medium text-right">
                          Debit (Rp)
                        </th>
                        <th className="py-2.5 px-3.5 font-medium text-right">
                          Kredit (Rp)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-slate-200">
                      {CHART_OF_ACCOUNTS.map((acc) => (
                        <tr key={acc.code} className="hover:bg-slate-800/40">
                          <td className="py-2 px-3.5 font-mono-num text-slate-400">
                            {acc.code}
                          </td>
                          <td className="py-2 px-3.5 font-medium">{acc.name}</td>
                          <td className="py-2 px-3.5 text-slate-400">{acc.category}</td>
                          <td className="py-2 px-3.5 font-mono-num text-right">
                            {acc.unadjustedDebit > 0
                              ? formatRupiah(acc.unadjustedDebit)
                              : '—'}
                          </td>
                          <td className="py-2 px-3.5 font-mono-num text-right">
                            {acc.unadjustedCredit > 0
                              ? formatRupiah(acc.unadjustedCredit)
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-900 font-semibold text-white border-t border-slate-700">
                      <tr>
                        <td colSpan={3} className="py-2.5 px-3.5">
                          Total Neraca Saldo Sebelum Audit
                        </td>
                        <td className="py-2.5 px-3.5 font-mono-num text-right text-amber-300">
                          {formatRupiah(totalUnadjDebit)}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono-num text-right text-amber-300">
                          {formatRupiah(totalUnadjCredit)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EVIDENCE BAG */}
          {tab === 'evidence' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Document List */}
              <div className="lg:col-span-5 space-y-2.5">
                {/* Stock Opname Finding Entry */}
                <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-white">
                      Berita Acara Stock Opname (Rak Kayu)
                    </div>
                    <span
                      className={`text-[11px] font-medium ${
                        stockOpnameDone ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {stockOpnameDone ? 'Tercatat' : 'Belum Dicek'}
                    </span>
                  </div>
                  {stockOpnameDone ? (
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      112 batang layak pakai · 8 batang rusak rayap (@ Rp1.200.000 ={' '}
                      <span className="font-mono-num text-rose-300">Rp9.600.000</span>).
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateZone('raw-materials');
                        onClose();
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Arahkan ke Gudang Bahan Mentah</span>
                    </button>
                  )}
                </div>

                {ALL_DOC_IDS.map((id) => {
                  const d = VIRTUAL_DOCUMENTS[id];
                  const hasDoc = collectedDocs.includes(id);
                  const active = selectedEvidenceDoc === id;
                  return (
                    <div
                      key={id}
                      className={`rounded-lg border p-3.5 transition-colors ${
                        active
                          ? 'bg-slate-800/90 border-amber-400/80'
                          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          disabled={!hasDoc}
                          onClick={() => setSelectedEvidenceDoc(id)}
                          className={`text-left flex-1 ${
                            hasDoc ? 'cursor-pointer' : 'cursor-default opacity-70'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono-num font-semibold text-amber-300">
                              {d.docNumber}
                            </span>
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                            <span
                              className={
                                hasDoc ? 'text-emerald-400' : 'text-slate-500'
                              }
                            >
                              {hasDoc ? 'Terkumpul' : 'Belum Diambil'}
                            </span>
                          </div>
                          <div className="text-sm font-medium text-white mt-0.5">
                            {d.title}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {d.sourceZone}
                          </div>
                        </button>

                        {!hasDoc && (
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateZone(DOC_ZONE_MAP[id]);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-medium cursor-pointer shrink-0"
                          >
                            Cari di 3D
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Selected Document Preview */}
              <div className="lg:col-span-7">
                {selectedEvidenceDoc && collectedDocs.includes(selectedEvidenceDoc) ? (
                  (() => {
                    const doc = VIRTUAL_DOCUMENTS[selectedEvidenceDoc];
                    return (
                      <div className="rounded-lg bg-[#f8f6f1] text-slate-900 border border-slate-300 p-5">
                        <div className="flex items-start justify-between border-b border-slate-300 pb-3 mb-4">
                          <div>
                            <div className="text-[11px] font-semibold tracking-wider text-slate-500">
                              {doc.subtitle}
                            </div>
                            <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">
                              {doc.title}
                            </h3>
                          </div>
                          <div className="text-right font-mono-num text-xs font-bold text-slate-900">
                            {doc.docNumber}
                          </div>
                        </div>

                        <dl className="divide-y divide-slate-200 text-xs">
                          {doc.rows.map((r) => (
                            <div
                              key={r.label}
                              className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                            >
                              <dt className="text-slate-600">{r.label}</dt>
                              <dd
                                className={`font-semibold font-mono-num sm:text-right ${
                                  r.highlight === 'rose'
                                    ? 'text-rose-700'
                                    : r.highlight === 'amber'
                                      ? 'text-amber-800'
                                      : 'text-slate-900'
                                }`}
                              >
                                {r.value}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        <div className="mt-4 pt-3 border-t border-dashed border-slate-400 text-xs text-slate-700 leading-relaxed">
                          <span className="font-semibold text-slate-900">Catatan: </span>
                          {doc.ledgerNote}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="h-full min-h-[260px] rounded-lg border border-dashed border-slate-700 flex flex-col items-center justify-center text-center p-6">
                    <Briefcase className="w-8 h-8 text-slate-500 mb-2" />
                    <p className="text-sm font-medium text-slate-300">
                      Pilih dokumen yang sudah terkumpul untuk melihat rincian bukti audit.
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Klik objek-objek bertanda kuning di simulasi 3D pabrik PT. Sekar Jagad
                      untuk mengumpulkan seluruh 6 dokumen transaksi.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ADJUSTING JOURNAL ENTRIES (4 AUDIT CASES) */}
          {tab === 'journals' && (
            <div className="space-y-5">
              <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    Penyusunan Ayat Jurnal Penyesuaian (AJP)
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Pilih akun Debit dan Kredit dari daftar akun PT. Sekar Jagad serta
                    masukkan nominal Rupiah (angka saja, contoh: 45000000).
                  </p>
                </div>
                <div className="text-xs font-mono-num text-slate-300 shrink-0">
                  Bukti Terkumpul: {collectedDocs.length}/6 · Opname:{' '}
                  {stockOpnameDone ? 'Sudah' : 'Belum'}
                </div>
              </div>

              {AUDIT_CASES.map((auditCase) => {
                const entry = journalInputs.find((i) => i.caseId === auditCase.id)!;
                const sumDebit = entry.debits.reduce(
                  (acc, l) => acc + parseAmountInput(l.amount),
                  0,
                );
                const sumCredit = entry.credits.reduce(
                  (acc, l) => acc + parseAmountInput(l.amount),
                  0,
                );
                const isBalanced = sumDebit > 0 && sumDebit === sumCredit;
                const hasEvidence =
                  auditCase.requiredDocs.every((d) => collectedDocs.includes(d)) &&
                  (!auditCase.requiresStockOpname || stockOpnameDone);

                return (
                  <div
                    key={auditCase.id}
                    className="rounded-xl bg-slate-900/85 border border-slate-800 p-5 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-semibold text-amber-400">
                            Kasus {auditCase.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Asersi: {auditCase.assertions}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              hasEvidence ? 'text-emerald-400' : 'text-amber-300'
                            }
                          >
                            {hasEvidence ? 'Bukti Lengkap' : 'Bukti Belum Lengkap'}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-white mt-1">
                          {auditCase.title}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {auditCase.summaryPrompt}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleHint(auditCase.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 cursor-pointer shrink-0 self-start"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                        <span>{openHints[auditCase.id] ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                      </button>
                    </div>

                    {openHints[auditCase.id] && (
                      <div className="rounded-lg bg-amber-950/35 border border-amber-500/35 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
                        {auditCase.hint}
                      </div>
                    )}

                    {/* Debit & Credit Input Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* DEBIT COLUMN */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-semibold text-sky-300">
                          Sisi Debit (D)
                        </div>
                        {entry.debits.map((line, idx) => {
                          const parsed = parseAmountInput(line.amount);
                          return (
                            <div
                              key={`d-${idx}`}
                              className="grid grid-cols-12 gap-2 items-start"
                            >
                              <select
                                value={line.accountCode}
                                onChange={(e) =>
                                  updateLine(
                                    auditCase.id,
                                    'debits',
                                    idx,
                                    'accountCode',
                                    e.target.value,
                                  )
                                }
                                aria-label={`Akun Debit ${idx + 1} Kasus ${auditCase.number}`}
                                className="col-span-7 bg-[#0c121b] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                              >
                                <option value="">-- Pilih Akun Debit --</option>
                                {CHART_OF_ACCOUNTS.map((a) => (
                                  <option key={a.code} value={a.code}>
                                    {a.code} - {a.name}
                                  </option>
                                ))}
                              </select>
                              <div className="col-span-5">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="Nominal (Rp)"
                                  value={line.amount}
                                  onChange={(e) =>
                                    updateLine(
                                      auditCase.id,
                                      'debits',
                                      idx,
                                      'amount',
                                      e.target.value,
                                    )
                                  }
                                  aria-label={`Nominal Debit ${idx + 1} Kasus ${auditCase.number}`}
                                  className="w-full bg-[#0c121b] border border-slate-700 rounded-md px-2.5 py-2 text-xs font-mono-num text-right text-slate-100 focus:outline-none focus:border-amber-400"
                                />
                                {parsed > 0 && (
                                  <div className="text-[10px] font-mono-num text-slate-400 text-right mt-0.5">
                                    {formatRupiah(parsed)}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* CREDIT COLUMN */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-semibold text-emerald-300">
                          Sisi Kredit (K)
                        </div>
                        {entry.credits.map((line, idx) => {
                          const parsed = parseAmountInput(line.amount);
                          return (
                            <div
                              key={`c-${idx}`}
                              className="grid grid-cols-12 gap-2 items-start"
                            >
                              <select
                                value={line.accountCode}
                                onChange={(e) =>
                                  updateLine(
                                    auditCase.id,
                                    'credits',
                                    idx,
                                    'accountCode',
                                    e.target.value,
                                  )
                                }
                                aria-label={`Akun Kredit ${idx + 1} Kasus ${auditCase.number}`}
                                className="col-span-7 bg-[#0c121b] border border-slate-700 rounded-md px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                              >
                                <option value="">-- Pilih Akun Kredit --</option>
                                {CHART_OF_ACCOUNTS.map((a) => (
                                  <option key={a.code} value={a.code}>
                                    {a.code} - {a.name}
                                  </option>
                                ))}
                              </select>
                              <div className="col-span-5">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  placeholder="Nominal (Rp)"
                                  value={line.amount}
                                  onChange={(e) =>
                                    updateLine(
                                      auditCase.id,
                                      'credits',
                                      idx,
                                      'amount',
                                      e.target.value,
                                    )
                                  }
                                  aria-label={`Nominal Kredit ${idx + 1} Kasus ${auditCase.number}`}
                                  className="w-full bg-[#0c121b] border border-slate-700 rounded-md px-2.5 py-2 text-xs font-mono-num text-right text-slate-100 focus:outline-none focus:border-amber-400"
                                />
                                {parsed > 0 && (
                                  <div className="text-[10px] font-mono-num text-slate-400 text-right mt-0.5">
                                    {formatRupiah(parsed)}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Per-case Balance Footer */}
                    <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 font-mono-num text-slate-400">
                        <span>Total D: {formatRupiah(sumDebit)}</span>
                        <span>·</span>
                        <span>Total K: {formatRupiah(sumCredit)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-medium">
                        {isBalanced ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Seimbang
                          </span>
                        ) : sumDebit === 0 && sumCredit === 0 ? (
                          <span className="text-slate-500">Belum diisi</span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Selisih {formatRupiah(Math.abs(sumDebit - sumCredit))}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-400">
            Pastikan seluruh 4 ayat jurnal koreksi sudah diisi sesuai bukti audit sebelum
            mengirim laporan akhir.
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer whitespace-nowrap"
            >
              Kembali ke Pabrik 3D
            </button>
            <button
              type="button"
              onClick={onSubmitAudit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Selesaikan &amp; Kirim Laporan Audit</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
