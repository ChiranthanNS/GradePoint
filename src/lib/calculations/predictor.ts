/**
 * src/lib/calculations/predictor.ts
 *
 * SEE marks predictor and target SGPA calculator.
 *
 * STATUS: ⚠ STUB — Not implemented.
 *
 * Implementation is deferred to Milestone 6 (SEE predictor) and
 * Milestone 7 (target CGPA planner).
 *
 * Rules (from AGENTS.md):
 * - Pure functions — no React, no DOM, no network calls.
 * - Must use the verified assessment scheme; never assume a 50:50 IA:SEE split.
 * - Must explicitly flag targets that are mathematically impossible.
 *
 * See: docs/CALCULATION_METHODOLOGY.md §6–§7.
 */

import type { Grade, CGPAPlannerInput, SEERequirement, SGPARequirement } from "@/types/academic";
import type { GradingScheme } from "@/types/grading-scheme";

/**
 * Calculate the minimum SEE marks needed to achieve a target grade.
 *
 * @param iaMarks - Confirmed IA marks earned by the student.
 * @param targetGrade - The grade the student wants to achieve.
 * @param scheme - Verified grading scheme.
 * @returns SEERequirement indicating required marks and feasibility.
 *
 * TODO (M6): Implement after assessment scheme is verified against regulations.
 *            Account for minimum SEE marks required independently of combined total.
 */
export function requiredSEE(
  _iaMarks: number,
  _targetGrade: Grade,
  _scheme: GradingScheme
): SEERequirement {
  throw new Error(
    "requiredSEE() is not yet implemented. " +
      "Implementation deferred to Milestone 6. " +
      "See docs/CALCULATION_METHODOLOGY.md §6."
  );
}

/**
 * Calculate the SGPA required each remaining semester to reach a target CGPA.
 *
 * @param context - Current progress and goal parameters.
 * @returns SGPARequirement with required SGPA and feasibility check.
 *
 * TODO (M7): Implement after CGPA formula is verified against regulations.
 */
export function requiredSGPA(
  _context: CGPAPlannerInput
): SGPARequirement {
  throw new Error(
    "requiredSGPA() is not yet implemented. " +
      "Implementation deferred to Milestone 7. " +
      "See docs/CALCULATION_METHODOLOGY.md §7."
  );
}
