/**
 * src/lib/calculations/sgpa.ts
 *
 * SGPA (Semester Grade Point Average) calculation.
 *
 * Implementation: SGPA = Σ(credit_i × gradePoint_i) / Σ(credit_i)
 * 
 * This module implements the core SGPA calculation formula for a single semester.
 * It processes validated subject results with grade conversions and aggregates them
 * into a semester-level SGPA.
 *
 * Rules:
 * - Pure function — no React, no DOM, no network calls.
 * - Formula: SGPA = Σ(credit_i × gradePoint_i) / Σ(credit_i)
 * - Verification status is determined by the verification status of input subjects.
 * - If ANY subject is unverified, the entire SGPA is marked as UNOFFICIAL.
 *
 * See: docs/CALCULATION_METHODOLOGY.md §3 for formula and documentation.
 */

import type { SgpaResult, SubjectResult } from "@/lib/calculations/types";

/**
 * Calculate SGPA for a single semester.
 *
 * Takes an array of subject results (with grades and grade points already computed)
 * and calculates the Semester Grade Point Average using the weighted sum formula.
 *
 * @param subjects - Array of fully computed subject results (grade points set).
 * @returns SgpaResult containing the SGPA, subject details, and verification status.
 *
 * @throws {Error} If subjects array is empty.
 * @throws {Error} If total credits is zero.
 *
 * Requirements:
 * - 1.1: Uses curriculum registry (via subject inputs)
 * - 1.3: Integrates marks validation (via subject inputs)
 * - 1.5: Applies grade conversion (via subject inputs with gradePoint set)
 * - 1.7: Returns structured SgpaResult with verification status
 */
export function calculateSGPA(subjects: SubjectResult[]): SgpaResult {
  // Requirement 1.8: Throw on empty subjects array
  if (!subjects || subjects.length === 0) {
    throw new Error("Cannot calculate SGPA: subjects array is empty");
  }

  // Calculate total credits and total credit products
  let totalCredits = 0;
  let totalCreditProducts = 0;
  let hasUnverifiedSubject = false;
  const policyId = "unknown";

  // Process each subject
  for (const subject of subjects) {
    // Accumulate total credits
    totalCredits += subject.credits;

    // Calculate credit product (credits × grade point)
    // If grade point is null (e.g., due to absent/withheld), contribution is 0
    if (subject.gradePoint !== null) {
      const creditProduct = subject.credits * subject.gradePoint;
      totalCreditProducts += creditProduct;
    }

    // Track verification status - if any subject is unverified, result is unofficial
    if (subject.status === "UNVERIFIED") {
      hasUnverifiedSubject = true;
    }
  }

  // Requirement 1.8: Throw on zero total credits
  if (totalCredits === 0) {
    throw new Error("Cannot calculate SGPA: total credits is zero");
  }

  // Calculate SGPA using formula: SGPA = Σ(credit_i × gradePoint_i) / Σ(credit_i)
  const sgpa = totalCreditProducts / totalCredits;

  // Requirement 1.4, 1.5: Determine verification status
  // If ANY subject is unverified, the entire result is UNOFFICIAL
  const verificationStatus = hasUnverifiedSubject ? "UNOFFICIAL" : "OFFICIAL";

  // Create the result
  const result: SgpaResult = {
    sgpa: Math.round(sgpa * 100) / 100, // Round to 2 decimal places
    subjects,
    totalCredits,
    totalCreditProducts: Math.round(totalCreditProducts * 100) / 100,
    verificationStatus,
    policyId,
    timestamp: new Date().toISOString(),
  };

  return result;
}
