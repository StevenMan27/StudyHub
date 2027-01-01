import { buildCourseDetail, type CuratedWeekSeed } from './buildWeekSlots';

const SEEDS: CuratedWeekSeed[] = [
  {
    weekNumber: 1,
    title: 'Pointer & Dasar Manajemen Memori (C)',
    summary: 'Memahami alamat memori, operator referensi (&) dan dereferensi (*), serta manipulasi nilai melalui pointer dalam bahasa C.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Membedakan variabel nilai dan pointer alamat memori.', 'Menggunakan operator & dan * secara aman tanpa dereferensi NULL.'],
    analogy: 'Pointer bekerja seperti kartu catatan berisi nomor loker: nilai aslinya tersimpan di loker, sementara pointer menyimpan alamat loker tersebut.',
    conceptParagraphs: [
      'Dalam bahasa C, setiap variabel menempati blok alamat memori tertentu. Pointer menyimpan alamat tersebut agar fungsi dapat memodifikasi data asli secara langsung (pass-by-reference) tanpa menyalin struktur besar.',
      'Sebelum mengakses isi pointer dengan operator *, pastikan pointer sudah diinisialisasi ke alamat yang valid atau diperiksa terhadap NULL untuk mencegah segmentation fault.',
    ],
    codeBlock: {
      language: 'c',
      filename: 'swap_pointer.c',
      code: `#include <stdio.h>

void swap(int *a, int *b) {
  if (a == NULL || b == NULL) return;
  int temp = *a;
  *a = *b;
  *b = temp;
}`,
    },
    workedQuestion: 'Jika x = 10 dan y = 25 lalu dipanggil swap(&x, &y), berapa nilai x dan y setelah fungsi selesai?',
    workedSteps: ['temp menyimpan nilai *a (10).', '*a diperbarui menjadi nilai *b (25), sehingga x = 25.', '*b diperbarui menjadi temp (10), sehingga y = 10.'],
    workedAnswer: 'x = 25, y = 10',
    workedExplanation: 'Alamat memori x dan y dikirim langsung sehingga perubahan melalui dereferensi *a dan *b memengaruhi variabel pemanggil.',
    practicePrereqs: ['Compiler GCC / MinGW', 'Editor kode (VS Code / Code::Blocks)'],
    practiceSteps: [
      { title: 'Kompilasi program pointer dasar', instruction: 'Buat file pointer_demo.c lalu aktifkan peringatan compiler.', command: { language: 'bash', code: 'gcc -Wall -Wextra pointer_demo.c -o pointer_demo' }, expectedOutput: 'Kompilasi sukses tanpa warning atau error.' },
      { title: 'Uji swap dan verifikasi alamat', instruction: 'Cetak nilai dan alamat (&x, &y) sebelum serta sesudah pemanggilan swap.' },
    ],
    checklist: ['Menyiapkan compiler GCC', 'Menguji fungsi swap dengan pointer', 'Memastikan tidak ada dereferensi NULL', 'Mendokumentasikan keluaran program'],
  },
  {
    weekNumber: 2,
    title: 'Struct, Array of Struct & Dinamisasi Memori',
    summary: 'Mengelompokkan atribut berbeda tipe ke dalam struct serta mengelola alokasi memori dinamis dengan malloc dan free.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Merancang struct untuk entitas akademik.', 'Memastikan setiap malloc dipasangkan dengan free.'],
    analogy: 'Struct mirip formulir data satu mahasiswa yang menggabungkan nama, NIM, dan IPK dalam satu bundel.',
    conceptParagraphs: [
      'Struct membentuk tipe data komposit sehingga atribut yang saling terkait dapat dikelola sebagai satu unit utuh.',
      'Untuk koleksi dinamis, gunakan malloc/calloc sesuai kebutuhan dan selalu bebaskan dengan free setelah selesai agar tidak terjadi memory leak.',
    ],
    codeBlock: {
      language: 'c',
      filename: 'mahasiswa.c',
      code: `typedef struct {
  int nim;
  float ipk;
} Mahasiswa;

void updateIpk(Mahasiswa *m, float nilai) {
  if (m != NULL && nilai >= 0.0f && nilai <= 4.0f) {
    m->ipk = nilai;
  }
}`,
    },
    workedQuestion: 'Operator apa yang digunakan untuk mengakses field ipk melalui pointer Mahasiswa *m?',
    workedSteps: ['Untuk variabel struct biasa digunakan titik (m.ipk).', 'Untuk pointer ke struct digunakan panah (m->ipk) yang setara dengan (*m).ipk.'],
    workedAnswer: 'm->ipk (atau (*m).ipk)',
    workedExplanation: 'Operator panah -> melakukan dereferensi pointer sekaligus mengakses anggota struct secara ringkas dan jelas.',
  },
  {
    weekNumber: 3,
    title: 'Abstract Data Type (ADT) - jam.h',
    summary: 'Merancang kontrak spesifikasi ADT (header .h) dan implementasi (.c) dengan penanganan batas bawah waktu yang aman.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Memisahkan antarmuka ADT (jam.h) dari implementasi (jam.c).', 'Menangani modulo 24 jam termasuk nilai detik negatif pada PrevDetik(00:00:00).'],
    analogy: 'Header .h berfungsi seperti daftar menu restoran (apa yang tersedia), sedangkan file .c adalah dapur (bagaimana cara memasaknya).',
    conceptParagraphs: [
      'ADT menyembunyikan detail representasi internal dan mengekspos konstruktor, selektor, validator, dan operator transformasi.',
      'Pada konversi DetikToJAM(long N), pastikan nilai N dinormalisasi terhadap 86400 detik agar input negatif (seperti PrevDetik pada 00:00:00) tetap menghasilkan 23:59:59 dengan valid.',
    ],
    codeBlock: {
      language: 'c',
      filename: 'jam.c',
      code: `JAM DetikToJAM(long N) {
  long norm = ((N % 86400) + 86400) % 86400;
  JAM J;
  J.HH = (int)(norm / 3600);
  J.MM = (int)((norm % 3600) / 60);
  J.SS = (int)(norm % 60);
  return J;
}`,
    },
    workedQuestion: 'Apa hasil DetikToJAM(-1) dengan normalisasi modulo positif ganda?',
    workedSteps: ['(-1 % 86400) = -1.', '-1 + 86400 = 86399.', '86399 % 86400 = 86399 -> HH = 23, MM = 59, SS = 59.'],
    workedAnswer: '23:59:59',
    workedExplanation: 'Normalisasi ((N % 86400) + 86400) % 86400 menjamin hasil selalu berada pada rentang valid 0..86399 detik.',
  },
  {
    weekNumber: 4,
    title: 'Stack (LIFO) & Aplikasi Evaluasi Ekspresi',
    summary: 'Struktur data tumpukan Last-In First-Out dengan operasi push, pop, peek, serta validasi overflow dan underflow.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Mengimplementasikan Stack berbasis array.', 'Memeriksa isEmpty dan isFull sebelum pop/push.'],
    analogy: 'Tumpukan piring di kantin: piring terakhir yang ditaruh di atas adalah piring pertama yang diambil.',
    conceptParagraphs: [
      'Stack hanya membuka akses pada satu ujung bernama top. Nilai awal top = -1 untuk menandakan tumpukan kosong.',
      'Push menambah elemen setelah memastikan top < MAX - 1; pop mengambil elemen setelah memastikan top >= 0.',
    ],
    katexBlocks: ['\\text{push}, \\text{pop}, \\text{peek} = O(1)'],
    workedQuestion: 'Urutan push(10), push(20), pop(), push(30), peek() menghasilkan nilai apa?',
    workedSteps: ['Stack: [10] -> [10, 20].', 'pop() mengeluarkan 20 -> [10].', 'push(30) -> [10, 30]. peek() membaca elemen teratas.'],
    workedAnswer: '30',
    workedExplanation: 'Operasi LIFO membuat elemen terakhir yang dimasukkan (30) berada di posisi top.',
  },
  {
    weekNumber: 5,
    title: 'Queue & Circular Queue (FIFO)',
    summary: 'Antrean First-In First-Out dan perbaikan Circular Queue memakai aritmetika modulo untuk mencegah pemborosan slot array.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Membedakan kondisi kosong dan penuh pada Circular Queue.', 'Menghitung indeks next dengan (idx + 1) % CAP.'],
    analogy: 'Circular Queue mirip lintasan bundar: setelah mencapai ujung terakhir, penunjuk berputar kembali ke indeks 0 bila slot depan sudah kosong.',
    conceptParagraphs: [
      'Berbeda dari linear queue yang cepat penuh semu, Circular Queue memanfaatkan kembali slot kosong di awal array.',
      'Pada desain counter size: antrean kosong saat count == 0 dan penuh saat count == CAP (menghilangkan ambiguitas head == tail).',
    ],
    codeBlock: {
      language: 'c',
      filename: 'circular_queue.c',
      code: `int isEmpty(CircularQueue *q) { return q->count == 0; }
int isFull(CircularQueue *q)  { return q->count == CAP; }

void enqueue(CircularQueue *q, int val) {
  if (isFull(q)) return;
  q->tail = (q->tail + 1) % CAP;
  q->data[q->tail] = val;
  q->count++;
}`,
    },
    workedQuestion: 'Dengan CAP = 5, head = 0, tail = 4, dan count = 5, lalu dilakukan 1 dequeue dan 1 enqueue, di indeks mana tail baru berada?',
    workedSteps: ['dequeue menggeser head ke (0 + 1) % 5 = 1 dan count menjadi 4.', 'enqueue menghitung tail = (4 + 1) % 5 = 0 dan count menjadi 5.'],
    workedAnswer: 'Indeks 0',
    workedExplanation: 'Operator modulo mengembalikan tail ke slot awal yang baru saja dikosongkan tanpa memindah elemen lain.',
  },
  {
    weekNumber: 6,
    title: 'Singly Linked List & Manajemen Node Dinamis',
    summary: 'Konstruksi simpul berantai dinamis (insertFirst, insertLast, deleteValue) dengan traversal pointer yang aman.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Mengelola penyisipan dan penghapusan node pada kepala, tengah, dan ekor list.'],
    analogy: 'Seperti rangkaian gerbong kereta: setiap gerbong hanya perlu tahu gerbong mana yang ada tepat di belakangnya.',
    conceptParagraphs: [
      'Linked List mengatasi batas ukuran statis array dengan mengalokasikan node satu per satu di heap.',
      'Saat menghapus node, sambungkan ulang pointer pendahulu ke node->next sebelum memanggil free(node) agar tidak memicu dangling pointer.',
    ],
    workedQuestion: 'Berapa kompleksitas waktu menyisipkan elemen di awal Linked List (insertFirst)?',
    workedSteps: ['Buat node baru, arahkan newNode->next = head, lalu perbarui head = newNode.'],
    workedAnswer: 'O(1)',
    workedExplanation: 'Tidak ada pergeseran elemen seperti pada array, cukup dua penugasan pointer.',
  },
  {
    weekNumber: 9,
    title: 'Praktikum Rekursi & Pemecahan Masalah Python',
    summary: 'Latihan mendefinisikan base case dan langkah rekursif secara tepat pada bahasa Python.',
    hasTheory: false,
    hasPractice: true,
    objectives: ['Menuliskan fungsi rekursif dengan terminasi pasti.'],
    analogy: 'Rekursi seperti membuka boneka Matryoshka sampai menemukan boneka terkecil yang tidak bisa dibuka lagi (base case).',
    conceptParagraphs: ['Setiap pemanggilan rekursif wajib memperkecil ukuran masalah menuju base case agar terhindar dari stack overflow.'],
    workedQuestion: 'Hitung nilai faktorial(5) secara rekursif.',
    workedSteps: ['5 * 4 * 3 * 2 * 1 = 120.'],
    workedAnswer: '120',
    workedExplanation: 'Base case 0! = 1! = 1 menghentikan rantai perkalian rekursif.',
  },
  {
    weekNumber: 10,
    title: 'Kompleksitas Waktu, Iterasi & Rekursi',
    summary: 'Analisis notasi asimtotik Big-O, terminasi loop bersarang yang benar, serta perhitungan faktorial akurat.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Menghindari bug increment variabel loop yang salah.', 'Menganalisis kompleksitas O(n), O(n log n), dan O(n^2).'],
    analogy: 'Big-O mengukur laju kenaikan waktu kerja saat ukuran data dilipatgandakan, bukan sekadar hitungan detik di satu laptop.',
    conceptParagraphs: [
      'Pastikan loop bersarang menggunakan indeks increment milik variabel loop masing-masing (loop k harus menaikkan k, bukan i) untuk menghindari infinite loop.',
      'Nilai faktorial yang benar: 8! = 40.320 (sedangkan 362.880 adalah 9!).',
    ],
    codeBlock: {
      language: 'python',
      filename: 'loop_complexity.py',
      code: `def pair_count(arr: list[int]) -> int:
    total = 0
    for i in range(len(arr)):
        k = i + 1
        while k < len(arr):
            total += 1
            k += 1
    return total`,
    },
    katexBlocks: ['8! = 40{,}320, \\quad \\sum_{i=0}^{n-1}(n - 1 - i) = \\frac{n(n-1)}{2} = O(n^2)'],
    workedQuestion: 'Jika arr memiliki 5 elemen, berapa nilai pair_count(arr)?',
    workedSteps: ['Jumlah pasangan unik = n(n - 1) / 2 = 5 * 4 / 2 = 10.'],
    workedAnswer: '10',
    workedExplanation: 'Loop dalam berjalan 4 + 3 + 2 + 1 = 10 kali dan selalu berhenti karena variabel k dinaikkan di tiap iterasi.',
  },
  {
    weekNumber: 11,
    title: 'Algoritma Sorting Dasar & Stabilitas',
    summary: 'Perbandingan Bubble, Selection, dan Insertion Sort beserta karakteristik stabilitas dan kinerja best-case.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Membedakan sorting stabil dan tidak stabil.', 'Mengoptimalkan Insertion Sort untuk data hampir terurut.'],
    analogy: 'Insertion Sort mirip cara pemain kartu menyisipkan kartu baru ke posisi urut di tangan.',
    conceptParagraphs: ['Insertion Sort berjalan O(n) pada array yang sudah terurut, sedangkan Selection Sort selalu melakukan O(n^2) perbandingan.'],
    katexBlocks: ['\\text{Best Case Insertion Sort} = O(n), \\quad \\text{Worst Case} = O(n^2)'],
    workedQuestion: 'Algoritma sorting dasar mana yang stabil dan efisien untuk data yang hampir terurut?',
    workedSteps: ['Bandingkan jumlah pergeseran Insertion Sort terhadap Selection Sort.'],
    workedAnswer: 'Insertion Sort',
    workedExplanation: 'Insertion Sort hanya menggeser elemen bila diperlukan dan mempertahankan urutan relatif elemen bernilai sama.',
  },
  {
    weekNumber: 12,
    title: 'Divide and Conquer & Quicksort',
    summary: 'Pola pecah-selesaikan-gabung pada Merge Sort dan implementasi Quicksort dengan posisi loop partisi yang tepat.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Menempatkan endwhile partisi sebelum pemanggilan rekursif Quicksort.', 'Menghitung kompleksitas kasus rata-rata dan terburuk.'],
    analogy: 'Seperti menyusun buku berdasarkan satu buku patokan (pivot): lebih tipis ke kiri, lebih tebal ke kanan, lalu ulangi di tiap tumpukan.',
    conceptParagraphs: [
      'Pada Quicksort, loop partisi wajib selesai sepenuhnya (endwhile) sebelum fungsi memanggil quick_sort rekursif pada sub-array kiri dan kanan.',
      'Jika pemanggilan rekursif masuk ke dalam loop partisi, elemen array bisa tertukar berulang dan rusak.',
    ],
    codeBlock: {
      language: 'python',
      filename: 'quicksort.py',
      code: `def partition(arr: list[int], low: int, high: int) -> int:
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1

def quick_sort(arr: list[int], low: int, high: int) -> None:
    if low < high:
        p = partition(arr, low, high)
        quick_sort(arr, low, p - 1)
        quick_sort(arr, p + 1, high)`,
    },
    katexBlocks: ['T(n) = 2T(n/2) + O(n) \\implies O(n \\log n)'],
    workedQuestion: 'Telusuri partition([7, 2, 5, 1, 8, 3], 0, 5) dengan pivot akhir = 3.',
    workedSteps: ['Elemen <= 3: 2 ditukar ke indeks 0 -> [2, 7, 5, 1, 8, 3].', '1 ditukar ke indeks 1 -> [2, 1, 5, 7, 8, 3].', 'Pivot 3 ditukar ke indeks 2 -> [2, 1, 3, 7, 8, 5].'],
    workedAnswer: 'Indeks pivot = 2; array = [2, 1, 3, 7, 8, 5]',
    workedExplanation: 'Seluruh 6 elemen tetap terjaga tanpa ada nilai yang hilang dan seluruh elemen kiri <= 3 < kanan.',
  },
  {
    weekNumber: 13,
    title: 'Backtracking & Pewarnaan Graf',
    summary: 'Pencarian solusi bertahap dengan pemangkasan (pruning) dan syarat pewarnaan graf yang berlaku untuk graf umum.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Memahami prinsip backtracking pada N-Queens dan pewarnaan graf.', 'Menyadari bahwa pewarnaan simpul berlaku pada sembarang graf sederhana (tidak harus graf planar).'],
    analogy: 'Backtracking seperti menyusuri labirin dengan kapur: saat menemui jalan buntu, Anda mundur ke persimpangan terakhir dan memilih cabang lain.',
    conceptParagraphs: [
      'Pewarnaan graf bertujuan memberi warna pada setiap simpul sehingga tidak ada dua simpul bertetangga yang memiliki warna sama.',
      'Teorema empat warna memang khusus untuk graf planar, namun pewarnaan graf itu sendiri berlaku untuk seluruh graf umum.',
    ],
    workedQuestion: 'Apakah graf non-planar seperti K5 dapat diwarnai dengan pewarnaan simpul?',
    workedSteps: ['K5 memiliki 5 simpul yang saling terhubung penuh.', 'Setiap simpul harus memiliki warna berbeda -> bilangan kromatik chi(K5) = 5.'],
    workedAnswer: 'Ya, membutuhkan 5 warna',
    workedExplanation: 'Syarat planar hanya membatasi jumlah warna maksimum menjadi 4, bukan membatasi graf mana yang boleh diwarnai.',
  },
  {
    weekNumber: 14,
    title: 'Tree & Binary Search Tree (BST)',
    summary: 'Struktur hierarki pohon biner serta penelusuran preorder, inorder, dan postorder.',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Menelusuri BST secara inorder untuk menghasilkan urutan menaik.'],
    analogy: 'Silsilah organisasi: setiap atasan (parent) membawahi beberapa bawahan (child) tanpa membentuk siklus.',
    conceptParagraphs: ['Pada Binary Search Tree, seluruh kunci sub-pohon kiri lebih kecil dari akar dan seluruh kunci sub-pohon kanan lebih besar dari akar.'],
    katexBlocks: ['\\text{Search BST seimbang} = O(\\log n)'],
    workedQuestion: 'Traversal mana pada BST yang selalu menghasilkan elemen terurut menaik?',
    workedSteps: ['Kunjungi sub-pohon kiri, lalu akar, lalu sub-pohon kanan.'],
    workedAnswer: 'Inorder Traversal',
    workedExplanation: 'Karena sifat urutan BST (kiri < akar < kanan), kunjungan L-R-N selalu terurut.',
  },
  {
    weekNumber: 15,
    title: 'Graph Representation, BFS & DFS',
    summary: 'Adjacency list vs matrix, penelusuran Breadth-First Search (Queue) dan Depth-First Search (Stack/Rekursi).',
    hasTheory: true,
    hasPractice: true,
    objectives: ['Menggunakan BFS untuk lintasan terpendek pada graf tak berbobot.'],
    analogy: 'BFS menyebar seperti riak air di kolam (per lapis jarak), sedangkan DFS menyelami satu lorong sampai ujung sebelum kembali.',
    conceptParagraphs: ['Selalu catat simpul yang sudah dikunjungi (visited set) agar traversal pada graf bersiklus tidak terjebak loop tak terbatas.'],
    katexBlocks: ['\\text{Waktu BFS/DFS (Adj. List)} = O(V + E)'],
    workedQuestion: 'Struktur data inti yang membedakan BFS dari DFS iteratif?',
    workedSteps: ['BFS memproses tetangga terdekat terlebih dahulu (FIFO).', 'DFS mendalami cabang terbaru terlebih dahulu (LIFO).'],
    workedAnswer: 'BFS menggunakan Queue, DFS menggunakan Stack',
    workedExplanation: 'Urutan pemrosesan antrean vs tumpukan secara langsung menentukan bentuk pohon penelusuran.',
  },
];

export default buildCourseDetail('alstrudat', SEEDS);
