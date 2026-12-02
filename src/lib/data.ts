import type {
  DataManifest,
  ExamPaper,
  PracticeBank,
  TheoryModule,
} from '../types/exam';

const cache = new Map<string, Promise<unknown>>();

function dataUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  if (typeof document !== 'undefined' && document.baseURI) {
    return new URL(`data/${clean}`, document.baseURI).toString();
  }
  return `./data/${clean}`;
}

function fetchJson<T>(path: string): Promise<T> {
  const key = path;
  if (!cache.has(key)) {
    const request = fetch(dataUrl(path))
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Could not load ${path} (HTTP ${response.status}).`);
        }
        return (await response.json()) as T;
      })
      .catch((error: unknown) => {
        cache.delete(key);
        throw error;
      });
    cache.set(key, request);
  }
  return cache.get(key) as Promise<T>;
}

export function loadManifest(): Promise<DataManifest> {
  return fetchJson<DataManifest>('manifest.json');
}

export function paperFile(olympiadId: string, gradeId: string, paperNumber: number): string {
  return `papers/${olympiadId}/${gradeId}/paper-${String(paperNumber).padStart(2, '0')}.json`;
}

export function loadPaper(
  olympiadId: string,
  gradeId: string,
  paperNumber: number,
): Promise<ExamPaper> {
  return fetchJson<ExamPaper>(paperFile(olympiadId, gradeId, paperNumber));
}

export function theoryFile(gradeBand: string, topicId: string): string {
  return `theory/${gradeBand}/${topicId}.json`;
}

export function loadTheory(gradeBand: string, topicId: string): Promise<TheoryModule> {
  return fetchJson<TheoryModule>(theoryFile(gradeBand, topicId));
}

export function practiceFile(gradeBand: string, topicId: string): string {
  return `practice-bank/${gradeBand}/${topicId}.json`;
}

export function loadPracticeBank(gradeBand: string, topicId: string): Promise<PracticeBank> {
  return fetchJson<PracticeBank>(practiceFile(gradeBand, topicId));
}
