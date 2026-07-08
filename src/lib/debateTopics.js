export const DEBATE_CATEGORIES = [
  { id: 'politik', label: 'Politik' },
  { id: 'ekonomi', label: 'Ekonomi' },
  { id: 'teknologi', label: 'Teknologi' },
  { id: 'pendidikan', label: 'Pendidikan' },
  { id: 'sosial', label: 'Sosial & Gaya Hidup' },
]

export const DEBATE_TOPICS = [
  // Politik
  { topic: 'Presiden sebaiknya dibatasi hanya satu periode jabatan', category: 'politik' },
  { topic: 'Ambang batas pencalonan presiden (presidential threshold) sebaiknya dihapus', category: 'politik' },
  { topic: 'Pemilu presiden, legislatif, dan kepala daerah sebaiknya diselenggarakan terpisah, tidak serentak', category: 'politik' },
  { topic: 'Sistem pemilu proporsional terbuka lebih baik daripada sistem tertutup', category: 'politik' },
  { topic: 'Otonomi daerah sebaiknya diperluas, bukan dipersempit', category: 'politik' },
  { topic: 'Referendum langsung untuk kebijakan besar lebih demokratis daripada diputuskan DPR', category: 'politik' },
  { topic: 'Usia minimum calon kepala daerah sebaiknya diturunkan', category: 'politik' },
  { topic: 'Partai politik baru sebaiknya lebih dimudahkan untuk ikut pemilu', category: 'politik' },

  // Ekonomi
  { topic: 'Pajak penghasilan orang kaya sebaiknya dinaikkan signifikan', category: 'ekonomi' },
  { topic: 'Subsidi BBM sebaiknya dihapus total, dialihkan ke bantuan langsung tunai', category: 'ekonomi' },
  { topic: 'Investasi asing sebaiknya dibuka lebih lebar di sektor strategis', category: 'ekonomi' },
  { topic: 'UMKM sebaiknya dapat prioritas kredit dibanding perusahaan besar', category: 'ekonomi' },
  { topic: 'Ekonomi digital (e-commerce, ride-hailing) sebaiknya dikenai pajak khusus', category: 'ekonomi' },
  { topic: 'Utang luar negeri untuk proyek infrastruktur itu langkah yang tepat', category: 'ekonomi' },
  { topic: 'Upah minimum sebaiknya seragam nasional, bukan berbeda tiap daerah', category: 'ekonomi' },
  { topic: 'Transportasi umum sebaiknya gratis sepenuhnya, dibiayai pajak', category: 'ekonomi' },

  // Teknologi
  { topic: 'AI generatif sebaiknya dilarang dipakai untuk membuat karya seni', category: 'teknologi' },
  { topic: 'Uang tunai sebaiknya dihapus total, digantikan pembayaran digital', category: 'teknologi' },
  { topic: 'Perusahaan teknologi besar harus dipecah agar tidak monopoli', category: 'teknologi' },
  { topic: 'Robot dan otomatisasi pabrik sebaiknya dikenai pajak khusus', category: 'teknologi' },
  { topic: 'Ujian dengan pengawasan AI (proctoring) melanggar privasi mahasiswa', category: 'teknologi' },
  { topic: 'E-sports layak disebut olahraga sungguhan', category: 'teknologi' },
  { topic: 'NFT dan aset digital tetap punya masa depan', category: 'teknologi' },
  { topic: 'Game online sebaiknya dibatasi usia minimal 18 tahun', category: 'teknologi' },

  // Pendidikan
  { topic: 'Sekolah sebaiknya menghapus PR (pekerjaan rumah) sepenuhnya', category: 'pendidikan' },
  { topic: 'Gelar sarjana sudah tidak relevan lagi di dunia kerja', category: 'pendidikan' },
  { topic: 'Zonasi sekolah berdasarkan jarak rumah itu adil untuk semua murid', category: 'pendidikan' },
  { topic: 'Belajar bahasa asing sebaiknya wajib mulai TK', category: 'pendidikan' },
  { topic: 'Kuliah di luar negeri lebih baik daripada di dalam negeri untuk karier', category: 'pendidikan' },
  { topic: 'Nilai ujian akhir lebih penting daripada nilai keseharian', category: 'pendidikan' },
  { topic: 'Buku fisik lebih baik untuk belajar dibanding e-book', category: 'pendidikan' },
  { topic: 'Sekolah kedinasan sebaiknya dihapuskan, semua lewat jalur seleksi umum', category: 'pendidikan' },

  // Sosial & Gaya Hidup
  { topic: 'Media sosial sebaiknya dibatasi maksimal 1 jam per hari untuk semua orang', category: 'sosial' },
  { topic: 'Kerja dari rumah (WFH) sebaiknya jadi standar, bukan pengecualian', category: 'sosial' },
  { topic: 'Perusahaan sebaiknya menerapkan 4 hari kerja per minggu', category: 'sosial' },
  { topic: 'Anak-anak sebaiknya diberi gawai sendiri sejak SD', category: 'sosial' },
  { topic: 'Kerja freelance lebih baik daripada jadi karyawan tetap', category: 'sosial' },
  { topic: 'Standar kecantikan di media sosial merusak kepercayaan diri remaja', category: 'sosial' },
  { topic: 'Kerja lembur sebaiknya dibayar dua kali lipat tanpa pengecualian', category: 'sosial' },
  { topic: 'Kredit rumah lebih baik daripada terus menyewa', category: 'sosial' },
]

export function randomTopic(categoryId) {
  const pool =
    categoryId && categoryId !== 'all'
      ? DEBATE_TOPICS.filter((t) => t.category === categoryId)
      : DEBATE_TOPICS
  return pool[Math.floor(Math.random() * pool.length)]
}

export function randomStance() {
  return Math.random() < 0.5 ? 'pro' : 'cons'
}
