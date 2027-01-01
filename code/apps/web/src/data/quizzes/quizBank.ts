import type { QuizDifficulty, QuizQuestion, QuizScope } from '../../types';

export const QUIZ_LEVELS: Array<{ id: QuizDifficulty; label: string; description: string }> = [
  { id: 'mudah', label: 'Mudah', description: 'Konsep inti dan pengenalan pola dasar' },
  { id: 'sedang', label: 'Sedang', description: 'Aplikasi terstruktur dengan parafrase istilah' },
  { id: 'susah', label: 'Susah', description: 'Debugging baris kode dan analisis kasus tepi' },
  { id: 'extra_susah', label: 'Extra Susah', description: 'Kombinasi logika multi-langkah dan jebakan sinonim' },
  { id: 'super_susah', label: 'Super Susah', description: 'Ujian sintesis ketat tingkat akhir Semester 3' },
];

export const QUIZ_BANK: QuizQuestion[] = [
  // ================= ALSTRUDAT (Coding: C & Python) =================
  {
    id: 'al-m-1',
    courseSlug: 'alstrudat',
    weekNumber: 3,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Manakah pernyataan yang paling tepat menggambarkan tujuan memisahkan berkas header (.h) dan implementasi (.c) pada ADT jam.h?',
    options: [
      { id: 'a', text: 'Menyembunyikan detail representasi internal sembari mempublikasikan kontrak operasi bagi pengguna' },
      { id: 'b', text: 'Memaksa seluruh fungsi dijalankan dalam satu blok global tanpa deklarasi tipe' },
      { id: 'c', text: 'Menghapus kebutuhan pemeriksaan batas waktu 0..86399 detik' },
      { id: 'd', text: 'Mengubah bahasa C menjadi bahasa yang tidak memerlukan kompilasi' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Pemisahan antarmuka (.h) dan implementasi (.c) mewujudkan enkapsulasi abstraksi ADT sehingga pemanggil cukup mengetahui kontrak fungsi.',
    explanationWhyWrong: 'Header tidak menghilangkan kompilasi maupun validasi batas waktu, melainkan merapikan batas tanggung jawab modul.',
  },
  {
    id: 'al-s-1',
    courseSlug: 'alstrudat',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'code_error_2input',
    language: 'python',
    prompt: 'Temukan nomor baris yang mengandung kesalahan logika pada fungsi quick_sort berikut, lalu ketik penyebab kesalahannya.',
    code: `def quick_sort(arr, low, high):
    if low < high:
        pivot = arr[high]
        i = low - 1
        for j in range(low, high):
            if arr[j] <= pivot:
                i += 1
                arr[i], arr[j] = arr[j], arr[i]
            quick_sort(arr, low, i)
        arr[i + 1], arr[high] = arr[high], arr[i + 1]
        quick_sort(arr, i + 2, high)`,
    correctLineNumber: 9,
    acceptedErrorReasons: [
      'rekursi di dalam loop',
      'quick_sort di dalam loop',
      'pemanggilan rekursif di dalam loop',
      'endwhile salah posisi',
      'rekursi sebelum partisi selesai',
    ],
    canonicalErrorReason: 'rekursi di dalam loop',
    fixedLineCode: '# Hapus quick_sort dari dalam loop for; panggil setelah pivot ditempatkan di indeks i + 1.',
    explanationWhyCorrect: 'Baris 9 memanggil quick_sort saat loop partisi masih berjalan sehingga elemen yang belum dibandingkan ikut terpecah dan urutan array rusak.',
    explanationWhyWrong: 'Pemanggilan rekursif hanya sah dilakukan setelah seluruh iterasi partisi selesai dan pivot sudah ditempatkan pada posisi akhirnya.',
  },
  {
    id: 'al-md-1',
    courseSlug: 'alstrudat',
    weekNumber: 5,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'code_fill_blank',
    language: 'c',
    prompt: 'Lengkapi baris kosong pada fungsi enqueue Circular Queue agar indeks tail berputar kembali ke 0 saat mencapai kapasitas CAP.',
    codeWithBlank: `void enqueue(CircularQueue *q, int val) {
  if (q->count == CAP) return;
  ___BLANK___
  q->data[q->tail] = val;
  q->count++;
}`,
    blankLineNumber: 3,
    acceptedAnswers: [
      'q->tail = (q->tail + 1) % CAP;',
      'q->tail=(q->tail+1)%cap;',
      'q->tail = (q->tail+1) % CAP;',
    ],
    canonicalAnswer: 'q->tail = (q->tail + 1) % CAP;',
    explanationWhyCorrect: 'Operasi modulo memutar indeks tail kembali ke 0 saat mencapai batas akhir array sehingga slot depan yang kosong dapat digunakan ulang.',
    explanationWhyWrong: 'Menambah tail secara linear tanpa % CAP akan melampaui kapasitas array dan memicu buffer overflow.',
  },
  {
    id: 'al-es-1',
    courseSlug: 'alstrudat',
    weekNumber: 10,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'code_trace',
    language: 'python',
    inputMode: 'typed',
    prompt: 'Telusuri eksekusi fungsi Python berikut dan ketik output angka eksak yang dicetak.',
    code: `def calc(n):
    total = 0
    for i in range(n):
        k = i + 1
        while k < n:
            total += 1
            k += 1
    return total

print(calc(5))`,
    acceptedAnswers: ['10'],
    canonicalAnswer: '10',
    explanationWhyCorrect: 'Jumlah pasangan unik i < k untuk n = 5 adalah 4 + 3 + 2 + 1 = 10.',
    explanationWhyWrong: 'Hitung ulang setiap nilai i: i=0 (4 iterasi), i=1 (3), i=2 (2), i=3 (1), i=4 (0), total = 10.',
  },
  {
    id: 'al-ss-1',
    courseSlug: 'alstrudat',
    weekNumber: 13,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'mcq_concept',
    prompt: 'Pernyataan manakah mengenai pewarnaan simpul graf yang tepat secara teoritis?',
    options: [
      { id: 'a', text: 'Prosedur pewarnaan simpul dapat diterapkan pada sembarang graf sederhana; sifat planar hanya menjamin batas atas empat warna' },
      { id: 'b', text: 'Hanya graf yang dapat digambar tanpa perpotongan sisi saja yang boleh diberi warna simpul' },
      { id: 'c', text: 'Graf lengkap K5 cukup diwarnai menggunakan tiga warna berbeda' },
      { id: 'd', text: 'Dua simpul yang dihubungkan oleh satu sisi wajib berbagi warna identik' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Teorema empat warna membatasi graf planar maksimum 4 warna, namun pewarnaan simpul sah dilakukan pada graf non-planar seperti K5 (membutuhkan 5 warna).',
    explanationWhyWrong: 'Dua simpul bertetangga dilarang berwarna sama dan K5 selalu membutuhkan tepat 5 warna.',
  },

  // ================= CERTAN (Coding: Python AI/ML) =================
  {
    id: 'ce-m-1',
    courseSlug: 'certan',
    weekNumber: 4,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Fungsi evaluasi mana yang semata-mata mempertimbangkan perkiraan jarak sisa menuju sasaran tanpa memperhitungkan ongkos perjalanan yang sudah ditempuh?',
    options: [
      { id: 'a', text: 'Greedy Best-First Search: f(n) = h(n)' },
      { id: 'b', text: 'A* Search: f(n) = g(n) + h(n)' },
      { id: 'c', text: 'Uniform Cost Search: f(n) = g(n)' },
      { id: 'd', text: 'Breadth-First Search berdasarkan kedalaman pohon' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Greedy Best-First Search murni memilih simpul berdasarkan heuristik sisa f(n) = h(n).',
    explanationWhyWrong: 'UCS memakai biaya aktual g(n), sedangkan A* menjumlahkan keduanya g(n) + h(n).',
  },
  {
    id: 'ce-md-1',
    courseSlug: 'certan',
    weekNumber: 13,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'code_fill_blank',
    language: 'python',
    prompt: 'Lengkapi kondisi cabang pada fungsi aktivasi bipolar agar mengembalikan -1 ketika y_in berada di bawah -theta.',
    codeWithBlank: `def bipolar_step(y_in: float, theta: float = 0.2) -> int:
    if y_in > theta:
        return 1
    ___BLANK___
        return -1
    return 0`,
    blankLineNumber: 4,
    acceptedAnswers: [
      'if y_in < -theta:',
      'elif y_in < -theta:',
    ],
    canonicalAnswer: 'if y_in < -theta:',
    explanationWhyCorrect: 'Fungsi aktivasi bipolar simetris mengembalikan -1 ketika masukan berada di bawah batas negatif -theta.',
    explanationWhyWrong: 'Jika tanda minus pada -theta dihilangkan, seluruh nilai di bawah +theta akan salah diklasifikasikan.',
  },
  {
    id: 'ce-s-1',
    courseSlug: 'certan',
    weekNumber: 13,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'code_error_2input',
    language: 'python',
    prompt: 'Identifikasi nomor baris yang salah pada fungsi aktivasi bipolar berikut dan ketik penyebab errornya.',
    code: `def activation(y_in, theta):
    if y_in > theta:
        return 1
    elif theta <= y_in <= theta:
        return 0
    return -1`,
    correctLineNumber: 4,
    acceptedErrorReasons: [
      'hilang tanda minus',
      'kurang tanda minus pada theta',
      'seharusnya -theta',
      'batas bawah bukan -theta',
      'missing minus sign',
    ],
    canonicalErrorReason: 'hilang tanda minus pada -theta',
    fixedLineCode: '    elif -theta <= y_in <= theta:',
    explanationWhyCorrect: 'Rentang zona mati bipolar harus simetris dari -theta sampai +theta, bukan theta sampai theta.',
    explanationWhyWrong: 'Menulis theta <= y_in <= theta membuat hanya satu titik tepat (y_in == theta) yang menghasilkan 0.',
  },
  {
    id: 'ce-es-1',
    courseSlug: 'certan',
    weekNumber: 10,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'mcq_concept',
    prompt: 'Formula First-Order Logic manakah yang tepat mewakili pernyataan "Terdapat mahasiswa yang menyukai kecerdasan buatan"?',
    options: [
      { id: 'a', text: '∃x (Mahasiswa(x) ∧ SukaAI(x))' },
      { id: 'b', text: '∃x (Mahasiswa(x) => SukaAI(x))' },
      { id: 'c', text: '∀x (Mahasiswa(x) ∧ SukaAI(x))' },
      { id: 'd', text: '∃x (SukaAI(x) => z = x)' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Kuantor eksistensial selalu dipasangkan dengan konjungsi (∧) agar menuntut satu objek memenuhi kedua predikat sekaligus.',
    explanationWhyWrong: 'Implikasi bersama ∃ bernilai benar secara vacuous hanya karena ada objek bukan mahasiswa; variabel bebas z juga tidak sah.',
  },
  {
    id: 'ce-ss-1',
    courseSlug: 'certan',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'code_trace',
    language: 'python',
    inputMode: 'typed',
    prompt: 'Hitung hasil Recall yang dicetak oleh potongan kode evaluasi berikut (4 angka di belakang koma).',
    code: `tp = 1
fn = 121
recall = round(tp / (tp + fn), 4)
print(recall)`,
    acceptedAnswers: ['0.0082'],
    canonicalAnswer: '0.0082',
    explanationWhyCorrect: 'Recall = TP / (TP + FN) = 1 / 122 = 0.008196..., dibulatkan 4 angka desimal menjadi 0.0082.',
    explanationWhyWrong: 'Pastikan penyebut memakai jumlah kasus aktual positif (TP + FN = 122).',
  },

  // ================= PBO (Coding: Java & SQL) =================
  {
    id: 'pb-m-1',
    courseSlug: 'pbo',
    weekNumber: 1,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'code_error_2input',
    language: 'java',
    prompt: 'Temukan baris penyebab kegagalan kompilasi Java pada berkas Parent.java berikut dan ketik alasannya.',
    code: `// Nama file: Parent.java
public class Main {
    public static void main(String[] args) {
        System.out.println("PBO");
    }
}`,
    correctLineNumber: 2,
    acceptedErrorReasons: [
      'nama class tidak sama dengan nama file',
      'public class bukan parent',
      'mismatch class name',
      'seharusnya public class parent',
      'nama kelas salah',
    ],
    canonicalErrorReason: 'nama class tidak sama dengan nama file',
    fixedLineCode: 'public class Parent {',
    explanationWhyCorrect: 'Compiler Java mewajibkan nama public class sama persis dengan nama file .java (Parent.java harus berisi public class Parent).',
    explanationWhyWrong: 'Ketidakcocokan nama public class dan nama berkas selalu gagal dikompilasi oleh javac.',
  },
  {
    id: 'pb-md-1',
    courseSlug: 'pbo',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'code_fill_blank',
    language: 'java',
    prompt: 'Lengkapi baris kosong JDBC untuk mengikat variabel email ke placeholder pertama secara aman.',
    codeWithBlank: `String q = "SELECT * FROM users WHERE email = ?";
PreparedStatement ps = conn.prepareStatement(q);
___BLANK___
ResultSet rs = ps.executeQuery();`,
    blankLineNumber: 3,
    acceptedAnswers: [
      'ps.setString(1, email);',
      'ps.setstring(1, email);',
      'ps.setString(1,email);',
    ],
    canonicalAnswer: 'ps.setString(1, email);',
    explanationWhyCorrect: 'Placeholder JDBC dimulai dari indeks 1, sehingga ps.setString(1, email); mengikat parameter email dengan aman.',
    explanationWhyWrong: 'Indeks JDBC tidak dimulai dari 0 dan penggabungan string manual rawan SQL Injection.',
  },
  {
    id: 'pb-s-1',
    courseSlug: 'pbo',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'code_error_2input',
    language: 'java',
    prompt: 'Temukan nomor baris yang memicu celah keamanan kritis pada metode JDBC berikut dan ketik nama kerentanannya.',
    code: `public List<User> findByEmail(Connection conn, String email) throws SQLException {
    String sql = "SELECT id, name FROM users WHERE email = '" + email + "'";
    try (Statement stmt = conn.createStatement();
         ResultSet rs = stmt.executeQuery(sql)) {
        return mapRows(rs);
    }
}`,
    correctLineNumber: 2,
    acceptedErrorReasons: [
      'sql injection',
      'string concatenation sql',
      'penggabungan string sql',
      'tidak memakai preparedstatement',
    ],
    canonicalErrorReason: 'sql injection',
    fixedLineCode: '    String sql = "SELECT id, name FROM users WHERE email = ?";',
    explanationWhyCorrect: 'Menyambungkan input pengguna langsung ke teks SQL membuka celah SQL Injection. Gunakan PreparedStatement dengan placeholder ?.',
    explanationWhyWrong: 'Validasilah input dan selalu pisahkan struktur query dari nilai parameter.',
  },
  {
    id: 'pb-es-1',
    courseSlug: 'pbo',
    weekNumber: 11,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'mcq_concept',
    prompt: 'Ketika proyek Maven memakai anotasi @ParameterizedTest namun gagal mengenali simbol tersebut saat kompilasi, artefak dependensi manakah yang kurang di pom.xml?',
    options: [
      { id: 'a', text: 'org.junit.jupiter:junit-jupiter-params' },
      { id: 'b', text: 'org.junit.jupiter:junit-jupiter-only' },
      { id: 'c', text: 'org.postgresql:postgresql' },
      { id: 'd', text: 'com.google.gson:gson' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Anotasi pengujian berparameter pada JUnit 5 berada pada modul terpisah junit-jupiter-params.',
    explanationWhyWrong: 'Driver PostgreSQL dan Gson tidak menyediakan anotasi JUnit 5.',
  },
  {
    id: 'pb-ss-1',
    courseSlug: 'pbo',
    weekNumber: 9,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'code_trace',
    language: 'java',
    inputMode: 'typed',
    prompt: 'Ketik angka keluaran eksak yang dicetak oleh potongan kode Java berikut.',
    code: `int total = 72;
int parts = 2;
System.out.println(total / parts);`,
    acceptedAnswers: ['36'],
    canonicalAnswer: '36',
    explanationWhyCorrect: 'Pembagian integer 72 / 2 menghasilkan 36.',
    explanationWhyWrong: 'Periksa kembali aritmetika dasar pembagian dua bilangan bulat genap.',
  },

  // ================= SBD (Coding: PostgreSQL & PL/pgSQL) =================
  {
    id: 'sb-m-1',
    courseSlug: 'sbd',
    weekNumber: 2,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Klausa SQL manakah yang dirancang khusus untuk memfilter hasil sesudah proses pengelompokan baris oleh fungsi agregasi selesai?',
    options: [
      { id: 'a', text: 'HAVING' },
      { id: 'b', text: 'WHERE' },
      { id: 'c', text: 'ORDER BY' },
      { id: 'd', text: 'DISTINCT' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'HAVING menyaring kelompok hasil GROUP BY menggunakan predikat agregat seperti COUNT(*) > 5.',
    explanationWhyWrong: 'WHERE dijalankan sebelum pengelompokan sehingga tidak dapat memakai fungsi agregat.',
  },
  {
    id: 'sb-md-1',
    courseSlug: 'sbd',
    weekNumber: 13,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'code_fill_blank',
    language: 'sql',
    prompt: 'Ketik operator PostgreSQL untuk menguji kontainmen pasangan kunci-nilai pada kolom JSONB.',
    codeWithBlank: `SELECT id, metadata
FROM produk
WHERE metadata ___BLANK___ '{"aktif": true}'::jsonb;`,
    blankLineNumber: 3,
    acceptedAnswers: ['@>'],
    canonicalAnswer: '@>',
    explanationWhyCorrect: 'Operator @> menguji kontainmen dokumen JSONB dan dapat diakselerasi dengan indeks GIN.',
    explanationWhyWrong: 'Operator kesetaraan = menuntut seluruh dokumen identik, bukan sekadar mengandung kunci-nilai tersebut.',
  },
  {
    id: 'sb-s-1',
    courseSlug: 'sbd',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'mcq_concept',
    prompt: 'Apa perilaku keamanan default PostgreSQL tepat setelah Row-Level Security diaktifkan pada tabel namun belum ada satu pun policy yang dibuat?',
    options: [
      { id: 'a', text: 'Akses baris ditolak seluruhnya bagi role non-owner (fail-closed / default deny)' },
      { id: 'b', text: 'Seluruh baris otomatis terbuka untuk publik hingga policy ditambahkan' },
      { id: 'c', text: 'Hanya perintah DELETE yang dibatasi sementara SELECT tetap terbuka penuh' },
      { id: 'd', text: 'Tabel otomatis dihapus demi menjaga integritas' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'PostgreSQL menerapkan prinsip fail-closed sehingga non-owner tidak melihat atau mengubah baris sebelum CREATE POLICY didefinisikan.',
    explanationWhyWrong: 'Tidak ada kebijakan default yang membuka data sensitif ke publik saat RLS aktif.',
  },
  {
    id: 'sb-es-1',
    courseSlug: 'sbd',
    weekNumber: 3,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'code_trace',
    language: 'sql',
    inputMode: 'typed',
    prompt: 'Ketik angka peringkat eksak yang dikembalikan oleh DENSE_RANK() untuk skor 88.',
    code: `-- Nilai kolom skor: [95, 95, 88]
SELECT DENSE_RANK() OVER (ORDER BY skor DESC)
FROM nilai
WHERE skor = 88;`,
    acceptedAnswers: ['2'],
    canonicalAnswer: '2',
    explanationWhyCorrect: 'DENSE_RANK tidak melompati peringkat setelah dua nilai seri (1, 1, 2), sehingga skor 88 menempati peringkat 2.',
    explanationWhyWrong: 'Peringkat 3 dihasilkan oleh RANK(), bukan DENSE_RANK().',
  },
  {
    id: 'sb-ss-1',
    courseSlug: 'sbd',
    weekNumber: 10,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'code_fill_blank',
    language: 'sql',
    prompt: 'Ketik kata kunci SQL untuk memperbarui isi Materialized View tanpa memblokir pembaca aktif.',
    codeWithBlank: `-- Perbarui Materialized View tanpa memblokir query SELECT aktif:
___BLANK___ MATERIALIZED VIEW CONCURRENTLY laporan_penjualan;`,
    blankLineNumber: 2,
    acceptedAnswers: ['refresh', 'REFRESH'],
    canonicalAnswer: 'REFRESH',
    explanationWhyCorrect: 'Perintah baku PostgreSQL adalah REFRESH MATERIALIZED VIEW CONCURRENTLY (dengan syarat ada UNIQUE index).',
    explanationWhyWrong: 'Gunakan kata kunci REFRESH, bukan UPDATE maupun RELOAD.',
  },

  // ================= LOGIN (Coding Ringan: Logika + Python BAB 1) =================
  {
    id: 'lg-m-1',
    courseSlug: 'login',
    weekNumber: 4,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Jika deretan nilai kebenaran proposisi q pada tabel empat baris adalah T, F, T, F, susunan nilai negasi ¬q yang akurat adalah?',
    options: [
      { id: 'a', text: 'F, T, F, T' },
      { id: 'b', text: 'T, F, T, F' },
      { id: 'c', text: 'F, F, T, T' },
      { id: 'd', text: 'T, T, F, F' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Operator negasi membalik setiap nilai kebenaran: Benar menjadi Salah dan sebaliknya.',
    explanationWhyWrong: 'Menyalin urutan q tanpa membalik nilai melanggar definisi negasi.',
  },
  {
    id: 'lg-md-1',
    courseSlug: 'login',
    weekNumber: 1,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'code_fill_blank',
    language: 'python',
    prompt: 'Lengkapi ekspresi ekuivalensi logika untuk mengimplementasikan implikasi p -> q dalam Python.',
    codeWithBlank: `def implikasi(p: bool, q: bool) -> bool:
    return ___BLANK___`,
    blankLineNumber: 2,
    acceptedAnswers: ['(not p) or q', 'not p or q'],
    canonicalAnswer: '(not p) or q',
    explanationWhyCorrect: 'Secara ekuivalensi logika, p -> q selalu setara dengan ¬p ∨ q.',
    explanationWhyWrong: 'Implikasi hanya bernilai False saat p True dan q False; formula and tidak memenuhi sifat tersebut.',
  },
  {
    id: 'lg-s-1',
    courseSlug: 'login',
    weekNumber: 3,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'mcq_concept',
    prompt: 'Tindakan paling ringkas untuk membuktikan bahwa dua pernyataan majemuk tidak saling setara secara logis adalah?',
    options: [
      { id: 'a', text: 'Menunjukkan satu kombinasi nilai kebenaran (counterexample) yang membuat keduanya menghasilkan nilai berbeda' },
      { id: 'b', text: 'Mengganti nama variabel proposisi menjadi huruf kapital' },
      { id: 'c', text: 'Membuktikan kedua ekspresi memiliki jumlah tanda kurung berbeda' },
      { id: 'd', text: 'Mengecek apakah keduanya sama-sama bernilai benar ketika seluruh input bernilai T' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Satu baris berbeda pada tabel kebenaran sudah cukup membantah ekuivalensi logika.',
    explanationWhyWrong: 'Jumlah kurung dan satu kecocokan baris tidak dapat membuktikan maupun membantah ekuivalensi.',
  },
  {
    id: 'lg-es-1',
    courseSlug: 'login',
    weekNumber: 9,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'mcq_concept',
    prompt: 'Pernyataan manakah yang merupakan penyangkalan tepat dari kalimat "Seluruh peserta ujian berhasil lulus"?',
    options: [
      { id: 'a', text: 'Terdapat minimal satu peserta ujian yang tidak berhasil lulus' },
      { id: 'b', text: 'Tidak ada satu pun peserta ujian yang berhasil lulus' },
      { id: 'c', text: 'Semua peserta ujian mengulang mata kuliah' },
      { id: 'd', text: 'Sebagian besar peserta ujian memperoleh nilai terbaik' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Negasi kuantor universal ¬∀x P(x) setara dengan ∃x ¬P(x).',
    explanationWhyWrong: 'Menyangkal "semua lulus" tidak berarti "tidak ada yang lulus"; cukup satu pengecualian.',
  },
  {
    id: 'lg-ss-1',
    courseSlug: 'login',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'mcq_concept',
    prompt: 'Pasangan gerbang logika manakah yang masing-masing bersifat functionally complete untuk merakit seluruh fungsi Boolean lainnya?',
    options: [
      { id: 'a', text: 'NAND dan NOR' },
      { id: 'b', text: 'AND dan OR tanpa NOT' },
      { id: 'c', text: 'XOR dan XNOR saja' },
      { id: 'd', text: 'Buffer dan Inverter' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Hanya dengan NAND (atau hanya dengan NOR), kita dapat membentuk NOT, AND, dan OR.',
    explanationWhyWrong: 'AND/OR saja tidak mampu merealisasikan operasi negasi.',
  },

  // ================= JARKOM (Non-Coding) =================
  {
    id: 'jk-m-1',
    courseSlug: 'jarkom',
    weekNumber: 3,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Pada proses enkapsulasi model OSI, sebutan unit data pada lapisan Network (L3) dan Data Link (L2) secara berurutan adalah?',
    options: [
      { id: 'a', text: 'Packet lalu Frame' },
      { id: 'b', text: 'Frame lalu Segment' },
      { id: 'c', text: 'Segment lalu Bit' },
      { id: 'd', text: 'Packet lalu Segment' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Urutan PDU dari atas ke bawah adalah Data, Segment (L4), Packet (L3), Frame (L2), dan Bits (L1).',
    explanationWhyWrong: 'Segment berada di L4 dan Frame berada di L2 di bawah Packet.',
  },
  {
    id: 'jk-md-1',
    courseSlug: 'jarkom',
    weekNumber: 11,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'mcq_concept',
    prompt: 'Konversi bilangan desimal 168 ke bentuk oktet biner 8-bit yang akurat adalah?',
    options: [
      { id: 'a', text: '10101000' },
      { id: 'b', text: '10100000' },
      { id: 'c', text: '11001000' },
      { id: 'd', text: '10110000' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: '128 + 32 + 8 = 168 sehingga bit aktif berada pada posisi 128, 32, dan 8 (10101000).',
    explanationWhyWrong: '10100000 bernilai 160, bukan 168.',
  },
  {
    id: 'jk-s-1',
    courseSlug: 'jarkom',
    weekNumber: 10,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'mcq_concept',
    prompt: 'Mekanisme apakah yang mengambil alih fungsi resolusi alamat milik ARP pada arsitektur jaringan IPv6?',
    options: [
      { id: 'a', text: 'ICMPv6 Neighbor Discovery Protocol (NDP)' },
      { id: 'b', text: 'Broadcast ARP versi 6' },
      { id: 'c', text: 'Reverse DNS Lookup' },
      { id: 'd', text: 'DHCPv6 Lease Broadcast' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'IPv6 meniadakan broadcast dan menggunakan pesan multicast Neighbor Solicitation/Advertisement dari ICMPv6 NDP.',
    explanationWhyWrong: 'IPv6 tidak menggunakan ARP maupun alamat broadcast.',
  },
  {
    id: 'jk-es-1',
    courseSlug: 'jarkom',
    weekNumber: 15,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'mcq_concept',
    prompt: 'Untuk alamat host 172.16.10.33/27, pasangan network address dan broadcast address yang akurat adalah?',
    options: [
      { id: 'a', text: 'Network 172.16.10.32 dan Broadcast 172.16.10.63' },
      { id: 'b', text: 'Network 172.16.10.32 dan Broadcast 172.16.10.33' },
      { id: 'c', text: 'Network 172.16.10.0 dan Broadcast 172.16.10.63' },
      { id: 'd', text: 'Network 172.16.10.32 dan Broadcast 172.16.10.95' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Prefix /27 memiliki ukuran blok 32 sehingga blok untuk .33 dimulai di .32 dan berakhir di .63 (host valid .33-.62).',
    explanationWhyWrong: 'Alamat .33 merupakan host valid pertama, bukan broadcast.',
  },
  {
    id: 'jk-ss-1',
    courseSlug: 'jarkom',
    weekNumber: 13,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'mcq_concept',
    prompt: 'Apabila frame Ethernet memiliki MTU 1500 byte dan paket membawa header IPv4 20 byte serta header TCP 20 byte tanpa opsi tambahan, ukuran payload segmen maksimum (MSS) adalah?',
    options: [
      { id: 'a', text: '1460 byte' },
      { id: 'b', text: '1440 byte' },
      { id: 'c', text: '1480 byte' },
      { id: 'd', text: '1500 byte' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'MSS = 1500 - 20 (IPv4) - 20 (TCP) = 1460 byte.',
    explanationWhyWrong: '1440 byte hanya terjadi jika total header membengkak menjadi 60 byte.',
  },

  // ================= PAP (Non-Coding) =================
  {
    id: 'pa-m-1',
    courseSlug: 'pap',
    weekNumber: 1,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Pernyataan manakah yang tepat membedakan antarmuka pengguna (UI) dari pengalaman pengguna (UX)?',
    options: [
      { id: 'a', text: 'UI mengatur elemen visual dan kontrol interaksi, sedangkan UX mencakup keseluruhan alur kenyamanan saat pengguna mencapai tujuannya' },
      { id: 'b', text: 'UX hanya berkaitan dengan pemilihan palet warna tanpa menyentuh alur tugas' },
      { id: 'c', text: 'UI dan UX adalah dua istilah identik tanpa perbedaan ruang lingkup' },
      { id: 'd', text: 'UI hanya ada pada perangkat desktop sementara UX hanya untuk aplikasi mobile' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'UI merupakan lapisan visual-interaktif yang berada di dalam cakupan luas pengalaman pengguna (UX).',
    explanationWhyWrong: 'Pemilihan warna hanya sebagian kecil dari UI dan tidak mewakili keseluruhan alur UX.',
  },
  {
    id: 'pa-md-1',
    courseSlug: 'pap',
    weekNumber: 6,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'mcq_concept',
    prompt: 'Pada inspeksi Heuristic Evaluation skala Nielsen, peringkat tingkat keparahan 4 bermakna?',
    options: [
      { id: 'a', text: 'Usability catastrophe yang mendesak untuk diperbaiki sebelum produk dirilis' },
      { id: 'b', text: 'Masalah kosmetik yang bisa diabaikan selamanya' },
      { id: 'c', text: 'Bukan masalah usability sama sekali' },
      { id: 'd', text: 'Hanya variasi preferensi estetika pengembang' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Skala 4 menunjukkan hambatan kritis yang wajib diperbaiki sebelum rilis.',
    explanationWhyWrong: 'Kosmetik adalah skala 1 dan bukan masalah adalah skala 0.',
  },
  {
    id: 'pa-s-1',
    courseSlug: 'pap',
    weekNumber: 3,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'mcq_concept',
    prompt: 'Mengapa menyediakan tombol "pilih semua gejala sekaligus" pada aplikasi pencatatan penyakit anak dinilai keliru dari perspektif desain UI/UX?',
    options: [
      { id: 'a', text: 'Mengorbankan prinsip Safety karena berisiko menghasilkan pencatatan klinis keliru' },
      { id: 'b', text: 'Menurunkan kecepatan animasi transisi tombol' },
      { id: 'c', text: 'Membuat tampilan aplikasi menjadi tidak monokrom' },
      { id: 'd', text: 'Mengharuskan database menyimpan file gambar tambahan' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Pada domain kesehatan, akurasi dan keselamatan (Safety) pencatatan klinis selalu diprioritaskan di atas pintasan klik.',
    explanationWhyWrong: 'Masalah utamanya adalah keselamatan data pasien, bukan sekadar estetika atau animasi.',
  },
  {
    id: 'pa-es-1',
    courseSlug: 'pap',
    weekNumber: 13,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'mcq_concept',
    prompt: 'Jika jumlah skor kontribusi seluruh 10 butir kuesioner System Usability Scale (SUS) bernilai 30, berapa nilai akhir SUS yang dilaporkan?',
    options: [
      { id: 'a', text: '75' },
      { id: 'b', text: '60' },
      { id: 'c', text: '30' },
      { id: 'd', text: '85' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Rumus akhir SUS mengalikan total kontribusi 10 item dengan 2,5 sehingga 30 * 2,5 = 75.',
    explanationWhyWrong: 'Rentang akhir SUS selalu berada pada skala 0-100 melalui faktor pengali 2,5.',
  },
  {
    id: 'pa-ss-1',
    courseSlug: 'pap',
    weekNumber: 11,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'mcq_concept',
    prompt: 'Batas rasio kontras minimal WCAG AA untuk teks normal dan ukuran target sentuh minimum pada antarmuka mobile adalah?',
    options: [
      { id: 'a', text: '4,5:1 dan minimal 44x44px' },
      { id: 'b', text: '2,0:1 dan minimal 24x24px' },
      { id: 'c', text: '3,0:1 untuk teks kecil dan 16x16px' },
      { id: 'd', text: 'Tidak ada batas minimal bila memakai efek kaca buram' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'WCAG AA menetapkan kontras 4,5:1 bagi teks normal dan standar ergonomi sentuh >= 44x44px.',
    explanationWhyWrong: 'Efek kaca tetap wajib mempertahankan kontras teks minimal 4,5:1.',
  },

  // ================= ING II (Non-Coding) =================
  {
    id: 'in-m-1',
    courseSlug: 'ing-ii',
    weekNumber: 1,
    moduleType: 'teori',
    difficulty: 'mudah',
    kind: 'mcq_concept',
    prompt: 'Urutan komponen baku dalam format artikel ilmiah IMRaD yang tepat adalah?',
    options: [
      { id: 'a', text: 'Introduction, Methods, Results, and Discussion' },
      { id: 'b', text: 'Ideas, Marketing, Review, and Design' },
      { id: 'c', text: 'Index, Models, References, and Data' },
      { id: 'd', text: 'Introduction, Motivation, Results, and Draft' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'IMRaD merupakan kerangka ilmiah standar: pendahuluan, metode, hasil temuan, dan pembahasan.',
    explanationWhyWrong: 'Pilihan lain tidak mencerminkan struktur artikel penelitian baku.',
  },
  {
    id: 'in-md-1',
    courseSlug: 'ing-ii',
    weekNumber: 5,
    moduleType: 'teori',
    difficulty: 'sedang',
    kind: 'mcq_concept',
    prompt: 'Pilih perbaikan gramatikal paling tepat untuk kalimat ilmiah: "Response latency decreased (significant / significantly) after caching."',
    options: [
      { id: 'a', text: 'significantly (karena memodifikasi kata kerja decreased)' },
      { id: 'b', text: 'significant (karena harus diletakkan sesudah setiap kata benda)' },
      { id: 'c', text: 'significance (bentuk kata benda untuk mengganti kata kerja)' },
      { id: 'd', text: 'signify (bentuk kata kerja dasar)' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Kata kerja "decreased" membutuhkan keterangan cara (adverb) yaitu "significantly".',
    explanationWhyWrong: 'Adjective memodifikasi kata benda, bukan kata kerja tindakan.',
  },
  {
    id: 'in-s-1',
    courseSlug: 'ing-ii',
    weekNumber: 9,
    moduleType: 'teori',
    difficulty: 'susah',
    kind: 'mcq_concept',
    prompt: 'Mengapa menukar beberapa kata dengan sinonim saja masih dianggap belum memenuhi standar parafrase akademik?',
    options: [
      { id: 'a', text: 'Struktur kalimat asli tetap disalin sehingga berisiko patchwriting dan tetap harus merujuk sumber primer yang akurat' },
      { id: 'b', text: 'Sinonim selalu membuat artikel menjadi terlalu pendek' },
      { id: 'c', text: 'Bahasa Inggris ilmiah melarang penggunaan sinonim sama sekali' },
      { id: 'd', text: 'Parafrase hanya boleh dilakukan tanpa mencantumkan sitasi' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Parafrase sejati merumuskan ulang struktur dan sintesis ide sembari tetap menyertakan sitasi sumber primer yang benar.',
    explanationWhyWrong: 'Sitasi wajib tetap dicantumkan meskipun seluruh struktur kalimat sudah ditulis ulang.',
  },
  {
    id: 'in-es-1',
    courseSlug: 'ing-ii',
    weekNumber: 12,
    moduleType: 'teori',
    difficulty: 'extra_susah',
    kind: 'mcq_concept',
    prompt: 'Aturan struktural manakah yang benar ketika menulis bagian Conclusion sebuah paper penelitian?',
    options: [
      { id: 'a', text: 'Merangkum jawaban pertanyaan riset tanpa memperkenalkan data atau temuan statistik baru' },
      { id: 'b', text: 'Menambahkan tabel eksperimen baru yang belum pernah dibahas di Results' },
      { id: 'c', text: 'Mengubah hasil penelitian agar terlihat selalu sempurna tanpa keterbatasan' },
      { id: 'd', text: 'Menyalin seluruh daftar pustaka ke dalam paragraf penutup' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Conclusion bertugas menyintesis temuan yang sudah disajikan di Results/Discussion tanpa memunculkan data baru.',
    explanationWhyWrong: 'Seluruh bukti kuantitatif baru wajib dilaporkan lebih dulu pada Results.',
  },
  {
    id: 'in-ss-1',
    courseSlug: 'ing-ii',
    weekNumber: 6,
    moduleType: 'teori',
    difficulty: 'super_susah',
    kind: 'mcq_concept',
    prompt: 'Tindakan paling etis dalam mengelola daftar pustaka dan sitasi ilmiah sebelum publikasi adalah?',
    options: [
      { id: 'a', text: 'Memverifikasi keberadaan sumber primer, kesesuaian klaim kutipan, kelengkapan metadata, dan meniadakan tautan pelacak maupun referensi fiktif' },
      { id: 'b', text: 'Menggunakan nama penulis placeholder agar format IEEE tampak penuh' },
      { id: 'c', text: 'Menyalin tautan dari ringkasan sekunder tanpa membuka paper aslinya' },
      { id: 'd', text: 'Menghapus tahun terbit agar kutipan selalu terlihat mutakhir' },
    ],
    correctOptionId: 'a',
    explanationWhyCorrect: 'Integritas akademik mewajibkan setiap referensi terverifikasi nyata dan diatribusikan secara akurat ke sumber primer.',
    explanationWhyWrong: 'Referensi placeholder maupun atribusi yang tidak dicek merusak validitas ilmiah.',
  },
];

export function selectQuizQuestions(
  scope: QuizScope,
  courseSlug: string | 'all',
  weekNumber: number | null,
  difficulty: QuizDifficulty,
): QuizQuestion[] {
  let pool = QUIZ_BANK.filter((q) => {
    if (scope === 'semester') {
      return courseSlug === 'all' ? true : q.courseSlug === courseSlug;
    }
    if (scope === 'week') {
      return q.courseSlug === courseSlug && (weekNumber ? q.weekNumber === weekNumber : true);
    }
    return q.courseSlug === courseSlug;
  });

  if (pool.length === 0) {
    pool = QUIZ_BANK.filter((q) => courseSlug === 'all' || q.courseSlug === courseSlug);
  }
  if (pool.length === 0) {
    pool = [...QUIZ_BANK];
  }

  // Prioritize exact difficulty match first, then append remaining course questions for rich practice
  const exact = pool.filter((q) => q.difficulty === difficulty);
  const rest = pool.filter((q) => q.difficulty !== difficulty);
  const ordered = [...exact, ...rest];

  // For semester-wide exams across all courses, return up to 12 diverse items
  if (scope === 'semester' && courseSlug === 'all') {
    return ordered.slice(0, 12);
  }

  // Guarantee at least 3-5 questions per session
  const minWanted = Math.min(5, ordered.length);
  return ordered.slice(0, Math.max(minWanted, exact.length));
}

export function getQuestionsByIds(ids: string[]): QuizQuestion[] {
  const byId = new Map(QUIZ_BANK.map((q) => [q.id, q]));
  return ids.map((id) => byId.get(id)).filter((q): q is QuizQuestion => Boolean(q));
}
