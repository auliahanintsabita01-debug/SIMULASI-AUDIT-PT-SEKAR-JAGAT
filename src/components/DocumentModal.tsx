import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Truck,
  X,
} from 'lucide-react';
import {
  CHART_OF_ACCOUNTS,
  COMPANY_PROFILE,
  STOCK_OPNAME_RESULT,
  VIRTUAL_DOCUMENTS,
  formatRupiah,
  type DocumentId,
} from '../data/auditData';

export type ActiveDocumentModal =
  | { type: 'briefing' }
  | { type: 'stock-opname'; scanning: boolean }
  | { type: 'document'; docIds: DocumentId[]; showLogisticsMap?: boolean };

interface DocumentModalProps {
  modal: ActiveDocumentModal;
  collectedDocs: DocumentId[];
  briefingDone: boolean;
  onCollectDoc: (docId: DocumentId) => void;
  onCompleteBriefing: () => void;
  onOpenKkpJournals: () => void;
  onClose: () => void;
}

function LogisticsMiniMap() {
  return (
    <div className="mt-5 rounded-lg bg-[#0d1520] border border-slate-700/80 p-4">
      <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
        <span className="font-semibold text-white flex items-center gap-1.5">
          <Truck className="w-4 h-4 text-amber-400" />
          Peta Mini Pelacakan Armada Ekspedisi (B-9021-SJ)
        </span>
        <span className="font-mono-num text-amber-300">Syarat: FOB Destination</span>
      </div>

      {/* Crisp inline SVG route timeline showing Cut-Off violation */}
      <svg
        viewBox="0 0 640 126"
        className="w-full h-auto"
        role="img"
        aria-label="Rute pengiriman Truk B-9021-SJ melewati batas tanggal 31 Desember 2026"
      >
        {/* Background track */}
        <line
          x1="54"
          y1="56"
          x2="586"
          y2="56"
          stroke="#334155"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Distance covered before 31 Dec 2026 */}
        <line
          x1="54"
          y1="56"
          x2="352"
          y2="56"
          stroke="#f59e0b"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Cut-off vertical boundary line: 31 Dec 2026 23:59 */}
        <line
          x1="352"
          y1="14"
          x2="352"
          y2="104"
          stroke="#ef4444"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <rect x="272" y="4" width="160" height="20" rx="4" fill="#7f1d1d" />
        <text
          x="352"
          y="18"
          textAnchor="middle"
          fill="#fecaca"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="monospace"
        >
          CUT-OFF: 31 DES 2026
        </text>

        {/* Origin node */}
        <circle cx="54" cy="56" r="9" fill="#10b981" stroke="#0f172a" strokeWidth="3" />
        <text x="54" y="84" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="600">
          Pabrik Sekar Jagad
        </text>
        <text x="54" y="100" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
          30 Des 2026 · 16:00
        </text>

        {/* Truck Icon currently in transit at 31 Dec */}
        <g transform="translate(328, 36)">
          <rect x="0" y="4" width="32" height="18" rx="3" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="32" y="9" width="14" height="13" rx="2" fill="#f59e0b" stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="10" cy="23" r="4" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="38" cy="23" r="4" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.5" />
        </g>
        <text
          x="352"
          y="119"
          textAnchor="middle"
          fill="#fca5a5"
          fontSize="10.5"
          fontWeight="600"
        >
          Masih Dalam Perjalanan (Goods in Transit)
        </text>

        {/* Destination node */}
        <circle cx="586" cy="56" r="9" fill="#38bdf8" stroke="#0f172a" strokeWidth="3" />
        <text x="586" y="84" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="600">
          PT. Graha Interior
        </text>
        <text x="586" y="100" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="monospace">
          Tiba: 2 Jan 2027 · 10:15
        </text>
      </svg>
    </div>
  );
}

export function DocumentModal({
  modal,
  collectedDocs,
  briefingDone,
  onCollectDoc,
  onCompleteBriefing,
  onOpenKkpJournals,
  onClose,
}: DocumentModalProps) {
  const [activeDocIdx, setActiveDocIdx] = useState(0);

  if (modal.type === 'briefing') {
    const totalDebit = CHART_OF_ACCOUNTS.reduce((s, a) => s + a.unadjustedDebit, 0);
    const totalCredit = CHART_OF_ACCOUNTS.reduce((s, a) => s + a.unadjustedCredit, 0);

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
        <div className="bg-[#121a26] border border-slate-700/90 rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <div>
              <div className="text-xs text-amber-400 font-medium">
                Ruang Kantor Akuntansi · Briefing Auditor Eksternal
              </div>
              <h2 className="font-display text-lg font-bold text-white mt-0.5">
                Kebijakan Akuntansi &amp; Neraca Saldo Sebelum Audit
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto audit-scroll space-y-6">
            {/* Company Policies */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-3">
                01. Ringkasan Kebijakan Akuntansi ({COMPANY_PROFILE.name})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {COMPANY_PROFILE.policies.map((p) => (
                  <div
                    key={p.title}
                    className="rounded-lg bg-slate-900/90 border border-slate-800 p-3.5"
                  >
                    <div className="text-xs font-semibold text-amber-300 mb-1">
                      {p.title}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{p.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Unadjusted Trial Balance */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-3">
                02. Neraca Saldo Sebelum Audit (Per {COMPANY_PROFILE.auditDate})
              </h3>
              <div className="rounded-lg border border-slate-800 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900 text-slate-300 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3 font-medium">Kode</th>
                      <th className="py-2.5 px-3 font-medium">Nama Akun</th>
                      <th className="py-2.5 px-3 font-medium text-right">Debit</th>
                      <th className="py-2.5 px-3 font-medium text-right">Kredit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-200">
                    {CHART_OF_ACCOUNTS.map((acc) => (
                      <tr key={acc.code} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 font-mono-num text-slate-400">
                          {acc.code}
                        </td>
                        <td className="py-2 px-3">{acc.name}</td>
                        <td className="py-2 px-3 font-mono-num text-right">
                          {acc.unadjustedDebit > 0
                            ? formatRupiah(acc.unadjustedDebit)
                            : '—'}
                        </td>
                        <td className="py-2 px-3 font-mono-num text-right">
                          {acc.unadjustedCredit > 0
                            ? formatRupiah(acc.unadjustedCredit)
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-900 font-semibold text-white border-t border-slate-700">
                    <tr>
                      <td colSpan={2} className="py-2.5 px-3">
                        Total Neraca Saldo Sebelum Audit
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-right text-amber-300">
                        {formatRupiah(totalDebit)}
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-right text-amber-300">
                        {formatRupiah(totalCredit)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/70 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              {briefingDone
                ? 'KKP aktif. Lanjutkan inspeksi lapangan atau buka tab Jurnal.'
                : 'Ambil Kertas Kerja Pemeriksaan (KKP) untuk memulai penelusuran pabrik.'}
            </span>
            <div className="flex items-center gap-2">
              {briefingDone && (
                <button
                  type="button"
                  onClick={onOpenKkpJournals}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-slate-700 cursor-pointer whitespace-nowrap"
                >
                  Buka Jurnal Koreksi
                </button>
              )}
              <button
                type="button"
                onClick={onCompleteBriefing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>{briefingDone ? 'Lanjutkan Inspeksi' : 'Mulai Audit & Buka KKP'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (modal.type === 'stock-opname') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4">
        <div className="bg-[#121a26] border border-slate-700/90 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <div>
              <div className="text-xs text-sky-400 font-medium">
                Zona 1 · Gudang Bahan Mentah (RM-KY01)
              </div>
              <h2 className="font-display text-base font-bold text-white mt-0.5">
                Hasil Penghitungan Fisik (Stock Opname)
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5">
            {modal.scanning ? (
              <div className="py-8 text-center">
                <div className="text-sm font-semibold text-sky-300 mb-2">
                  Memindai tumpukan kayu mahoni di rak...
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden max-w-xs mx-auto">
                  <div className="h-full bg-sky-400 w-3/4 transition-all duration-700" />
                </div>
                <p className="text-xs text-slate-400 mt-3">
                  Memeriksa kualitas fisik papan lapisan atas, tengah, dan bawah.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg bg-amber-950/40 border border-amber-500/40 p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-100 leading-relaxed">
                    {STOCK_OPNAME_RESULT.message}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Layak Pakai</div>
                    <div className="font-mono-num text-xl font-bold text-emerald-400 mt-1">
                      {STOCK_OPNAME_RESULT.goodQty}
                    </div>
                    <div className="text-[11px] text-slate-400">batang</div>
                  </div>
                  <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Rusak Rayap</div>
                    <div className="font-mono-num text-xl font-bold text-rose-400 mt-1">
                      {STOCK_OPNAME_RESULT.damagedQty}
                    </div>
                    <div className="text-[11px] text-slate-400">batang</div>
                  </div>
                  <div className="rounded-lg bg-slate-900 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">Total Fisik</div>
                    <div className="font-mono-num text-xl font-bold text-white mt-1">
                      {STOCK_OPNAME_RESULT.bookQty}
                    </div>
                    <div className="text-[11px] text-slate-400">batang</div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Langkah berikutnya: Klik <strong className="text-white">Papan Klip Kartu Stok</strong> di samping rak kayu untuk mencocokkan saldo buku RM-KY01 dan harga per batang.
                </p>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Catat Temuan ke KKP</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Document Inspection Modal (1 or 2 documents)
  const docIds = modal.docIds;
  const safeIdx = Math.min(activeDocIdx, docIds.length - 1);
  const activeDocId = docIds[safeIdx];
  const doc = VIRTUAL_DOCUMENTS[activeDocId];
  const isCollected = collectedDocs.includes(activeDocId);

  const handleCollectAllInModal = () => {
    docIds.forEach((id) => onCollectDoc(id));
  };
  const allCollected = docIds.every((id) => collectedDocs.includes(id));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="bg-[#121a26] border border-slate-700/90 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <div className="text-xs text-amber-400 font-medium">{doc.sourceZone}</div>
            <h2 className="font-display text-lg font-bold text-white mt-0.5">
              Pemeriksaan Dokumen Transaksi
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Multi-document tab bar (used for Logistics Desk: SI-2026/104 + DO-104) */}
        {docIds.length > 1 && (
          <div className="flex items-center gap-1 px-6 pt-3 bg-slate-900/50 border-b border-slate-800">
            {docIds.map((id, idx) => {
              const d = VIRTUAL_DOCUMENTS[id];
              const active = idx === safeIdx;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveDocIdx(idx)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-t-md border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-amber-400 text-white bg-[#121a26]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d.docNumber} · {d.title.split('(')[0].trim()}
                </button>
              );
            })}
          </div>
        )}

        <div className="p-6 overflow-y-auto audit-scroll">
          {/* Authentic Paper-Styled Audit Voucher Card */}
          <div className="rounded-lg bg-[#f8f6f1] text-slate-900 border border-slate-300 p-5 shadow-inner">
            <div className="flex items-start justify-between border-b border-slate-300 pb-3.5 mb-4">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-slate-500">
                  {doc.subtitle}
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                  {doc.title}
                </h3>
              </div>
              <div className="text-right">
                <div className="font-mono-num text-xs font-bold text-slate-900">
                  {doc.docNumber}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">{doc.date}</div>
              </div>
            </div>

            <dl className="divide-y divide-slate-200 text-xs">
              {doc.rows.map((row) => (
                <div
                  key={row.label}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <dt className="text-slate-600 font-medium">{row.label}</dt>
                  <dd
                    className={`font-semibold font-mono-num sm:text-right ${
                      row.highlight === 'rose'
                        ? 'text-rose-700'
                        : row.highlight === 'amber'
                          ? 'text-amber-800'
                          : 'text-slate-900'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 pt-3.5 border-t border-dashed border-slate-400 text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-slate-900">Catatan Sistem: </span>
              {doc.ledgerNote}
            </div>
          </div>

          {modal.showLogisticsMap && <LogisticsMiniMap />}
        </div>

        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            {isCollected ? (
              <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Tersimpan di Tas Bukti Audit
              </span>
            ) : (
              <span className="text-slate-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                Simpan dokumen ini sebagai bukti kertas kerja.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                handleCollectAllInModal();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>
                {allCollected
                  ? 'Selesai & Kembali'
                  : docIds.length > 1
                    ? 'Simpan Semua ke Tas Bukti'
                    : 'Simpan ke Tas Bukti Audit'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
