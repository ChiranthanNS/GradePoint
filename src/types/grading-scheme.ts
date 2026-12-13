/**
 * src/types/grading-scheme.ts
 *
 * TypeScript interfaces for grading scheme configuration.
 *
 * IMPORTANT: Instances of GradingScheme must be loaded from verified JSON
 * files in src/data/grading-schemes/. Never hardcode grade thresholds here.
 *
 * Status: Milestone 1 — placeholder types only.
 */

import type { Grade } from "./academic";

// ---------------------------------------------------------------------------
// Grade Threshold
// ---------------------------------------------------------------------------

/**
 * A single grade threshold entry.
 * The threshold is the MINIMUM marks required (inclusive) to achieve the grade.
 *
 * Example (UNVERIFIED — pending official document):
 *   { grade: "O", gradePoint: 10, minimumMarks: 90 }
 */
export interface GradeThreshold {
  grade: Grade;
  gradePoint: number;
  /**
   * Minimum total marks (out of finalMaxMarks) needed to earn this grade.
   * This value MUST equal the official threshold — no safety buffer is added.
   */
  minimumMarks: number;
}

// ---------------------------------------------------------------------------
// Grading Scheme
// ---------------------------------------------------------------------------

/**
 * A complete grading scheme applicable to a specific admission batch.
 * Thresholds are listed in DESCENDING order of minimumMarks (highest first).
 */
export interface GradingScheme {
  /** Scheme identifier, e.g. "VVCE-2022". */
  schemeId: string;
  /** Human-readable name, e.g. "VVCE 2022 Scheme". */
  schemeName: string;
  /**
   * Admission batches this scheme applies to.
   * MUST be verified against official documents before populating.
   */
  applicableBatches: string[];
  /**
   * Grade thresholds, ordered highest minimumMarks first.
   * marksToGrade() iterates from top; first matching threshold wins.
   *
   * STATUS: ⚠ UNVERIFIED — values must come from verified JSON data files,
   * not from this type definition.
   */
  thresholds: GradeThreshold[];
  /** ISO date the scheme was verified. Null until verified. */
  verifiedDate: string | null;
  /** Name/URL of the official source document. */
  sourceDocument: string | null;
  /** Verification status. */
  status: "VERIFIED" | "UNVERIFIED";
}

// ---------------------------------------------------------------------------
// Curriculum File
// ---------------------------------------------------------------------------

/** Top-level structure of a curriculum JSON data file. */
export interface CurriculumFile {
  batch: string;
  branch: string;
  branchFull: string;
  semester: number;
  gradingSchemeId: string;
  /**
   * Total credit-bearing credits for the semester.
   * Equals sum of core subject credits + one elective per elective group.
   * Zero-credit courses (NCMC, AUDIT, ACTIVITY) are excluded from this total.
   */
  totalCredits: number;
  subjects: import("./academic").Subject[];
  sourceDocument: string;
  verifiedDate: string | null;
  verifiedBy: string | null;
  status: "VERIFIED" | "UNVERIFIED";
}
