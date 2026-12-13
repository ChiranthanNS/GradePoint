/**
 * Shared TypeScript interfaces for grade point calculations
 *
 * This module defines all the types used across the calculation system for
 * VTU CGPA/SGPA calculations, IA predictions, SEE predictions, and related features.
 */

/**
 * Subject type classification
 */
export type SubjectType = "CORE" | "ELECTIVE" | "LAB" | "PROJECT";

/**
 * Subject verification status
 */
export type SubjectStatus = "VERIFIED" | "UNVERIFIED";

/**
 * Marks input state
 */
export type MarksState = "ACTUAL" | "ESTIMATED" | "HYPOTHETICAL" | "ABSENT" | "WITHHELD";

/**
 * Verification status for results
 */
export type VerificationStatus = "OFFICIAL" | "UNOFFICIAL";

/**
 * Subject representation from curriculum data.
 * Contains all metadata about a subject including credits, type, and assessment structure.
 */
export interface Subject {
  /** Unique subject code (e.g., "21CS41") */
  code: string;
  /** Full subject name */
  name: string;
  /** Credit hours for the subject */
  credits: number;
  /** Classification of subject type */
  type: SubjectType;
  /** Lecture-Tutorial-Practical hours breakdown */
  ltpHours: {
    lecture: number;
    tutorial: number;
    practical: number;
  };
  /** Assessment structure with maximum marks */
  assessment: {
    cieMax: number;
    seeMax: number;
    totalMax: number;
  };
  /** Whether this is a custom user-added subject */
  isCustom?: boolean;
  /** Verification status against official curriculum */
  status: SubjectStatus;
}

/**
 * Student marks input for a subject.
 * Supports various states including actual marks, estimates, and absent/withheld scenarios.
 */
export interface MarksInput {
  /** Subject code this input refers to */
  subjectCode: string;
  /** Continuous Internal Evaluation marks (null if not applicable) */
  cieMarks: number | null;
  /** Semester End Examination marks (null if not applicable) */
  seeMarks: number | null;
  /** State of the marks input */
  state: MarksState;
}

/**
 * Grade result for a single subject after calculation.
 * Contains the computed grade, grade point, and credit product.
 */
export interface SubjectResult {
  /** Subject code */
  code: string;
  /** Credit hours */
  credits: number;
  /** CIE marks obtained */
  cieMarks: number | null;
  /** SEE marks obtained */
  seeMarks: number | null;
  /** Total marks (CIE + SEE) */
  totalMarks: number | null;
  /** Assigned grade letter (e.g., "S", "A", "B") */
  grade: string | null;
  /** Numerical grade point (10 for S, 9 for A, etc.) */
  gradePoint: number | null;
  /** Credits × Grade Point product for SGPA calculation */
  creditProduct: number;
  /** Verification status of the result */
  status: SubjectStatus;
}

/**
 * SGPA (Semester Grade Point Average) calculation result.
 * Contains all subject results and the computed SGPA.
 */
export interface SgpaResult {
  /** Computed SGPA value */
  sgpa: number;
  /** Individual subject results */
  subjects: SubjectResult[];
  /** Total credits attempted in the semester */
  totalCredits: number;
  /** Sum of all credit products */
  totalCreditProducts: number;
  /** Whether this is an official or unofficial calculation */
  verificationStatus: VerificationStatus;
  /** Identifier of the academic policy used */
  policyId: string;
  /** ISO timestamp of calculation */
  timestamp: string;
}

/**
 * Semester summary for CGPA calculation.
 */
export interface SemesterSummary {
  /** Semester number (1-8) */
  semester: number;
  /** SGPA for this semester */
  sgpa: number;
  /** Credits earned in this semester */
  credits: number;
}

/**
 * CGPA (Cumulative Grade Point Average) calculation result.
 * Contains SGPA for each semester and the overall CGPA.
 */
export interface CgpaResult {
  /** Computed CGPA value */
  cgpa: number;
  /** Classification based on CGPA (e.g., "First Class with Distinction") */
  classification?: string;
  /** Per-semester SGPA breakdown */
  semesters: SemesterSummary[];
  /** Total credits earned across all semesters */
  totalCredits: number;
  /** Whether this is an official or unofficial calculation */
  verificationStatus: VerificationStatus;
  /** ISO timestamp of calculation */
  timestamp: string;
}

/**
 * Remaining assessment component for IA prediction.
 */
export interface RemainingComponent {
  /** Unique identifier for the component */
  id: string;
  /** Display name of the component */
  name: string;
  /** Maximum marks for this component */
  maxMarks: number;
  /** Weight in the overall assessment */
  weight: number;
}

/**
 * Required marks for a specific component to meet target.
 */
export interface RequiredMarks {
  /** Component identifier */
  componentId: string;
  /** Required marks to achieve target */
  requiredMarks: number;
}

/**
 * IA (Internal Assessment) prediction result.
 * Helps students understand what they need to achieve target grades.
 */
export interface IaPrediction {
  /** Current total marks obtained */
  currentTotal: number;
  /** Maximum attainable marks considering completed and remaining components */
  maxAttainable: number;
  /** Assessment components yet to be completed */
  remainingComponents: RemainingComponent[];
  /** Whether the target grade is achievable */
  targetFeasible?: boolean;
  /** Required marks in remaining components to achieve target */
  requiredMarks?: RequiredMarks[];
  /** Whether this is an official or unofficial calculation */
  verificationStatus: VerificationStatus;
}

/**
 * SEE (Semester End Examination) prediction result.
 * Shows required SEE marks for target grades and feasibility.
 */
export interface SeePrediction {
  /** Required SEE marks to achieve target grade */
  requiredSeeMarks: number;
  /** Whether the target grade is achievable */
  feasible: boolean;
  /** Best achievable grade given current CIE marks */
  bestAchievableGrade: string;
  /** Warning about eligibility issues (if any) */
  eligibilityWarning?: string;
  /** Whether this is an official or unofficial calculation */
  verificationStatus: VerificationStatus;
}

/**
 * Required SGPA per semester for target CGPA planning.
 */
export interface RequiredSgpaPerSemester {
  /** Semester number */
  semester: number;
  /** Credits in this semester */
  credits: number;
  /** Required SGPA to meet target */
  requiredSgpa: number;
}

/**
 * Target planner result.
 * Helps students plan required performance for target CGPA.
 */
export interface TargetPlan {
  /** Whether the target CGPA is achievable */
  achievable: boolean;
  /** Maximum CGPA achievable with perfect performance */
  maxAchievableCgpa: number;
  /** Required SGPA for each remaining semester */
  requiredSgpaPerSemester: RequiredSgpaPerSemester[];
  /** Whether this is an official or unofficial calculation */
  verificationStatus: VerificationStatus;
}

/**
 * Result of clearing a single backlog.
 */
export interface BacklogResult {
  /** Subject code */
  code: string;
  /** Subject credits */
  credits: number;
  /** Original grade before improvement */
  originalGrade: string;
  /** New grade after improvement */
  newGrade: string;
  /** Capped grade if policy limits improvement */
  cappedGrade?: string;
}

/**
 * Backlog simulation result.
 * Shows CGPA improvement from clearing backlogs.
 */
export interface BacklogSimulation {
  /** CGPA before backlog improvement */
  beforeCgpa: number;
  /** CGPA after backlog improvement */
  afterCgpa: number;
  /** Net improvement in CGPA */
  improvement: number;
  /** Individual backlog results */
  backlogResults: BacklogResult[];
  /** Assumptions made in the simulation */
  assumptions: string[];
  /** Whether this is an official or unofficial calculation */
  verificationStatus: VerificationStatus;
}

/**
 * Error detail for validation failures.
 */
export interface ErrorDetail {
  /** Field that caused the error */
  field: string;
  /** Human-readable error message */
  message: string;
}

/**
 * Error codes for API responses.
 */
export type ErrorCode =
  | "INVALID_INPUT"
  | "UNSUPPORTED_COMBINATION"
  | "POLICY_UNVERIFIED"
  | "POLICY_NOT_FOUND"
  | "CALCULATION_ERROR"
  | "SERVICE_UNAVAILABLE";

/**
 * Generic API response wrapper.
 * Provides a consistent response format for all calculation APIs.
 */
export interface ApiResponse<T> {
  /** Whether the operation succeeded */
  ok: boolean;
  /** Result data (present on success) */
  result?: T;
  /** Error information (present on failure) */
  error?: {
    /** Error code for programmatic handling */
    code: ErrorCode;
    /** Human-readable error message */
    message: string;
    /** Detailed validation errors (optional) */
    details?: ErrorDetail[];
  };
}
