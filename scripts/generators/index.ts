import type { Family } from './types';
import { numberTheoryFamilies } from './numberTheory';
import { algebraFamilies } from './algebra';
import { geometryFamilies } from './geometry';
import { combinatoricsFamilies } from './combinatorics';
import { logicFamilies } from './logic';
import { cryptarithmFamilies } from './cryptarithm';

export const allFamilies: Family[] = [
  ...numberTheoryFamilies,
  ...algebraFamilies,
  ...geometryFamilies,
  ...combinatoricsFamilies,
  ...logicFamilies,
  ...cryptarithmFamilies,
];

export type { Family, GenQuestion } from './types';
