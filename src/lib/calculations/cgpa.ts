/**
 * src/lib/calculations/cgpa.ts
 *
 * CGPA (Cumulative Grade Point Average) calculation.
 *
 * STATUS: ⚠ STUB — Not implemented.
 *
 * Implementation is deferred to Milestone 3. Backlog grade treatment and
 * lateral entry rules must be verified before this function is used.
 *
 * Rules (from AGENTS.md):
 * - Pure function — no React, no DOM, no network calls.
 * - Formula: CGPA = Σ(credit_i × gradePoint_i across all semesters) / Σ(credit_i)
 * - Open questions: backlog grade (latest vs. best), grade cap on later attempts,
 *   lateral entry CGPA treatment. See docs/ACADEMIC_REGULATIONS.md §4, §8, §9.
 *
 * See: docs/CALCULATION_METHODOLOGY.md §4 for formula and worked examples.
 */

import type { CGPAResult, SGPAResult } from "@/types/academic";

/**
 * Calculate CGPA across all completed semesters.
 *
 * @param semesters - Array of SGPAResult objects, one per completed semester.
 * @returns CGPAResult with overall CGPA and intermediate values.
 *
 * @throws {Error} If semesters array is empty.
 *
 * TODO (M3): Implement after CGPA formula and backlog rules are verified.
 */
export function calculateCGPA(_semesters: SGPAResult[]): CGPAResult {
  throw new Error(
    "calculateCGPA() is not yet implemented. " +
      "Implementation deferred to Milestone 3. " +
      "See docs/CALCULATION_METHODOLOGY.md §4."
  );
}
