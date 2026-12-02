import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { ExamPaper, PracticeBank } from '../src/types/exam';
import { validateCryptarithmText } from './generators/cryptarithm';

function paperFiles(root: string): string[] {
  const files: string[] = [];
  for (const olympiad of readdirSync(root)) {
    const olympiadPath = join(root, olympiad);
    if (!statSync(olympiadPath).isDirectory()) continue;
    for (const division of readdirSync(olympiadPath)) {
      const divisionPath = join(olympiadPath, division);
      if (!statSync(divisionPath).isDirectory()) continue;
      for (const file of readdirSync(divisionPath)) {
        if (file.endsWith('.json')) files.push(join(divisionPath, file));
      }
    }
  }
  return files;
}

const papersRoot = join(process.cwd(), 'public', 'data', 'papers');
const practiceRoot = join(process.cwd(), 'public', 'data', 'practice-bank');
const papers = paperFiles(papersRoot).map(
  (file) => JSON.parse(readFileSync(file, 'utf8')) as ExamPaper,
);
const moems = papers.filter((paper) => paper.olympiadId === 'moems');
assert.equal(moems.length, 20, 'expected 20 MOEMS papers');

const stems = new Set<string>();
for (const paper of moems) {
  const cryptarithms = paper.questions.filter((question) => question.subtopic === 'Cryptarithms');
  assert.equal(cryptarithms.length, 1, `${paper.id} must have one cryptarithm`);
  const cryptarithm = cryptarithms[0];
  assert.ok(cryptarithm, `${paper.id} cryptarithm missing`);
  assert.equal(cryptarithm.number, paper.questions.length, `${paper.id} cryptarithm must be last`);
  assert.ok(cryptarithm.stemLatex.includes('What is the value of'), `${paper.id} must ask for a value`);
  assert.ok(!stems.has(cryptarithm.stemLatex), `${paper.id} repeats a cryptarithm stem`);
  stems.add(cryptarithm.stemLatex);
  assert.deepEqual(
    validateCryptarithmText(cryptarithm.stemLatex, cryptarithm.solutionLatex, cryptarithm.correctAnswer),
    [],
    `${paper.id} cryptarithm is invalid`,
  );
}

const samplePaper = moems[0];
const sampleCrypt = samplePaper?.questions.find((question) => question.subtopic === 'Cryptarithms');
assert.ok(sampleCrypt, 'sample cryptarithm missing');
assert.ok(
  validateCryptarithmText(
    sampleCrypt.stemLatex,
    sampleCrypt.solutionLatex,
    String(Number(sampleCrypt.correctAnswer) + 1),
  ).length > 0,
  'cryptarithm validator must reject a wrong answer',
);

const otherCryptarithms = papers
  .filter((paper) => paper.olympiadId !== 'moems')
  .flatMap((paper) => paper.questions)
  .filter((question) => question.subtopic === 'Cryptarithms');
assert.equal(otherCryptarithms.length, 0, 'cryptarithms must be scoped to MOEMS');

const practiceCryptarithms = readdirSync(practiceRoot).flatMap((band) =>
  readdirSync(join(practiceRoot, band)).flatMap((file) => {
    const bank = JSON.parse(readFileSync(join(practiceRoot, band, file), 'utf8')) as PracticeBank;
    return bank.problems.filter((problem) => problem.subtopic === 'Cryptarithms');
  }),
);
assert.equal(practiceCryptarithms.length, 0, 'cryptarithms must stay out of practice banks');

console.log(
  `Cryptarithm verification passed: ${moems.length} MOEMS papers, one value cryptarithm each at Q5, ${stems.size} unique valid stems, none in other contests or practice banks.`,
);
