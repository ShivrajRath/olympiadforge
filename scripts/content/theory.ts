import type { TheoryModule } from '../../src/types/exam';
import { g12Theory } from './g1-2';
import { g34Theory } from './g3-4';
import { g56Theory } from './g5-6';
import { g78Theory } from './g7-8';
import { g912Theory } from './g9-12';

export const theoryModules: TheoryModule[] = [
  ...g12Theory,
  ...g34Theory,
  ...g56Theory,
  ...g78Theory,
  ...g912Theory,
];
