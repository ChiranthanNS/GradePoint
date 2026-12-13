/**
 * src/lib/utilities/format.ts
 *
 * Number formatting helpers for GPA display.
 *
 * STATUS: ⚠ STUB — Not implemented.
 *
 * Implementation is deferred to Milestone 3. Rounding rules (decimal places,
 * rounding method) must be verified against official VVCE regulations before
 * these functions are used in production calculations.
 *
 * Rules (from AGENTS.md):
 * - Pure functions — no React, no DOM, no network calls.
 * - Rounding rule must match the official specification exactly.
 *
 * See: docs/ACADEMIC_REGULATIONS.md — precision and rounding (open question).
 */

/**
 * Round a number to a specified number of decimal places.
 *
 * @param value - The number to round.
 * @param decimals - Number of decimal places (default: 2).
 * @returns Rounded number.
 *
 * TODO (M3): Confirm rounding rule from official regulations.
 *            (Standard rounding vs. truncation vs. banker's rounding?)
 */
export function roundToDecimals(_value: number, _decimals = 2): number {
  throw new Error(
    "roundToDecimals() is not yet implemented. " +
      "Implementation deferred to Milestone 3."
  );
}

/**
 * Format a GPA value for display (e.g. "8.42", "10.00").
 *
 * @param gpa - The GPA number to format.
 * @param decimals - Number of decimal places (default: 2).
 * @returns Formatted string.
 *
 * TODO (M3): Implement alongside calculation engine.
 */
export function formatGPA(_gpa: number, _decimals = 2): string {
  throw new Error(
    "formatGPA() is not yet implemented. " +
      "Implementation deferred to Milestone 3."
  );
}
