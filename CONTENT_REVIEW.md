# OlympiadForge content review

Reviewed against published MOEMS-style contest material on 2 December 2026.

## References

- [MOEMS official sample contests](https://www.moems.org/sample) — Division E and Division M sample papers.
- [MOEMS sample Division E, January 2018](https://www.einsteinsworkshop.com/wp-content/uploads/2023/09/MOEMS-SampleE.pdf) — includes problem 3E, a four-word cryptarithm.
- [MOEMS contest-problem topic index](https://apsmo.edu.au/wp-content/uploads/2021/11/MOCPVol2_Sample.pdf) — lists cryptarithms, coin problems, calendar problems, magic squares, balance problems, work-backwards problems, and other recurring MOEMS archetypes.

## Finding

Cryptarithms were the clear missing MOEMS archetype. The library had number-theory, geometry, counting, work-backwards, balance, calendar and clock questions, but no alphametic addition puzzle.

## Change

- Added a verified cryptarithm family with 20 classic, uniquely solvable alphametic addition puzzles.
- Each MOEMS paper now has exactly one value-answer cryptarithm as its final question, matching the placement and answer style of the reference sample.
- Cryptarithms are scoped to MOEMS only; they do not alter AMC, Kangaroo, Noetic, Purple Comet, IMC, or theory practice banks.
- The generator proves each catalog puzzle has exactly one solution, re-checks every generated equation and requested value, and rejects duplicate stems across both MOEMS divisions.

## Other MOEMS archetypes checked

| Archetype | Existing coverage |
| --- | --- |
| Arithmetic and order of operations | Number-theory and algebra families |
| Work backwards | `logic-work-backwards`, inverse-operation algebra families |
| Balance and weighing | `logic-balance-multiply`, `logic-balance-bags` |
| Calendar and clock | `logic-calendar`, `logic-clock-duration`, clock-angle geometry |
| Magic squares and grids | `logic-magic-square`, grid-area and coordinate families |
| Area and perimeter | Grid, rectangle, triangle and circle geometry families |
| Ratio, fraction and percent | Algebra sharing, percent, fraction and decimal families |
| Counting and probability | Combinatorics families |
| Cryptarithms | New `logic-cryptarithm` family |

## Verification

```bash
npm run check:content
npm run build
npx tsc -p tsconfig.scripts.json --noEmit
npx tsc --noEmit
```

The generated library is 290 papers, 6,230 questions, 25 theory modules and 750 practice problems. The focused `npm run verify:cryptarithms` pass re-reads the generated output and confirms 20 MOEMS cryptarithms, 20 unique stems, one per paper at question 5, and zero addition or answer errors.
