import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSES } from '../apps/web/src/data/courses.registry.ts';
import { QUIZ_BANK } from '../apps/web/src/data/quizzes/quizBank.ts';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, '../apps/api/src/db/seed-data.json');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  JSON.stringify({ courses: COURSES, questions: QUIZ_BANK }, null, 2) + '\n',
  'utf8',
);
console.log(`Synced seed-data.json: ${COURSES.length} courses, ${QUIZ_BANK.length} questions.`);
