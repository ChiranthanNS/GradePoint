import curriculum2022AIML3 from "../../data/grading-schemes/2022/AIML/semester-3.json";
import curriculum2022AIML4 from "../../data/grading-schemes/2022/AIML/semester-4.json";
import curriculum2022AIML5 from "../../data/grading-schemes/2022/AIML/semester-5.json";
import curriculum2022AIML6 from "../../data/grading-schemes/2022/AIML/semester-6.json";
import curriculum2022AIML7 from "../../data/grading-schemes/2022/AIML/semester-7.json";
import curriculum2022AIML8 from "../../data/grading-schemes/2022/AIML/semester-8.json";
import curriculum2022CSE3 from "../../data/grading-schemes/2022/CSE/semester-3.json";
import curriculum2022CSE4 from "../../data/grading-schemes/2022/CSE/semester-4.json";
import curriculum2022CSE5 from "../../data/grading-schemes/2022/CSE/semester-5.json";
import curriculum2022CSE6 from "../../data/grading-schemes/2022/CSE/semester-6.json";
import curriculum2022CSE7 from "../../data/grading-schemes/2022/CSE/semester-7.json";
import curriculum2022CSE8 from "../../data/grading-schemes/2022/CSE/semester-8.json";
import curriculum2024AIML3 from "../../data/grading-schemes/2024/AIML/semester-3.json";
import curriculum2024AIML4 from "../../data/grading-schemes/2024/AIML/semester-4.json";
import curriculum2024AIML5 from "../../data/grading-schemes/2024/AIML/semester-5.json";
import curriculum2024AIML6 from "../../data/grading-schemes/2024/AIML/semester-6.json";
import curriculum2024AIML7 from "../../data/grading-schemes/2024/AIML/semester-7.json";
import curriculum2024AIML8 from "../../data/grading-schemes/2024/AIML/semester-8.json";
import curriculum2024CSE3 from "../../data/grading-schemes/2024/CSE/semester-3.json";
import curriculum2024CSE4 from "../../data/grading-schemes/2024/CSE/semester-4.json";
import curriculum2024CSE5 from "../../data/grading-schemes/2024/CSE/semester-5.json";
import curriculum2024CSE6 from "../../data/grading-schemes/2024/CSE/semester-6.json";
import curriculum2024CV3 from "../../data/grading-schemes/2024/CV/semester-3.json";
import curriculum2024CV4 from "../../data/grading-schemes/2024/CV/semester-4.json";
import curriculum2024CV5 from "../../data/grading-schemes/2024/CV/semester-5.json";
import curriculum2024CV6 from "../../data/grading-schemes/2024/CV/semester-6.json";
import curriculum2024CV7 from "../../data/grading-schemes/2024/CV/semester-7.json";
import curriculum2024CV8 from "../../data/grading-schemes/2024/CV/semester-8.json";
import curriculum2024ME3 from "../../data/grading-schemes/2024/ME/semester-3.json";
import curriculum2024ME4 from "../../data/grading-schemes/2024/ME/semester-4.json";
import curriculum2024ECE3 from "../../data/grading-schemes/2024/ECE/semester-3.json";
import curriculum2024ECE4 from "../../data/grading-schemes/2024/ECE/semester-4.json";
import curriculum2024ECE5 from "../../data/grading-schemes/2024/ECE/semester-5.json";
import curriculum2024ECE6 from "../../data/grading-schemes/2024/ECE/semester-6.json";
import curriculum2024EEE3 from "../../data/grading-schemes/2024/EEE/semester-3.json";
import curriculum2024EEE4 from "../../data/grading-schemes/2024/EEE/semester-4.json";
import curriculum2024EEE5 from "../../data/grading-schemes/2024/EEE/semester-5.json";
import curriculum2024EEE6 from "../../data/grading-schemes/2024/EEE/semester-6.json";
import curriculum2025AIML3 from "../../data/grading-schemes/2025/AIML/semester-3.json";
import curriculum2025AIML4 from "../../data/grading-schemes/2025/AIML/semester-4.json";
import curriculum2025CSE3 from "../../data/grading-schemes/2025/CSE/semester-3.json";
import curriculum2025CSE4 from "../../data/grading-schemes/2025/CSE/semester-4.json";
import curriculum2025CV3 from "../../data/grading-schemes/2025/CV/semester-3.json";
import curriculum2025CV4 from "../../data/grading-schemes/2025/CV/semester-4.json";
import curriculum2025ECE3 from "../../data/grading-schemes/2025/ECE/semester-3.json";
import curriculum2025ECE4 from "../../data/grading-schemes/2025/ECE/semester-4.json";
import curriculum2025EEE3 from "../../data/grading-schemes/2025/EEE/semester-3.json";
import curriculum2025EEE4 from "../../data/grading-schemes/2025/EEE/semester-4.json";
import type { CourseType, Subject } from "../../types/academic";
import type { CurriculumFile } from "../../types/grading-scheme";

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly (infer Item)[]
    ? readonly DeepReadonly<Item>[]
    : T extends object
      ? { readonly [Key in keyof T]: DeepReadonly<T[Key]> }
      : T;

export type CurriculumRecord = DeepReadonly<CurriculumFile>;

export interface CurriculumSelector {
  batch: string;
  branch: string;
  semester: number;
}

export type CurriculumCombination = CurriculumSelector;

export type CurriculumErrorCode =
  | "UNSUPPORTED_BATCH"
  | "UNSUPPORTED_BRANCH"
  | "UNSUPPORTED_SEMESTER"
  | "MISSING_CURRICULUM"
  | "INVALID_JSON"
  | "INVALID_STRUCTURE"
  | "CURRICULUM_IDENTITY_MISMATCH"
  | "DUPLICATE_SUBJECT_CODE"
  | "INVALID_CREDIT_TOTAL"
  | "INVALID_ELECTIVE_REFERENCE"
  | "ELECTIVE_GROUP_NOT_FOUND"
  | "DUPLICATE_SUBJECT_SELECTION"
  | "UNKNOWN_SUBJECT_CODE"
  | "MULTIPLE_ELECTIVES_SELECTED";

export interface CurriculumValidationIssue {
  code: CurriculumErrorCode;
  path: string;
  message: string;
}

export interface CurriculumError {
  code: CurriculumErrorCode;
  message: string;
  issues?: readonly CurriculumValidationIssue[];
}

export type CurriculumResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: CurriculumError };

interface RegistryEntry extends CurriculumCombination {
  data: unknown;
}

const registryEntries: readonly RegistryEntry[] = [
  { batch: "2022", branch: "AIML", semester: 3, data: curriculum2022AIML3 },
  { batch: "2022", branch: "AIML", semester: 4, data: curriculum2022AIML4 },
  { batch: "2022", branch: "AIML", semester: 5, data: curriculum2022AIML5 },
  { batch: "2022", branch: "AIML", semester: 6, data: curriculum2022AIML6 },
  { batch: "2022", branch: "AIML", semester: 7, data: curriculum2022AIML7 },
  { batch: "2022", branch: "AIML", semester: 8, data: curriculum2022AIML8 },
  { batch: "2022", branch: "CSE", semester: 3, data: curriculum2022CSE3 },
  { batch: "2022", branch: "CSE", semester: 4, data: curriculum2022CSE4 },
  { batch: "2022", branch: "CSE", semester: 5, data: curriculum2022CSE5 },
  { batch: "2022", branch: "CSE", semester: 6, data: curriculum2022CSE6 },
  { batch: "2022", branch: "CSE", semester: 7, data: curriculum2022CSE7 },
  { batch: "2022", branch: "CSE", semester: 8, data: curriculum2022CSE8 },
  { batch: "2024", branch: "AIML", semester: 3, data: curriculum2024AIML3 },
  { batch: "2024", branch: "AIML", semester: 4, data: curriculum2024AIML4 },
  { batch: "2024", branch: "AIML", semester: 5, data: curriculum2024AIML5 },
  { batch: "2024", branch: "AIML", semester: 6, data: curriculum2024AIML6 },
  { batch: "2024", branch: "AIML", semester: 7, data: curriculum2024AIML7 },
  { batch: "2024", branch: "AIML", semester: 8, data: curriculum2024AIML8 },
  { batch: "2024", branch: "CSE", semester: 3, data: curriculum2024CSE3 },
  { batch: "2024", branch: "CSE", semester: 4, data: curriculum2024CSE4 },
  { batch: "2024", branch: "CSE", semester: 5, data: curriculum2024CSE5 },
  { batch: "2024", branch: "CSE", semester: 6, data: curriculum2024CSE6 },
  { batch: "2024", branch: "CV", semester: 3, data: curriculum2024CV3 },
  { batch: "2024", branch: "CV", semester: 4, data: curriculum2024CV4 },
  { batch: "2024", branch: "CV", semester: 5, data: curriculum2024CV5 },
  { batch: "2024", branch: "CV", semester: 6, data: curriculum2024CV6 },
  { batch: "2024", branch: "CV", semester: 7, data: curriculum2024CV7 },
  { batch: "2024", branch: "CV", semester: 8, data: curriculum2024CV8 },
  { batch: "2024", branch: "ME", semester: 3, data: curriculum2024ME3 },
  { batch: "2024", branch: "ME", semester: 4, data: curriculum2024ME4 },
  { batch: "2024", branch: "ECE", semester: 3, data: curriculum2024ECE3 },
  { batch: "2024", branch: "ECE", semester: 4, data: curriculum2024ECE4 },
  { batch: "2024", branch: "ECE", semester: 5, data: curriculum2024ECE5 },
  { batch: "2024", branch: "ECE", semester: 6, data: curriculum2024ECE6 },
  { batch: "2024", branch: "EEE", semester: 3, data: curriculum2024EEE3 },
  { batch: "2024", branch: "EEE", semester: 4, data: curriculum2024EEE4 },
  { batch: "2024", branch: "EEE", semester: 5, data: curriculum2024EEE5 },
  { batch: "2024", branch: "EEE", semester: 6, data: curriculum2024EEE6 },
  { batch: "2025", branch: "AIML", semester: 3, data: curriculum2025AIML3 },
  { batch: "2025", branch: "AIML", semester: 4, data: curriculum2025AIML4 },
  { batch: "2025", branch: "CSE", semester: 3, data: curriculum2025CSE3 },
  { batch: "2025", branch: "CSE", semester: 4, data: curriculum2025CSE4 },
  { batch: "2025", branch: "CV", semester: 3, data: curriculum2025CV3 },
  { batch: "2025", branch: "CV", semester: 4, data: curriculum2025CV4 },
  { batch: "2025", branch: "ECE", semester: 3, data: curriculum2025ECE3 },
  { batch: "2025", branch: "ECE", semester: 4, data: curriculum2025ECE4 },
  { batch: "2025", branch: "EEE", semester: 3, data: curriculum2025EEE3 },
  { batch: "2025", branch: "EEE", semester: 4, data: curriculum2025EEE4 },
];

const supportedBatches = new Set(registryEntries.map(({ batch }) => batch));
const supportedBranches = new Set(registryEntries.map(({ branch }) => branch));
const validCourseTypes = new Set<CourseType>([
  "THEORY",
  "THEORY_LAB",
  "LAB",
  "PROJECT",
  "SEMINAR",
  "INTERNSHIP",
  "AUDIT",
  "ACTIVITY",
  "ELECTIVE_THEORY",
  "ELECTIVE_LAB",
]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isVerificationStatus(value: unknown): value is "VERIFIED" | "UNVERIFIED" {
  return value === "VERIFIED" || value === "UNVERIFIED";
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function deepFreeze<T>(value: T): DeepReadonly<T> {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const nested of Object.values(value)) deepFreeze(nested);
  }
  return value as DeepReadonly<T>;
}

function cloneJsonValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function errorResult<T>(
  code: CurriculumErrorCode,
  message: string,
  issues?: readonly CurriculumValidationIssue[],
): CurriculumResult<T> {
  return { ok: false, error: { code, message, ...(issues ? { issues } : {}) } };
}

function issue(
  issues: CurriculumValidationIssue[],
  code: CurriculumErrorCode,
  path: string,
  message: string,
): void {
  issues.push({ code, path, message });
}

function validateAssessmentScheme(
  value: unknown,
  path: string,
  issues: CurriculumValidationIssue[],
): void {
  if (!isObject(value)) {
    issue(issues, "INVALID_STRUCTURE", path, "Assessment scheme must be an object.");
    return;
  }

  for (const field of ["iaMaxMarks", "seeMaxMarks", "seeScaledTo", "finalMaxMarks"] as const) {
    if (!isFiniteNonNegativeNumber(value[field])) {
      issue(issues, "INVALID_STRUCTURE", `${path}.${field}`, "Expected a finite non-negative number.");
    }
  }

  if (
    isFiniteNonNegativeNumber(value.iaMaxMarks) &&
    isFiniteNonNegativeNumber(value.seeScaledTo) &&
    isFiniteNonNegativeNumber(value.finalMaxMarks) &&
    Math.abs(value.finalMaxMarks - (value.iaMaxMarks + value.seeScaledTo)) > 1e-9
  ) {
    issue(
      issues,
      "INVALID_STRUCTURE",
      `${path}.finalMaxMarks`,
      "Final maximum must equal the IA maximum plus the scaled SEE maximum.",
    );
  }

  if (!Array.isArray(value.components)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.components`, "Components must be an array.");
    return;
  }

  value.components.forEach((component, index) => {
    const componentPath = `${path}.components[${index}]`;
    if (!isObject(component)) {
      issue(issues, "INVALID_STRUCTURE", componentPath, "Assessment component must be an object.");
      return;
    }
    if (!isNonEmptyString(component.name)) {
      issue(issues, "INVALID_STRUCTURE", `${componentPath}.name`, "Component name is required.");
    }
    if (!isFiniteNonNegativeNumber(component.maxMarks)) {
      issue(issues, "INVALID_STRUCTURE", `${componentPath}.maxMarks`, "Expected a finite non-negative number.");
    }
    if (!isFiniteNonNegativeNumber(component.countedMarks)) {
      issue(issues, "INVALID_STRUCTURE", `${componentPath}.countedMarks`, "Expected a finite non-negative number.");
    }
    if (
      isFiniteNonNegativeNumber(component.maxMarks) &&
      isFiniteNonNegativeNumber(component.countedMarks) &&
      component.countedMarks > component.maxMarks
    ) {
      issue(
        issues,
        "INVALID_STRUCTURE",
        `${componentPath}.countedMarks`,
        "Counted marks cannot exceed the component maximum.",
      );
    }
    if (!(component.notes === null || typeof component.notes === "string")) {
      issue(issues, "INVALID_STRUCTURE", `${componentPath}.notes`, "Notes must be a string or null.");
    }
  });
}

function validateSubject(
  value: unknown,
  path: string,
  issues: CurriculumValidationIssue[],
): void {
  if (!isObject(value)) {
    issue(issues, "INVALID_STRUCTURE", path, "Subject must be an object.");
    return;
  }

  if (!isNonEmptyString(value.subjectCode)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.subjectCode`, "Subject code is required.");
  }
  if (!isNonEmptyString(value.subjectName)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.subjectName`, "Subject name is required.");
  }
  if (!isFiniteNonNegativeNumber(value.credits)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.credits`, "Credits must be a finite non-negative number.");
  }
  for (const field of ["lectureHours", "tutorialHours", "practicalHours"] as const) {
    if (!isFiniteNonNegativeNumber(value[field])) {
      issue(issues, "INVALID_STRUCTURE", `${path}.${field}`, "Hours must be a finite non-negative number.");
    }
  }
  if (typeof value.courseType !== "string" || !validCourseTypes.has(value.courseType as CourseType)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.courseType`, "Course type is not supported by the academic model.");
  }
  if (typeof value.isElective !== "boolean") {
    issue(issues, "INVALID_STRUCTURE", `${path}.isElective`, "Elective flag must be boolean.");
  } else if (value.isElective) {
    if (!isNonEmptyString(value.electiveGroup)) {
      issue(issues, "INVALID_ELECTIVE_REFERENCE", `${path}.electiveGroup`, "Electives require a non-empty group reference.");
    }
  } else if (value.electiveGroup !== null) {
    issue(issues, "INVALID_ELECTIVE_REFERENCE", `${path}.electiveGroup`, "Non-electives must have a null elective group.");
  }

  validateAssessmentScheme(value.assessmentScheme, `${path}.assessmentScheme`, issues);

  if (!isNonEmptyString(value.sourceDocument)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.sourceDocument`, "Subject source document is required.");
  }
  if (!isNonEmptyString(value.curriculumVersion)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.curriculumVersion`, "Curriculum version is required.");
  }
  if (!isVerificationStatus(value.status)) {
    issue(issues, "INVALID_STRUCTURE", `${path}.status`, "Subject status must be VERIFIED or UNVERIFIED.");
  }
  if (value.isCustom !== undefined && typeof value.isCustom !== "boolean") {
    issue(issues, "INVALID_STRUCTURE", `${path}.isCustom`, "Custom flag must be boolean when supplied.");
  }
  if (value.isCustom === true && (value.status !== "UNVERIFIED" || value.sourceDocument !== "USER_CUSTOM")) {
    issue(
      issues,
      "INVALID_STRUCTURE",
      path,
      "Custom subjects must remain UNVERIFIED and use USER_CUSTOM provenance.",
    );
  }
  if (value.sourceDocument === "USER_CUSTOM" && value.isCustom !== true) {
    issue(issues, "INVALID_STRUCTURE", `${path}.isCustom`, "USER_CUSTOM provenance requires isCustom: true.");
  }
  // Subject-level provenance is preserved as supplied and is not rewritten.
}

function validationErrorCode(issues: readonly CurriculumValidationIssue[]): CurriculumErrorCode {
  const priority: CurriculumErrorCode[] = [
    "DUPLICATE_SUBJECT_CODE",
    "INVALID_ELECTIVE_REFERENCE",
    "INVALID_CREDIT_TOTAL",
    "CURRICULUM_IDENTITY_MISMATCH",
  ];
  return priority.find((code) => issues.some((item) => item.code === code)) ?? "INVALID_STRUCTURE";
}

export function validateCurriculum(
  raw: unknown,
  expected?: CurriculumSelector,
): CurriculumResult<CurriculumRecord> {
  const issues: CurriculumValidationIssue[] = [];
  if (!isObject(raw)) {
    issue(issues, "INVALID_STRUCTURE", "$", "Curriculum record must be a JSON object.");
    return errorResult("INVALID_STRUCTURE", "Curriculum record is not an object.", issues);
  }

  const batch = raw.batch;
  const branch = raw.branch;
  const semester = raw.semester;
  if (typeof batch !== "string" || !supportedBatches.has(batch)) {
    issue(issues, "INVALID_STRUCTURE", "$.batch", "Batch identifier is not supported.");
  }
  if (typeof branch !== "string" || !supportedBranches.has(branch)) {
    issue(issues, "INVALID_STRUCTURE", "$.branch", "Branch identifier is not supported.");
  }
  if (!isNonEmptyString(raw.branchFull)) {
    issue(issues, "INVALID_STRUCTURE", "$.branchFull", "Full branch name is required.");
  }
  if (!Number.isInteger(semester) || (semester as number) < 1 || (semester as number) > 8) {
    issue(issues, "INVALID_STRUCTURE", "$.semester", "Semester must be an integer from 1 through 8.");
  }
  if (typeof raw.gradingSchemeId !== "string" || !/^VVCE-(2022|2024|2025)$/.test(raw.gradingSchemeId)) {
    issue(issues, "INVALID_STRUCTURE", "$.gradingSchemeId", "Scheme identifier is not supported.");
  }
  if (typeof batch === "string" && raw.gradingSchemeId !== `VVCE-${batch}`) {
    issue(issues, "CURRICULUM_IDENTITY_MISMATCH", "$.gradingSchemeId", "Scheme identifier must match the curriculum batch.");
  }
  if (!isFiniteNonNegativeNumber(raw.totalCredits)) {
    issue(issues, "INVALID_STRUCTURE", "$.totalCredits", "Total credits must be a finite non-negative number.");
  }
  if (!isNonEmptyString(raw.sourceDocument)) {
    issue(issues, "INVALID_STRUCTURE", "$.sourceDocument", "Source document is required.");
  }
  if (!isVerificationStatus(raw.status)) {
    issue(issues, "INVALID_STRUCTURE", "$.status", "Curriculum status must be VERIFIED or UNVERIFIED.");
  }
  if (raw.verifiedDate !== null && (typeof raw.verifiedDate !== "string" || !isValidIsoDate(raw.verifiedDate))) {
    issue(issues, "INVALID_STRUCTURE", "$.verifiedDate", "Verification date must be a valid ISO date or null.");
  }
  if (raw.verifiedBy !== null && !isNonEmptyString(raw.verifiedBy)) {
    issue(issues, "INVALID_STRUCTURE", "$.verifiedBy", "Verifier must be a non-empty string or null.");
  }
  if (raw.status === "VERIFIED" && (raw.verifiedDate === null || raw.verifiedBy === null)) {
    issue(issues, "INVALID_STRUCTURE", "$", "Verified curriculum must include verification date and verifier.");
  }
  if (expected && (batch !== expected.batch || branch !== expected.branch || semester !== expected.semester)) {
    issue(
      issues,
      "CURRICULUM_IDENTITY_MISMATCH",
      "$",
      "Curriculum identity does not match the registry key.",
    );
  }

  if (!Array.isArray(raw.subjects) || raw.subjects.length === 0) {
    issue(issues, "INVALID_STRUCTURE", "$.subjects", "Curriculum must contain at least one subject.");
  } else {
    const seenCodes = new Set<string>();
    const electiveCredits = new Map<string, number>();
    raw.subjects.forEach((subject, index) => {
      const path = `$.subjects[${index}]`;
      validateSubject(subject, path, issues);
      if (!isObject(subject)) return;
      if (typeof subject.subjectCode === "string" && subject.subjectCode.trim().length > 0) {
        const normalizedCode = subject.subjectCode.trim().toUpperCase();
        if (seenCodes.has(normalizedCode)) {
          issue(issues, "DUPLICATE_SUBJECT_CODE", `${path}.subjectCode`, `Duplicate subject code: ${subject.subjectCode}.`);
        }
        seenCodes.add(normalizedCode);
      }
      if (subject.isElective === true && isNonEmptyString(subject.electiveGroup) && isFiniteNonNegativeNumber(subject.credits)) {
        const existingCredits = electiveCredits.get(subject.electiveGroup);
        if (existingCredits !== undefined && Math.abs(existingCredits - subject.credits) > 1e-9) {
          issue(
            issues,
            "INVALID_ELECTIVE_REFERENCE",
            `${path}.credits`,
            `Elective options in group ${subject.electiveGroup} must have consistent credits.`,
          );
        } else {
          electiveCredits.set(subject.electiveGroup, subject.credits);
        }
      }
    });

    if (isFiniteNonNegativeNumber(raw.totalCredits)) {
      const coreCredits = raw.subjects.reduce((sum, subject) => {
        if (!isObject(subject) || subject.isElective === true || !isFiniteNonNegativeNumber(subject.credits)) return sum;
        return sum + subject.credits;
      }, 0);
      const electiveTotal = [...electiveCredits.values()].reduce((sum, credits) => sum + credits, 0);
      if (Math.abs(coreCredits + electiveTotal - raw.totalCredits) > 1e-9) {
        issue(
          issues,
          "INVALID_CREDIT_TOTAL",
          "$.totalCredits",
          `Declared total ${raw.totalCredits} does not match computed total ${coreCredits + electiveTotal}.`,
        );
      }
    }
  }

  if (issues.length > 0) {
    const code = validationErrorCode(issues);
    return errorResult(code, "Curriculum record failed runtime validation.", issues);
  }

  let immutableCopy: CurriculumRecord;
  try {
    immutableCopy = deepFreeze(cloneJsonValue(raw)) as CurriculumRecord;
  } catch {
    const cloneIssue: CurriculumValidationIssue = {
      code: "INVALID_STRUCTURE",
      path: "$",
      message: "Curriculum input must be JSON-serializable.",
    };
    return errorResult("INVALID_STRUCTURE", "Curriculum record is not JSON-serializable.", [cloneIssue]);
  }
  return { ok: true, value: immutableCopy };
}

export function parseCurriculumJson(
  jsonText: string,
  expected?: CurriculumSelector,
): CurriculumResult<CurriculumRecord> {
  let raw: unknown;
  try {
    raw = JSON.parse(jsonText) as unknown;
  } catch {
    return errorResult("INVALID_JSON", "Curriculum JSON text could not be parsed.");
  }
  return validateCurriculum(raw, expected);
}

export function getSupportedCurriculumCombinations(): readonly CurriculumCombination[] {
  return Object.freeze(
    registryEntries.map(({ batch, branch, semester }) => Object.freeze({ batch, branch, semester })),
  );
}

function validateSelector(selector: CurriculumSelector): CurriculumResult<RegistryEntry> {
  if (!selector || typeof selector.batch !== "string" || !supportedBatches.has(selector.batch)) {
    return errorResult("UNSUPPORTED_BATCH", `Admission batch '${String(selector?.batch)}' is not supported.`);
  }
  if (typeof selector.branch !== "string" || !supportedBranches.has(selector.branch)) {
    return errorResult("UNSUPPORTED_BRANCH", `Branch '${String(selector?.branch)}' is not supported.`);
  }
  if (!Number.isInteger(selector.semester) || selector.semester < 1 || selector.semester > 8) {
    return errorResult("UNSUPPORTED_SEMESTER", `Semester '${String(selector.semester)}' is not supported.`);
  }
  const entry = registryEntries.find(
    (item) => item.batch === selector.batch && item.branch === selector.branch && item.semester === selector.semester,
  );
  if (!entry) {
    return errorResult(
      "MISSING_CURRICULUM",
      `No curriculum record is available for ${selector.batch}/${selector.branch}/semester-${selector.semester}.`,
    );
  }
  return { ok: true, value: entry };
}

export function getCurriculum(selector: CurriculumSelector): CurriculumResult<CurriculumRecord> {
  const lookup = validateSelector(selector);
  if (!lookup.ok) return lookup;
  return validateCurriculum(lookup.value.data, lookup.value);
}

export function getSubjects(curriculum: CurriculumRecord): CurriculumResult<readonly DeepReadonly<Subject>[]> {
  if (!curriculum || !Array.isArray(curriculum.subjects)) {
    return errorResult("INVALID_STRUCTURE", "A validated curriculum record is required to retrieve subjects.");
  }
  return { ok: true, value: curriculum.subjects };
}

export function getSubjectByCode(curriculum: CurriculumRecord, subjectCode: string): DeepReadonly<Subject> | undefined {
  return curriculum.subjects.find((subject) => subject.subjectCode === subjectCode);
}

export function getElectivesByGroup(
  curriculum: CurriculumRecord,
  electiveGroup: string,
): CurriculumResult<readonly DeepReadonly<Subject>[]> {
  if (!isNonEmptyString(electiveGroup)) {
    return errorResult("ELECTIVE_GROUP_NOT_FOUND", "A non-empty elective group is required.");
  }
  const matches = curriculum.subjects.filter(
    (subject) => subject.isElective && subject.electiveGroup === electiveGroup,
  );
  if (matches.length === 0) {
    return errorResult("ELECTIVE_GROUP_NOT_FOUND", `Elective group '${electiveGroup}' does not exist in this curriculum.`);
  }
  return { ok: true, value: Object.freeze(matches) };
}

export function getZeroCreditSubjects(curriculum: CurriculumRecord): readonly DeepReadonly<Subject>[] {
  return Object.freeze(curriculum.subjects.filter((subject) => subject.credits === 0));
}

export function selectSubjects(
  curriculum: CurriculumRecord,
  subjectCodes: readonly string[],
): CurriculumResult<readonly DeepReadonly<Subject>[]> {
  const seen = new Set<string>();
  const selected: DeepReadonly<Subject>[] = [];
  const selectedElectives = new Set<string>();

  for (const subjectCode of subjectCodes) {
    if (seen.has(subjectCode)) {
      return errorResult("DUPLICATE_SUBJECT_SELECTION", `Subject '${subjectCode}' was selected more than once.`);
    }
    seen.add(subjectCode);

    const subject = getSubjectByCode(curriculum, subjectCode);
    if (!subject) {
      return errorResult("UNKNOWN_SUBJECT_CODE", `Subject '${subjectCode}' is not in this curriculum.`);
    }
    if (subject.isElective && subject.electiveGroup) {
      if (selectedElectives.has(subject.electiveGroup)) {
        return errorResult(
          "MULTIPLE_ELECTIVES_SELECTED",
          `More than one subject was selected from elective group '${subject.electiveGroup}'.`,
        );
      }
      selectedElectives.add(subject.electiveGroup);
    }
    selected.push(subject);
  }

  return { ok: true, value: Object.freeze(selected) };
}
