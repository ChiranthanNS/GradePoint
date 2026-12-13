/**
 * src/types/academic.ts
 *
 * Shared TypeScript interfaces for academic data models.
 *
 * IMPORTANT: These types reflect the planned calculation schema.
 * No values are hardcoded here — all constants (grade thresholds,
 * credit values, etc.) must come from verified curriculum data files.
 *
 * Status: Milestone 1 — placeholder types only.
 *         Calculation functions are deferred to Milestone 3.
 */

// ---------------------------------------------------------------------------
// Grades
// ---------------------------------------------------------------------------

/** All possible letter grades in the VVCE grading system (assumed). */
export type Grade = "O" | "A+" | "A" | "B+" | "B" | "C" | "P" | "F" | "Ab";

/** Result of converting marks to a grade. */
export interface GradeResult {
  grade: Grade;
  gradePoint: number;
  /** The raw marks that produced this grade. */
  marks: number;
}

// ---------------------------------------------------------------------------
// Subjects
// ---------------------------------------------------------------------------

/** Types of courses offered at VVCE (assumed — verify against regulations). */
export type CourseType =
  | "THEORY"
  | "THEORY_LAB"
  | "LAB"
  | "PROJECT"
  | "SEMINAR"
  | "INTERNSHIP"
  | "AUDIT"
  | "ACTIVITY"
  | "ELECTIVE_THEORY"
  | "ELECTIVE_LAB";

/** An IA sub-component (e.g. Test 1, Assignment). */
export interface IAComponent {
  name: string;
  maxMarks: number;
  /** How many marks from this component are counted toward the IA total. */
  countedMarks: number;
  notes: string | null;
}

/** Assessment scheme for a subject. */
export interface AssessmentScheme {
  iaMaxMarks: number;
  seeMaxMarks: number;
  /** SEE marks are scaled to this value before being added to IA. */
  seeScaledTo: number;
  finalMaxMarks: number;
  components: IAComponent[];
}

/** A subject as defined in the official curriculum or added as a custom course. */
export interface Subject {
  subjectCode: string;
  subjectName: string;
  credits: number;
  courseType: CourseType;
  lectureHours: number;
  tutorialHours: number;
  practicalHours: number;
  isElective: boolean;
  electiveGroup: string | null;
  assessmentScheme: AssessmentScheme;
  /** Whether this is a student-added custom subject. Default is false for curriculum entries. */
  isCustom?: boolean;
  /** Source document reference from the official curriculum, or USER_CUSTOM if custom. */
  sourceDocument?: string | null;
  /** Curriculum scheme version or batch year if applicable. */
  curriculumVersion?: string | null;
  /** Verification status of this subject entry. */
  status?: "VERIFIED" | "UNVERIFIED";
}

// ---------------------------------------------------------------------------
// Results
// ---------------------------------------------------------------------------

/** Marks entered by a student for a single subject. */
export interface SubjectMarks {
  subjectCode: string;
  iaMarks: number;
  seeMarks: number;
  /** Combined final marks (IA + scaled SEE). Computed by calculation engine. */
  finalMarks?: number;
}

/** Calculation result for a single subject. */
export interface SubjectResult {
  subject: Subject;
  marks: SubjectMarks;
  grade: Grade;
  gradePoint: number;
  /** Credit × gradePoint. */
  weightedPoints: number;
}

/** SGPA calculation result for a semester. */
export interface SGPAResult {
  semester: number;
  subjects: SubjectResult[];
  totalCredits: number;
  totalWeightedPoints: number;
  sgpa: number;
}

/** CGPA calculation result across all semesters. */
export interface CGPAResult {
  semesters: SGPAResult[];
  totalCredits: number;
  totalWeightedPoints: number;
  cgpa: number;
}

// ---------------------------------------------------------------------------
// Planner
// ---------------------------------------------------------------------------

/** Input for the target CGPA planner. */
export interface CGPAPlannerInput {
  completedSemesters: SGPAResult[];
  remainingSemesterCredits: number[];
  targetCGPA: number;
}

/** Required SGPA per remaining semester to reach a target CGPA. */
export interface SGPARequirement {
  targetCGPA: number;
  requiredSGPA: number;
  isFeasible: boolean;
  /** Maximum achievable CGPA given the remaining semesters. */
  maximumAchievableCGPA: number;
}

/** Required SEE marks to reach a target grade. */
export interface SEERequirement {
  targetGrade: Grade;
  requiredSEEMarks: number;
  isFeasible: boolean;
  /** True if the target is already met with IA marks alone. */
  alreadyMet: boolean;
}
