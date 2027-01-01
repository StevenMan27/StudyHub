import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..');
const MANIFEST_PATH = path.join(ROOT, 'apps', 'web', 'src', 'data', 'downloads.manifest.json');
const OUT_PATH = path.join(ROOT, 'apps', 'web', 'public', 'search-index.json');

const COURSES = [
  { slug: 'alstrudat', acronym: 'ALSTRUDAT', title: 'Algoritma dan Struktur Data', topics: ['Pointer', 'Struct', 'ADT jam.h', 'Stack', 'Circular Queue', 'Linked List', 'Rekursi', 'Sorting', 'Quicksort', 'Divide and Conquer', 'Backtracking', 'Tree', 'BST', 'Graph BFS DFS'], weeks: [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15] },
  { slug: 'certan', acronym: 'CERTAN', title: 'Pengenalan Kecerdasan Buatan', topics: ['Intelligent Agents', 'PEAS', 'BFS DFS UCS', 'Greedy Best-First', 'A*', 'Simulated Annealing', 'Minimax', 'Alpha-Beta', 'CSP', 'Bayes', 'First-Order Logic', 'Confusion Matrix', 'Perceptron', 'Backpropagation', 'Iris'], weeks: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15] },
  { slug: 'ing-ii', acronym: 'ING II', title: 'Bahasa Inggris II', topics: ['IMRaD', 'Academic Writing', 'Hedging', 'Topic Sentence', 'Research Gap', 'Literature Review', 'Theoretical Framework', 'Methods', 'Paraphrasing', 'Results', 'Discussion', 'Abstract', 'Survey Report', 'Presentation'], weeks: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15] },
  { slug: 'jarkom', acronym: 'JARKOM', title: 'Jaringan Komputer', topics: ['OSI', 'TCP/IP', 'Cisco IOS', 'Physical Layer', 'Ethernet', 'MAC', 'IPv4', 'IPv6', 'Neighbor Discovery', 'ARP', 'ICMP', 'TCP UDP', 'Application Layer', 'VLSM', 'Subnetting', 'Packet Tracer'], weeks: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15] },
  { slug: 'login', acronym: 'LOGIN', title: 'Logika Informatika', topics: ['Proposisi', 'Python Logika', 'Tabel Kebenaran', 'Operator Logika', 'Ekuivalensi', 'De Morgan', 'Tautologi', 'Kontradiksi', 'Inferensi', 'Modus Ponens', 'Modus Tollens', 'Kuantor Predikat', 'Aljabar Boolean', 'Gerbang Logika'], weeks: [1, 2, 3, 4, 5, 9, 10, 11, 12] },
  { slug: 'pap', acronym: 'PAP', title: 'Perancangan Antarmuka Pengguna', topics: ['UI UX', 'Learnability', 'Efficiency', 'Safety', 'UCD', 'Heuristic Evaluation', 'Wireframe', 'Prototipe', 'Generasi Sehat', 'Usability Testing', 'SUS', 'Micro-interaction'], weeks: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15] },
  { slug: 'pbo', acronym: 'PBO', title: 'Pemrograman Berorientasi Objek', topics: ['Java OOP', 'Parent.java', 'Enkapsulasi', 'Inheritance', 'Polimorfisme', 'Interface', 'Generics', 'Exception', 'SOLID', 'JUnit 5', 'JDBC', 'PreparedStatement', 'SQL Injection', 'DAO', 'MVC', 'Spring Boot'], weeks: [1, 2, 3, 4, 5, 7, 9, 10, 11, 12, 13, 14, 15] },
  { slug: 'sbd', acronym: 'SBD', title: 'Sistem Basis Data', topics: ['PostgreSQL 18', 'JOIN', 'Subquery', 'CTE', 'Window Function', 'View', 'Materialized View', 'B-Tree Index', 'EXPLAIN ANALYZE', 'Backup Restore', 'MVCC', 'Locking', 'Deadlock', 'Isolation Level', 'PL/pgSQL', 'Trigger', 'RLS', 'JSONB', 'GIN Index'], weeks: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15] },
];

const index = [];

for (const c of COURSES) {
  index.push({
    id: `course-${c.slug}`,
    kind: 'course',
    courseSlug: c.slug,
    courseAcronym: c.acronym,
    weekNumber: null,
    title: `${c.acronym} - ${c.title}`,
    subtitle: `${c.weeks.length}/16 minggu aktif`,
    keywords: c.topics,
    route: `/courses/${c.slug}`,
  });

  index.push({
    id: `quiz-${c.slug}`,
    kind: 'quiz',
    courseSlug: c.slug,
    courseAcronym: c.acronym,
    weekNumber: null,
    title: `Kuis ${c.acronym} (5 Level)`,
    subtitle: 'Ujian Per Mata Kuliah / Per Week / Per Semester',
    keywords: [...c.topics, 'kuis', 'latihan', 'ujian'],
    route: `/quiz?course=${c.slug}`,
  });

  for (const w of c.weeks) {
    index.push({
      id: `mod-${c.slug}-w${w}`,
      kind: 'module',
      courseSlug: c.slug,
      courseAcronym: c.acronym,
      weekNumber: w,
      moduleType: 'teori',
      title: `${c.acronym} Week ${w}`,
      subtitle: 'Baca Teori, Arahan Praktikum & Unduh Modul',
      keywords: [...c.topics, `week ${w}`, `w${w}`, 'teori', 'praktikum'],
      route: `/courses/${c.slug}/week/${w}/teori`,
    });
  }
}

if (fs.existsSync(MANIFEST_PATH)) {
  const downloads = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  for (const d of downloads.slice(0, 180)) {
    index.push({
      id: `dl-${d.id}`,
      kind: 'download',
      courseSlug: d.courseSlug,
      courseAcronym: d.courseSlug.toUpperCase(),
      weekNumber: d.weekNumber,
      moduleType: d.moduleType,
      title: d.displayName,
      subtitle: `Unduhan ${d.extension.replace('.', '').toUpperCase()} (${d.moduleType})`,
      keywords: [d.displayName, d.extension, d.courseSlug, `week ${d.weekNumber}`],
      route: `/downloads?q=${encodeURIComponent(d.displayName)}`,
    });
  }
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(index) + '\n', 'utf8');
console.log(`Built search-index.json with ${index.length} searchable entries.`);
