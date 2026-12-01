import {
  AlertCircle,
  CheckCircle2,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  COMPANY_PROFILE,
  formatRupiah,
  getAccountLabel,
  type CaseGradeResult,
  type AccountItem,
} from '../data/auditData';

interface ReportModalProps {
  totalScore: number;
  results: CaseGradeResult[];
  workingTrialBalance: {
    account: AccountItem;
    adjDebit: number;
    adjCredit: number;
    adjustedDebit: number;
    adjustedCredit: number;
  }[];
  onEditJournals: () => void;
  onRestart: () => void;
}

export function ReportModal({
  totalScore,
  results,
  workingTrialBalance,
  onEditJournals,
  onRestart,
}: ReportModalProps) {
  const gradeLabel =
    totalScore >= 85
      ? 'Sangat Memuaskan (Opini Wajar Tanpa Pengecualian)'
      : totalScore >= 65
        ? 'Memuaskan (Perlu Sedikit Revisi KKP)'
        : 'Perlu Pendalaman Analisis Bukti Audit';

  const totals = workingTrialBalance.reduce(
    (acc, row) => ({
      unadjD: acc.unadjD + row.account.unadjustedDebit,
      unadjK: acc.unadjK + row.account.unadjustedCredit,
      adjD: acc.adjD + row.adjDebit,
      adjK: acc.adjK + row.adjCredit,
      finalD: acc.finalD + row.adjustedDebit,
      finalK: acc.finalK + row.adjustedCredit,
    }),
    { unadjD: 0, unadjK: 0, adjD: 0, adjK: 0, finalD: 0, finalK: 0 },
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 md:p-6">
      <div className="bg-[#121a26] border border-slate-700/90 rounded-xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Score Banner */}
        <div className="px-6 py-5 border-b border-slate-800 bg-slate-900/90 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div>
            <div className="text-xs text-amber-400 font-medium">
              Laporan Hasil Praktikum Auditing · {COMPANY_PROFILE.name}
            </div>
            <h2 className="font-display text-2xl font-bold text-white mt-0.5">
              Evaluasi Kertas Kerja &amp; Neraca Lajur Audit
            </h2>
            <p className="text-xs text-slate-300 mt-1">{gradeLabel}</p>
          </div>

          <div className="flex items-baseline gap-2 bg-[#0b1119] border border-slate-700/80 rounded-lg px-5 py-3 shrink-0">
            <span className="text-xs text-slate-400">Nilai Akhir</span>
            <span
              className={`font-mono-num text-3xl font-extrabold ${
                totalScore >= 80
                  ? 'text-emerald-400'
                  : totalScore >= 50
                    ? 'text-amber-400'
                    : 'text-rose-400'
              }`}
            >
              {totalScore}
            </span>
            <span className="font-mono-num text-sm text-slate-400">/ 100</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto audit-scroll p-6 space-y-8">
          {/* Section 1: Per-Case Automated Feedback */}
          <div>
            <h3 className="font-display text-sm font-bold text-white mb-3">
              01. Pembahasan Otomatis 4 Temuan Audit
            </h3>
            <div className="space-y-4">
              {results.map((r) => (
                <div
                  key={r.caseId}
                  className="rounded-lg bg-slate-900/85 border border-slate-800 p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-semibold text-amber-400">
                          Kasus {r.caseNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Asersi: {r.assertions}</span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-white mt-0.5">
                        {r.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {r.status === 'correct' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : r.status === 'partial' ? (
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      )}
                      <span className="font-mono-num text-xs font-bold text-white">
                        {r.score} / {r.maxScore} poin
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200">{r.feedback}</p>

                  {/* Comparison Table: Student Entry vs Official Key */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-md bg-[#0c121b] border border-slate-800 p-3">
                      <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                        Jurnal Input Anda
                      </div>
                      {r.userDebits.length === 0 && r.userCredits.length === 0 ? (
                        <div className="text-slate-500 italic">Tidak ada input jurnal.</div>
                      ) : (
                        <ul className="space-y-1 font-mono-num">
                          {r.userDebits.map((l, i) => (
                            <li key={`ud-${i}`} className="flex justify-between text-sky-300">
                              <span>(D) {getAccountLabel(l.accountCode)}</span>
                              <span>{formatRupiah(l.amount)}</span>
                            </li>
                          ))}
                          {r.userCredits.map((l, i) => (
                            <li
                              key={`uc-${i}`}
                              className="flex justify-between text-emerald-300 pl-3"
                            >
                              <span>(K) {getAccountLabel(l.accountCode)}</span>
                              <span>{formatRupiah(l.amount)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-md bg-[#0c121b] border border-slate-800 p-3">
                      <div className="text-[11px] font-semibold text-emerald-400 mb-1.5">
                        Jurnal Koreksi Seharusnya
                      </div>
                      <ul className="space-y-1 font-mono-num">
                        {r.expectedDebits.map((l, i) => (
                          <li key={`ed-${i}`} className="flex justify-between text-slate-100">
                            <span>(D) {getAccountLabel(l.accountCode)}</span>
                            <span>{formatRupiah(l.amount)}</span>
                          </li>
                        ))}
                        {r.expectedCredits.map((l, i) => (
                          <li
                            key={`ec-${i}`}
                            className="flex justify-between text-slate-300 pl-3"
                          >
                            <span>(K) {getAccountLabel(l.accountCode)}</span>
                            <span>{formatRupiah(l.amount)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-slate-800/80">
                    <span className="font-semibold text-slate-100">Pembahasan: </span>
                    {r.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Working Trial Balance (Sebelum vs Penyesuaian vs Setelah Audit) */}
          <div>
            <h3 className="font-display text-sm font-bold text-white mb-3">
              02. Perbandingan Neraca Saldo Sebelum vs. Sesudah Audit ({COMPANY_PROFILE.auditDate})
            </h3>
            <div className="rounded-lg border border-slate-800 overflow-x-auto">
              <table className="w-full text-xs text-left min-w-[720px]">
                <thead className="bg-slate-900 text-slate-300 border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Akun</th>
                    <th className="py-2.5 px-2.5 font-medium text-right">Sebelum (D)</th>
                    <th className="py-2.5 px-2.5 font-medium text-right">Sebelum (K)</th>
                    <th className="py-2.5 px-2.5 font-medium text-right text-amber-300">
                      Koreksi (D)
                    </th>
                    <th className="py-2.5 px-2.5 font-medium text-right text-amber-300">
                      Koreksi (K)
                    </th>
                    <th className="py-2.5 px-2.5 font-medium text-right text-emerald-300">
                      Audited (D)
                    </th>
                    <th className="py-2.5 px-2.5 font-medium text-right text-emerald-300">
                      Audited (K)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {workingTrialBalance.map((row) => {
                    const changed = row.adjDebit > 0 || row.adjCredit > 0;
                    return (
                      <tr
                        key={row.account.code}
                        className={changed ? 'bg-amber-500/[0.06]' : 'hover:bg-slate-800/30'}
                      >
                        <td className="py-2 px-3">
                          <span className="font-mono-num text-slate-400 mr-2">
                            {row.account.code}
                          </span>
                          <span className="font-medium">{row.account.name}</span>
                        </td>
                        <td className="py-2 px-2.5 font-mono-num text-right text-slate-300">
                          {row.account.unadjustedDebit > 0
                            ? formatRupiah(row.account.unadjustedDebit)
                            : '—'}
                        </td>
                        <td className="py-2 px-2.5 font-mono-num text-right text-slate-300">
                          {row.account.unadjustedCredit > 0
                            ? formatRupiah(row.account.unadjustedCredit)
                            : '—'}
                        </td>
                        <td className="py-2 px-2.5 font-mono-num text-right text-amber-300">
                          {row.adjDebit > 0 ? formatRupiah(row.adjDebit) : '—'}
                        </td>
                        <td className="py-2 px-2.5 font-mono-num text-right text-amber-300">
                          {row.adjCredit > 0 ? formatRupiah(row.adjCredit) : '—'}
                        </td>
                        <td className="py-2 px-2.5 font-mono-num text-right font-semibold text-emerald-300">
                          {row.adjustedDebit > 0 ? formatRupiah(row.adjustedDebit) : '—'}
                        </td>
                        <td className="py-2 px-2.5 font-mono-num text-right font-semibold text-emerald-300">
                          {row.adjustedCredit > 0 ? formatRupiah(row.adjustedCredit) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-slate-900 font-bold text-white border-t border-slate-700">
                  <tr>
                    <td className="py-2.5 px-3">Total Seimbang</td>
                    <td className="py-2.5 px-2.5 font-mono-num text-right">
                      {formatRupiah(totals.unadjD)}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono-num text-right">
                      {formatRupiah(totals.unadjK)}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono-num text-right text-amber-300">
                      {formatRupiah(totals.adjD)}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono-num text-right text-amber-300">
                      {formatRupiah(totals.adjK)}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono-num text-right text-emerald-300">
                      {formatRupiah(totals.finalD)}
                    </td>
                    <td className="py-2.5 px-2.5 font-mono-num text-right text-emerald-300">
                      {formatRupiah(totals.finalK)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan KKP</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onEditJournals}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-slate-700 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Revisi Jurnal</span>
            </button>

            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Simulasi</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
