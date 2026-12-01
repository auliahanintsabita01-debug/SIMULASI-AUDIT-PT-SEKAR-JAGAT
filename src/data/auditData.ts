export type CameraZoneId =
  | 'overview'
  | 'office'
  | 'raw-materials'
  | 'production'
  | 'finished-goods';

export type HotspotId =
  | 'office-desk'
  | 'raw-wood-rack'
  | 'stock-clipboard'
  | 'warehouse-desk'
  | 'wip-wardrobe'
  | 'finishing-foreman'
  | 'logistics-desk';

export type InfoObjectId =
  | 'credit-truck'
  | 'cash-van'
  | 'paint-rack'
  | 'cutting-station'
  | 'assembling-station'
  | 'finished-crates'
  | 'expedition-truck';

export type DocumentId = 'doc-1' | 'doc-2' | 'doc-3' | 'doc-4' | 'doc-5' | 'doc-6';

export interface AccountItem {
  code: string;
  name: string;
  normalBalance: 'D' | 'K';
  category: 'Aset' | 'Liabilitas' | 'Ekuitas' | 'Pendapatan' | 'Beban';
  unadjustedDebit: number;
  unadjustedCredit: number;
}

export interface VirtualDocument {
  id: DocumentId;
  docNumber: string;
  title: string;
  subtitle: string;
  date: string;
  sourceZone: string;
  issuer: string;
  rows: { label: string; value: string; highlight?: 'amber' | 'rose' | 'emerald' }[];
  ledgerNote: string;
  relatedCaseId: string;
}

export interface GuidedStep {
  stepNumber: number;
  title: string;
  zone: CameraZoneId;
  shortDesc: string;
  targetHotspots: HotspotId[];
}

export interface JournalLineInput {
  accountCode: string;
  amount: string; // digits string
}

export interface CaseJournalInput {
  caseId: string;
  debits: JournalLineInput[];
  credits: JournalLineInput[];
}

export interface ExpectedJournalLine {
  accountCode: string;
  amount: number;
}

export interface AuditCaseDefinition {
  id: string;
  number: number;
  title: string;
  assertions: string;
  summaryPrompt: string;
  requiredDocs: DocumentId[];
  requiresStockOpname?: boolean;
  hint: string;
  expectedDebits: ExpectedJournalLine[];
  expectedCredits: ExpectedJournalLine[];
  explanation: string;
}

export interface CaseGradeResult {
  caseId: string;
  caseNumber: number;
  title: string;
  assertions: string;
  score: number; // 0 to 25
  maxScore: number;
  status: 'correct' | 'partial' | 'wrong';
  feedback: string;
  explanation: string;
  expectedDebits: ExpectedJournalLine[];
  expectedCredits: ExpectedJournalLine[];
  userDebits: ExpectedJournalLine[];
  userCredits: ExpectedJournalLine[];
}

export const COMPANY_PROFILE = {
  name: 'PT. Sekar Jagad',
  industry: 'Manufaktur Mebel (Furnitur Kayu)',
  auditDate: '31 Desember 2026',
  orientation:
    'Produksi berdasarkan pesanan khusus pelanggan (customized order) terintegrasi dari penerimaan bahan mentah hingga pengiriman produk jadi.',
  policies: [
    {
      title: 'Metode Harga Pokok Produksi (Job Order Costing)',
      detail:
        'Seluruh biaya bahan baku langsung, tenaga kerja langsung, dan overhead pabrik (termasuk bahan penolong cat & thinner) diakumulasikan ke Kartu Harga Pokok Pesanan (Job Cost Sheet) per nomor pesanan.',
    },
    {
      title: 'Sistem Pencatatan Persediaan & Penjualan',
      detail:
        'Mutasi persediaan dicatat dengan Sistem Perpetual secara real-time di kartu stok. Transaksi penjualan direkapitulasi secara Periodik pada akhir periode pelaporan.',
    },
    {
      title: 'Kebijakan Pembelian & Pembayaran',
      detail:
        'Pembelian Bahan Baku (Kayu) dilakukan secara kredit (Utang Usaha). Pembelian Bahan Penolong (Cat & Thinner) dilakukan secara tunai (Kas).',
    },
    {
      title: 'Kebijakan Penjualan & Syarat FOB Destination',
      detail:
        'Hak kepemilikan barang baru berpindah ke pembeli saat barang tiba di gudang/lokasi pembeli. Barang dalam perjalanan (goods in transit) pada 31 Desember tetap menjadi persediaan milik PT. Sekar Jagad.',
    },
  ],
};

export const CHART_OF_ACCOUNTS: AccountItem[] = [
  {
    code: '1101',
    name: 'Kas dan Bank',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 185_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '1102',
    name: 'Piutang Usaha',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 210_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '1103',
    name: 'Persediaan Bahan Baku',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 144_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '1104',
    name: 'Persediaan Barang Dalam Proses (WIP)',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 32_500_000,
    unadjustedCredit: 0,
  },
  {
    code: '1105',
    name: 'Persediaan Barang Jadi',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 95_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '1106',
    name: 'Persediaan Bahan Penolong',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 18_500_000,
    unadjustedCredit: 0,
  },
  {
    code: '1201',
    name: 'Aset Tetap (Mesin & Bangunan)',
    normalBalance: 'D',
    category: 'Aset',
    unadjustedDebit: 620_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '2101',
    name: 'Utang Usaha',
    normalBalance: 'K',
    category: 'Liabilitas',
    unadjustedDebit: 0,
    unadjustedCredit: 160_000_000,
  },
  {
    code: '3101',
    name: 'Modal Disetor',
    normalBalance: 'K',
    category: 'Ekuitas',
    unadjustedDebit: 0,
    unadjustedCredit: 750_000_000,
  },
  {
    code: '3201',
    name: 'Saldo Laba',
    normalBalance: 'K',
    category: 'Ekuitas',
    unadjustedDebit: 0,
    unadjustedCredit: 210_000_000,
  },
  {
    code: '4101',
    name: 'Penjualan',
    normalBalance: 'K',
    category: 'Pendapatan',
    unadjustedDebit: 0,
    unadjustedCredit: 680_000_000,
  },
  {
    code: '5101',
    name: 'Harga Pokok Penjualan (HPP)',
    normalBalance: 'D',
    category: 'Beban',
    unadjustedDebit: 420_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '5201',
    name: 'Beban Operasional Umum',
    normalBalance: 'D',
    category: 'Beban',
    unadjustedDebit: 75_000_000,
    unadjustedCredit: 0,
  },
  {
    code: '5202',
    name: 'Kerugian Persediaan Rusak',
    normalBalance: 'D',
    category: 'Beban',
    unadjustedDebit: 0,
    unadjustedCredit: 0,
  },
];

export const VIRTUAL_DOCUMENTS: Record<DocumentId, VirtualDocument> = {
  'doc-1': {
    id: 'doc-1',
    docNumber: 'SI-2026/104',
    title: 'Faktur Penjualan (Sales Invoice)',
    subtitle: 'PT. SEKAR JAGAD — Dokumen Penagihan Pelanggan',
    date: '30 Desember 2026',
    sourceZone: 'Zona 3 — Meja Petugas Logistik',
    issuer: 'Bagian Penjualan & Akuntansi',
    rows: [
      { label: 'No. Faktur', value: 'SI-2026/104' },
      { label: 'Tanggal Faktur', value: '30 Desember 2026', highlight: 'amber' },
      { label: 'Kepada', value: 'PT. Graha Interior (Jakarta)' },
      {
        label: 'Syarat Pengiriman',
        value: 'FOB Destination | Termin: Kredit (n/30)',
        highlight: 'rose',
      },
      {
        label: 'Rincian Barang',
        value: '1 Set Meja Makan Jati Klasik (#JOB-104)',
      },
      { label: 'Nilai Penjualan', value: 'Rp45.000.000', highlight: 'amber' },
      { label: 'Harga Pokok Penjualan (HPP)', value: 'Rp30.000.000', highlight: 'amber' },
    ],
    ledgerNote:
      'Status Sistem Akuntansi: Sudah dijurnal ke Penjualan & Piutang Usaha serta penurunan Persediaan Barang Jadi (HPP) per 30/12/2026.',
    relatedCaseId: 'case-1',
  },
  'doc-2': {
    id: 'doc-2',
    docNumber: 'DO-104',
    title: 'Surat Jalan & Bukti Penerimaan Barang',
    subtitle: 'PT. SEKAR JAGAD — Delivery Order & POD',
    date: '30 Des 2026 – 2 Jan 2027',
    sourceZone: 'Zona 3 — Meja Petugas Logistik',
    issuer: 'Divisi Ekspedisi & Logistik',
    rows: [
      { label: 'No. Surat Jalan', value: 'DO-104 (Ref. Faktur: SI-2026/104)' },
      {
        label: 'Tanggal Keluar Gudang',
        value: '30 Desember 2026, Pukul 16.00 WIB',
      },
      { label: 'Armada Ekspedisi', value: 'Truk Ekspedisi B-9021-SJ' },
      { label: 'Tujuan Pengiriman', value: 'Gudang PT. Graha Interior, Jakarta' },
      {
        label: 'Tanda Tangan Penerima',
        value: 'Diterima dalam kondisi baik pada 2 Januari 2027, Pukul 10.15 WIB',
        highlight: 'rose',
      },
    ],
    ledgerNote:
      'Catatan Ekspedisi: Per 31 Desember 2026 pukul 23.59 WIB, armada masih berada dalam perjalanan menuju Jakarta (Goods in Transit).',
    relatedCaseId: 'case-1',
  },
  'doc-3': {
    id: 'doc-3',
    docNumber: 'RM-KY01',
    title: 'Kartu Stok Perpetual Bahan Mentah',
    subtitle: 'KARTU STOK GUDANG BAHAN MENTAH',
    date: 'Per 31 Desember 2026',
    sourceZone: 'Zona 1 — Papan Klip Rak Kayu',
    issuer: 'Admin Gudang Bahan Mentah',
    rows: [
      { label: 'Kode & Nama Barang', value: 'RM-KY01 — Kayu Mahoni Papan Grade A' },
      { label: 'Harga Satuan', value: 'Rp1.200.000 / batang' },
      { label: '01 Des 2026 — Saldo Awal', value: '80 batang (Rp96.000.000)' },
      {
        label: '15 Des 2026 — Pembelian Kredit (INV-K/12/089)',
        value: '+60 batang (Rp72.000.000)',
      },
      {
        label: '22 Des 2026 — Pemakaian Produksi (#JOB-105)',
        value: '-20 batang (Rp24.000.000)',
      },
      {
        label: '31 Des 2026 — Saldo Akhir Tercatat',
        value: '120 batang (Rp144.000.000)',
        highlight: 'rose',
      },
    ],
    ledgerNote:
      'Status Sistem Perpetual: Belum terdapat Berita Acara Penghapusan Barang Rusak. Saldo buku tetap tercatat 120 batang.',
    relatedCaseId: 'case-2',
  },
  'doc-4': {
    id: 'doc-4',
    docNumber: 'MRF-105',
    title: 'Bukti Permintaan Bahan Produksi',
    subtitle: 'PT. SEKAR JAGAD — Materials Requisition Form',
    date: '28 Desember 2026',
    sourceZone: 'Zona 2 — Mandor Ruang Finishing',
    issuer: 'Departemen Finishing',
    rows: [
      { label: 'No. MRF', value: 'MRF-105' },
      { label: 'Tanggal Permintaan', value: '28 Desember 2026' },
      { label: 'Nomor Pesanan', value: '#JOB-105 (Lemari Pakaian 3 Pintu)', highlight: 'amber' },
      { label: 'Departemen Peminta', value: 'Departemen Finishing' },
      {
        label: 'Rincian Bahan Penolong',
        value: '10 Kaleng Cat Melamine & 8 Liter Thinner',
      },
      { label: 'Total Nilai Pemakaian', value: 'Rp3.200.000', highlight: 'amber' },
    ],
    ledgerNote:
      'Catatan Akuntansi di Pojok Bawah: "Dibebankan ke akun 5201 - Beban Operasional Umum."',
    relatedCaseId: 'case-3',
  },
  'doc-5': {
    id: 'doc-5',
    docNumber: 'JCS-105',
    title: 'Kartu Harga Pokok Pesanan (Job Cost Sheet)',
    subtitle: 'AKUMULASI BIAYA PRODUKSI PESANAN #JOB-105',
    date: 'Per 31 Desember 2026',
    sourceZone: 'Zona 2 — Lemari Setengah Jadi #JOB-105',
    issuer: 'Bagian Akuntansi Biaya',
    rows: [
      { label: 'Nomor Pesanan', value: '#JOB-105 — Lemari Pakaian 3 Pintu' },
      {
        label: 'Status per 31 Des 2026',
        value: 'Barang Setengah Jadi (WIP — Tahap Finishing)',
        highlight: 'amber',
      },
      { label: 'Biaya Bahan Baku Langsung (Kayu)', value: 'Rp24.000.000' },
      { label: 'Biaya Tenaga Kerja Langsung', value: 'Rp8.500.000' },
      {
        label: 'Biaya Overhead Pabrik (Bahan Penolong)',
        value: 'Rp0 (Belum dialokasikan)',
        highlight: 'rose',
      },
      {
        label: 'Total Biaya Tercatat Sementara',
        value: 'Rp32.500.000',
        highlight: 'amber',
      },
    ],
    ledgerNote:
      'Bandingkan kartu ini dengan Bukti Permintaan Bahan (MRF-105) dari Mandor Ruang Finishing.',
    relatedCaseId: 'case-3',
  },
  'doc-6': {
    id: 'doc-6',
    docNumber: 'BKK-12/44',
    title: 'Nota Kontan & Bukti Kas Keluar',
    subtitle: 'TOKO CAT WARNA ABADI — Pembelian Tunai Bahan Penolong',
    date: '31 Desember 2026',
    sourceZone: 'Zona 1 — Meja Kepala Gudang',
    issuer: 'Toko Cat Warna Abadi / Kepala Gudang',
    rows: [
      { label: 'No. Nota / BKK', value: 'BKK-12/44' },
      { label: 'Tanggal Transaksi', value: '31 Desember 2026 (Pagi)' },
      { label: 'Pembeli', value: 'PT. Sekar Jagad (Pembelian Tunai Bahan Penolong)' },
      {
        label: 'Rincian Pembelian',
        value: '20 Kaleng Cat Melamine & 15 Liter Thinner',
      },
      { label: 'Total Pembayaran', value: 'Rp4.500.000 (LUNAS TUNAI)', highlight: 'rose' },
    ],
    ledgerNote:
      'Status Sistem: Sudah diinput ke Kartu Stok Gudang (Lawan akun sementara: 2101 - Utang Usaha), namun bukti kas keluar terselip di map kepala gudang sehingga belum dijurnal oleh Kasir ke akun Kas dan Bank.',
    relatedCaseId: 'case-4',
  },
};

export const STOCK_OPNAME_RESULT = {
  itemCode: 'RM-KY01',
  itemName: 'Kayu Mahoni Papan Grade A',
  bookQty: 120,
  goodQty: 112,
  damagedQty: 8,
  unitPrice: 1_200_000,
  damagedValue: 9_600_000,
  message:
    'Ditemukan 112 batang kayu layak pakai, dan 8 batang lapuk/rusak berat akibat rayap serta kelembapan di tumpukan bawah sehingga tidak layak produksi.',
};

export const GUIDED_STEPS: GuidedStep[] = [
  {
    stepNumber: 1,
    title: 'Briefing & Ambil KKP',
    zone: 'office',
    shortDesc: 'Klik Meja Kepala Akuntansi untuk membaca kebijakan & Neraca Saldo.',
    targetHotspots: ['office-desk'],
  },
  {
    stepNumber: 2,
    title: 'Gudang Bahan Mentah',
    zone: 'raw-materials',
    shortDesc:
      'Lakukan cek fisik Rak Kayu, ambil Kartu Stok (papan klip), & cek Meja Kepala Gudang.',
    targetHotspots: ['raw-wood-rack', 'stock-clipboard', 'warehouse-desk'],
  },
  {
    stepNumber: 3,
    title: 'Lantai Produksi (WIP)',
    zone: 'production',
    shortDesc:
      'Periksa Lemari #JOB-105 di Finishing & temui Mandor untuk mengambil MRF-105.',
    targetHotspots: ['wip-wardrobe', 'finishing-foreman'],
  },
  {
    stepNumber: 4,
    title: 'Barang Jadi & Ekspedisi',
    zone: 'finished-goods',
    shortDesc:
      'Klik Meja Petugas Logistik di Loading Dock untuk cek SI-2026/104 & DO-104.',
    targetHotspots: ['logistics-desk'],
  },
  {
    stepNumber: 5,
    title: 'Susun Jurnal Koreksi',
    zone: 'office',
    shortDesc:
      'Buka Kertas Kerja Pemeriksaan (KKP), input 4 ayat jurnal koreksi, lalu kirim laporan.',
    targetHotspots: ['office-desk'],
  },
];

export const AUDIT_CASES: AuditCaseDefinition[] = [
  {
    id: 'case-1',
    number: 1,
    title: 'Pelanggaran Pisah Batas Penjualan (FOB Destination — #JOB-104)',
    assertions: 'Cutoff (Pisah Batas) & Occurrence (Keterjadian)',
    summaryPrompt:
      'Pengiriman 30 Des 2026 (SI-2026/104 Rp45.000.000, HPP Rp30.000.000) syarat FOB Destination baru tiba 2 Jan 2027 (DO-104). Susun jurnal balik penjualan/piutang dan kembalikan persediaan barang jadi/HPP.',
    requiredDocs: ['doc-1', 'doc-2'],
    hint: 'Debit Penjualan (4101) Rp45.000.000 & Persediaan Barang Jadi (1105) Rp30.000.000; Kredit Piutang Usaha (1102) Rp45.000.000 & HPP (5101) Rp30.000.000.',
    expectedDebits: [
      { accountCode: '4101', amount: 45_000_000 },
      { accountCode: '1105', amount: 30_000_000 },
    ],
    expectedCredits: [
      { accountCode: '1102', amount: 45_000_000 },
      { accountCode: '5101', amount: 30_000_000 },
    ],
    explanation:
      'Karena syarat penyerahan adalah FOB Destination dan barang baru diterima PT. Graha Interior pada 2 Januari 2027, hak kepemilikan belum berpindah per 31 Desember 2026. Penjualan (Rp45.000.000) dan Piutang Usaha harus dibatalkan, serta Persediaan Barang Jadi (Rp30.000.000) dikembalikan dengan mengkredit HPP.',
  },
  {
    id: 'case-2',
    number: 2,
    title: 'Selisih Stock Opname Persediaan Bahan Baku (Kayu Mahoni)',
    assertions: 'Existence (Keberadaan) & Valuation (Penilaian)',
    summaryPrompt:
      'Kartu stok RM-KY01 mencatat 120 batang (@ Rp1.200.000), namun cek fisik menemukan 8 batang rusak berat akibat rayap sehingga hanya 112 batang yang layak pakai.',
    requiredDocs: ['doc-3'],
    requiresStockOpname: true,
    hint: '8 batang × Rp1.200.000 = Rp9.600.000. Debit Kerugian Persediaan Rusak (5202) Rp9.600.000; Kredit Persediaan Bahan Baku (1103) Rp9.600.000.',
    expectedDebits: [{ accountCode: '5202', amount: 9_600_000 }],
    expectedCredits: [{ accountCode: '1103', amount: 9_600_000 }],
    explanation:
      'Sebanyak 8 batang kayu mahoni rusak berat (@ Rp1.200.000 = Rp9.600.000) tidak lagi memiliki nilai guna produksi. Nilai Persediaan Bahan Baku harus diturunkan ke nilai wajar/layak pakai (112 batang = Rp134.400.000) dengan mengakui Kerugian Persediaan Rusak.',
  },
  {
    id: 'case-3',
    number: 3,
    title: 'Kesalahan Klasifikasi Biaya Bahan Penolong (#JOB-105 WIP)',
    assertions: 'Classification (Klasifikasi) & Accuracy (Keakuratan)',
    summaryPrompt:
      'MRF-105 menunjukkan pemakaian cat & thinner Rp3.200.000 untuk pesanan #JOB-105 (masih WIP), tetapi keliru dibebankan ke Beban Operasional Umum (5201) dan belum masuk Job Cost Sheet.',
    requiredDocs: ['doc-4', 'doc-5'],
    hint: 'Reklasifikasi Rp3.200.000: Debit Persediaan Barang Dalam Proses / WIP (1104) Rp3.200.000; Kredit Beban Operasional Umum (5201) Rp3.200.000.',
    expectedDebits: [{ accountCode: '1104', amount: 3_200_000 }],
    expectedCredits: [{ accountCode: '5201', amount: 3_200_000 }],
    explanation:
      'Dalam sistem Job Order Costing, bahan penolong yang dipakai di Departemen Finishing untuk pesanan #JOB-105 merupakan bagian dari biaya produksi (overhead pabrik) yang menambah nilai Persediaan Barang Dalam Proses (WIP) dari Rp32.500.000 menjadi Rp35.700.000, bukan Beban Operasional Umum.',
  },
  {
    id: 'case-4',
    number: 4,
    title: 'Pembelian Tunai Bahan Penolong Belum Dijurnal ke Kas (BKK-12/44)',
    assertions: 'Completeness (Kelengkapan)',
    summaryPrompt:
      'Nota Kontan BKK-12/44 (Rp4.500.000 LUNAS TUNAI) sudah masuk kartu stok gudang dengan lawan akun sementara Utang Usaha (2101), namun belum mengurangi Kas dan Bank (1101).',
    requiredDocs: ['doc-6'],
    hint: 'Hapus akun sementara Utang Usaha dan kurangi Kas: Debit Utang Usaha (2101) Rp4.500.000; Kredit Kas dan Bank (1101) Rp4.500.000.',
    expectedDebits: [{ accountCode: '2101', amount: 4_500_000 }],
    expectedCredits: [{ accountCode: '1101', amount: 4_500_000 }],
    explanation:
      'Persediaan Bahan Penolong sudah bertambah di sistem perpetual melalui akun sementara Utang Usaha, padahal pembelian ke Toko Cat Warna Abadi telah dibayar tunai (BKK-12/44). Jurnal koreksi mendebit Utang Usaha Rp4.500.000 dan mengkredit Kas dan Bank Rp4.500.000.',
  },
];

export const INFO_OBJECT_DESCRIPTIONS: Record<
  InfoObjectId,
  { title: string; zone: string; desc: string }
> = {
  'credit-truck': {
    title: 'Truk Pemasok Kayu (Jalur Kredit)',
    zone: 'Zona 1 — Penerimaan Bahan Baku',
    desc: 'Mengangkut kayu mahoni papan dari pemasok utama. Sesuai kebijakan PT. Sekar Jagad, pembelian bahan baku kayu dilakukan secara kredit (Utang Usaha) dengan Receiving Report.',
  },
  'cash-van': {
    title: 'Mobil Box Bahan Penolong (Jalur Tunai)',
    zone: 'Zona 1 — Penerimaan Bahan Penolong',
    desc: 'Pengiriman cat melamine & thinner dari Toko Cat Warna Abadi. Pembelian bahan penolong dilakukan secara tunai (Kas) disertai Nota Kontan & Bukti Kas Keluar.',
  },
  'paint-rack': {
    title: 'Rak Cat Melamine & Thinner',
    zone: 'Zona 1 — Gudang Bahan Mentah',
    desc: 'Menyimpan bahan penolong produksi (cat melamine dan thinner) untuk Departemen Finishing. Mutasi keluar-masuk dicatat dengan sistem perpetual.',
  },
  'cutting-station': {
    title: 'Stasiun A: Pemotongan Kayu (Cutting)',
    zone: 'Zona 2 — Lantai Produksi Tahap 1',
    desc: 'Mesin gergaji meja industri tempat papan kayu dari Gudang Bahan Mentah dipotong, diserut, dan dibentuk sesuai spesifikasi ukuran pesanan.',
  },
  'assembling-station': {
    title: 'Stasiun B: Perakitan & Area WIP (Assembling)',
    zone: 'Zona 2 — Lantai Produksi Tahap 2',
    desc: 'Meja kerja perakitan rangka mebel beserta zona penyangga (Work in Process) untuk komponen kayu hasil pemotongan sebelum masuk tahap finishing.',
  },
  'finished-crates': {
    title: 'Gudang Barang Jadi (Finished Goods)',
    zone: 'Zona 3 — Penyimpanan Produk Jadi',
    desc: 'Menyimpan furnitur kayu yang telah lolos uji kualitas (QC), dikemas rapi di atas palet kayu, dan menunggu jadwal ekspedisi ke pelanggan.',
  },
  'expedition-truck': {
    title: 'Truk Ekspedisi B-9021-SJ (FOB Destination)',
    zone: 'Zona 3 — Area Loading Dock',
    desc: 'Armada pengiriman pesanan #JOB-104 (Meja Makan Jati Klasik) menuju PT. Graha Interior Jakarta. Hak milik baru berpindah saat tiba di lokasi pembeli (FOB Destination).',
  },
};

export function createInitialJournalInputs(): CaseJournalInput[] {
  return [
    {
      caseId: 'case-1',
      debits: [
        { accountCode: '', amount: '' },
        { accountCode: '', amount: '' },
      ],
      credits: [
        { accountCode: '', amount: '' },
        { accountCode: '', amount: '' },
      ],
    },
    {
      caseId: 'case-2',
      debits: [{ accountCode: '', amount: '' }],
      credits: [{ accountCode: '', amount: '' }],
    },
    {
      caseId: 'case-3',
      debits: [{ accountCode: '', amount: '' }],
      credits: [{ accountCode: '', amount: '' }],
    },
    {
      caseId: 'case-4',
      debits: [{ accountCode: '', amount: '' }],
      credits: [{ accountCode: '', amount: '' }],
    },
  ];
}

export function formatRupiah(value: number): string {
  const absVal = Math.abs(Math.round(value));
  const formatted = absVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return value < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function parseAmountInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, '');
  if (!cleaned) return 0;
  return parseInt(cleaned, 10);
}

export function getAccountLabel(code: string): string {
  const found = CHART_OF_ACCOUNTS.find((a) => a.code === code);
  return found ? `${found.code} - ${found.name}` : code || '(Belum dipilih)';
}

function aggregateLines(lines: JournalLineInput[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const line of lines) {
    if (!line.accountCode) continue;
    const amt = parseAmountInput(line.amount);
    if (amt <= 0) continue;
    map.set(line.accountCode, (map.get(line.accountCode) ?? 0) + amt);
  }
  return map;
}

export function gradeAuditSubmission(inputs: CaseJournalInput[]): {
  totalScore: number;
  results: CaseGradeResult[];
  workingTrialBalance: {
    account: AccountItem;
    adjDebit: number;
    adjCredit: number;
    adjustedDebit: number;
    adjustedCredit: number;
  }[];
} {
  const results: CaseGradeResult[] = AUDIT_CASES.map((def) => {
    const userInput = inputs.find((i) => i.caseId === def.id);
    const userDebitMap = aggregateLines(userInput?.debits ?? []);
    const userCreditMap = aggregateLines(userInput?.credits ?? []);

    const userDebits: ExpectedJournalLine[] = Array.from(userDebitMap.entries()).map(
      ([accountCode, amount]) => ({ accountCode, amount }),
    );
    const userCredits: ExpectedJournalLine[] = Array.from(userCreditMap.entries()).map(
      ([accountCode, amount]) => ({ accountCode, amount }),
    );

    const totalExpectedLines = def.expectedDebits.length + def.expectedCredits.length;
    let exactMatches = 0;
    let accountOnlyMatches = 0;

    for (const exp of def.expectedDebits) {
      const userAmt = userDebitMap.get(exp.accountCode);
      if (userAmt === exp.amount) {
        exactMatches++;
      } else if (userAmt !== undefined) {
        accountOnlyMatches++;
      }
    }
    for (const exp of def.expectedCredits) {
      const userAmt = userCreditMap.get(exp.accountCode);
      if (userAmt === exp.amount) {
        exactMatches++;
      } else if (userAmt !== undefined) {
        accountOnlyMatches++;
      }
    }

    const extraUserLines =
      Math.max(0, userDebitMap.size - def.expectedDebits.length) +
      Math.max(0, userCreditMap.size - def.expectedCredits.length);

    let rawRatio = (exactMatches + accountOnlyMatches * 0.45) / totalExpectedLines;
    if (extraUserLines > 0) {
      rawRatio = Math.max(0, rawRatio - extraUserLines * 0.15);
    }

    const score = Math.round(rawRatio * 25);
    let status: 'correct' | 'partial' | 'wrong' = 'wrong';
    let feedback = '';

    if (exactMatches === totalExpectedLines && extraUserLines === 0) {
      status = 'correct';
      feedback = 'Tepat sempurna! Akun Debit, Kredit, dan nominal koreksi sesuai bukti audit.';
    } else if (score > 0) {
      status = 'partial';
      feedback =
        'Sebagian benar. Periksa kembali ketepatan akun atau nominal penyesuaian dibanding bukti audit.';
    } else {
      status = 'wrong';
      feedback =
        'Belum tepat atau belum diisi. Pelajari pembahasan dan perbandingan dokumen bukti audit di bawah.';
    }

    return {
      caseId: def.id,
      caseNumber: def.number,
      title: def.title,
      assertions: def.assertions,
      score,
      maxScore: 25,
      status,
      feedback,
      explanation: def.explanation,
      expectedDebits: def.expectedDebits,
      expectedCredits: def.expectedCredits,
      userDebits,
      userCredits,
    };
  });

  const totalScore = results.reduce((acc, r) => acc + r.score, 0);

  // Build Official Adjusted Working Trial Balance (using standard audit adjustments so the student sees exact Before vs After Audit)
  const adjDebitByCode = new Map<string, number>();
  const adjCreditByCode = new Map<string, number>();

  for (const def of AUDIT_CASES) {
    for (const d of def.expectedDebits) {
      adjDebitByCode.set(d.accountCode, (adjDebitByCode.get(d.accountCode) ?? 0) + d.amount);
    }
    for (const c of def.expectedCredits) {
      adjCreditByCode.set(c.accountCode, (adjCreditByCode.get(c.accountCode) ?? 0) + c.amount);
    }
  }

  const workingTrialBalance = CHART_OF_ACCOUNTS.map((account) => {
    const adjDebit = adjDebitByCode.get(account.code) ?? 0;
    const adjCredit = adjCreditByCode.get(account.code) ?? 0;
    const net =
      account.unadjustedDebit - account.unadjustedCredit + adjDebit - adjCredit;

    return {
      account,
      adjDebit,
      adjCredit,
      adjustedDebit: net > 0 ? net : 0,
      adjustedCredit: net < 0 ? -net : 0,
    };
  });

  return { totalScore, results, workingTrialBalance };
}
