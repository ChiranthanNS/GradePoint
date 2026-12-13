import draftPolicy from "../../data/academic-policies/vvce-2022-draft.json";
import type { Grade } from "../../types/academic";

export const POLICY_CATEGORY_IDS = [
  "gradeThresholds",
  "gradePointMapping",
  "cieSeePassingRequirements",
  "overallPassingRequirements",
  "assessmentComponents",
  "sgpaCgpaRules",
  "roundingPrecision",
  "absentFailedTreatment",
  "backlogRepeatTreatment",
  "degreeClassification",
] as const;

export type PolicyCategoryId = (typeof POLICY_CATEGORY_IDS)[number];
export type CategoryVerificationStatus = "VERIFIED" | "UNVERIFIED";
export type PolicyVerificationStatus = "VERIFIED" | "PARTIALLY_VERIFIED" | "UNVERIFIED";

export interface PolicyCategoryConfig {
  verificationStatus: CategoryVerificationStatus;
  sourceDocument: string | null;
  sourcePageOrSection: string | null;
  data?: unknown;
}

export interface AcademicPolicyConfig {
  policyId: string;
  schemeId: string;
  admissionBatch: string;
  /** Null means the effective year has not been confirmed. */
  effectiveAcademicYear: string | null;
  /** "ALL" must be explicitly stated by a source; null means unknown scope. */
  applicableBranches: readonly string[] | "ALL" | null;
  /** "ALL" must be explicit; null means course-type scope is not established. */
  applicableCourseTypes: readonly string[] | "ALL" | null;
  /** Software configuration version, not an academic regulation version. */
  policyVersion: string;
  verificationStatus: PolicyVerificationStatus;
  sourceDocument: string | null;
  sourcePageOrSection: string | null;
  categories: Record<PolicyCategoryId, PolicyCategoryConfig>;
}

export type ReadonlyPolicy<T> = T extends readonly (infer Item)[]
  ? readonly ReadonlyPolicy<Item>[]
  : T extends object
    ? { readonly [Key in keyof T]: ReadonlyPolicy<T[Key]> }
    : T;

export type ValidatedAcademicPolicy = ReadonlyPolicy<AcademicPolicyConfig>;
export type AcademicPolicyRegistry = readonly ValidatedAcademicPolicy[];

export type PolicyErrorCode =
  | "INVALID_POLICY_JSON"
  | "INVALID_POLICY_STRUCTURE"
  | "INVALID_POLICY_VERSION"
  | "INVALID_GRADE_THRESHOLDS"
  | "INVALID_GRADE_MAPPING"
  | "UNSUPPORTED_BATCH"
  | "POLICY_NOT_FOUND"
  | "POLICY_AMBIGUOUS"
  | "POLICY_IDENTITY_INCOMPLETE"
  | "POLICY_NOT_APPLICABLE"
  | "DUPLICATE_POLICY_ID"
  | "POLICY_CATEGORY_UNVERIFIED";

export interface PolicyValidationIssue {
  code: PolicyErrorCode;
  path: string;
  message: string;
}

export interface PolicyRegistryError {
  code: PolicyErrorCode;
  message: string;
  issues?: readonly PolicyValidationIssue[];
}

export type PolicyResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: PolicyRegistryError };

export interface AcademicPolicyQuery {
  schemeId: string;
  admissionBatch: string;
  effectiveAcademicYear: string;
  branch: string;
  courseType: string;
}

export interface PolicyCategoryVerification {
  category: PolicyCategoryId;
  verificationStatus: CategoryVerificationStatus;
  verified: boolean;
  sourceDocument: string | null;
  sourcePageOrSection: string | null;
}

export interface ResolvedPolicyCategory {
  policy: ValidatedAcademicPolicy;
  category: PolicyCategoryId;
  config: ReadonlyPolicy<PolicyCategoryConfig>;
  /** A category-level verification never makes a partially verified policy official. */
  officialEligible: boolean;
}

const validGrades = new Set<Grade>(["O", "A+", "A", "B+", "B", "C", "P", "F", "Ab"]);
const policyVersionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const batchPattern = /^\d{4}$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isNonEmptyString(value);
}

function isCategoryStatus(value: unknown): value is CategoryVerificationStatus {
  return value === "VERIFIED" || value === "UNVERIFIED";
}

function isPolicyStatus(value: unknown): value is PolicyVerificationStatus {
  return value === "VERIFIED" || value === "PARTIALLY_VERIFIED" || value === "UNVERIFIED";
}

function deepFreeze<T>(value: T): ReadonlyPolicy<T> {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const nested of Object.values(value)) deepFreeze(nested);
  }
  return value as ReadonlyPolicy<T>;
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function policyError<T>(
  code: PolicyErrorCode,
  message: string,
  issues?: readonly PolicyValidationIssue[],
): PolicyResult<T> {
  return { ok: false, error: { code, message, ...(issues ? { issues } : {}) } };
}

function addIssue(
  issues: PolicyValidationIssue[],
  code: PolicyErrorCode,
  path: string,
  message: string,
): void {
  issues.push({ code, path, message });
}

function isValidCategoryData(
  category: PolicyCategoryId,
  data: unknown,
  path: string,
  issues: PolicyValidationIssue[],
): void {
  if (category === "gradeThresholds") {
    if (!Array.isArray(data) || data.length === 0) {
      addIssue(issues, "INVALID_GRADE_THRESHOLDS", path, "Grade thresholds must be a non-empty array when supplied.");
      return;
    }
    const seenGrades = new Set<string>();
    data.forEach((row, index) => {
      const rowPath = `${path}[${index}]`;
      if (!isObject(row) || typeof row.grade !== "string" || !validGrades.has(row.grade as Grade)) {
        addIssue(issues, "INVALID_GRADE_THRESHOLDS", `${rowPath}.grade`, "Threshold grade is not a supported grade label.");
      } else if (seenGrades.has(row.grade)) {
        addIssue(issues, "INVALID_GRADE_THRESHOLDS", `${rowPath}.grade`, `Duplicate threshold grade '${row.grade}'.`);
      } else {
        seenGrades.add(row.grade);
      }
      if (!isObject(row) || typeof row.minimumMarks !== "number" || !Number.isFinite(row.minimumMarks) || row.minimumMarks < 0) {
        addIssue(issues, "INVALID_GRADE_THRESHOLDS", `${rowPath}.minimumMarks`, "Minimum marks must be finite and non-negative.");
      }
    });
    return;
  }

  if (category === "gradePointMapping") {
    if (!Array.isArray(data) || data.length === 0) {
      addIssue(issues, "INVALID_GRADE_MAPPING", path, "Grade-point mapping must be a non-empty array when supplied.");
      return;
    }
    const seenGrades = new Set<string>();
    data.forEach((row, index) => {
      const rowPath = `${path}[${index}]`;
      if (!isObject(row) || typeof row.grade !== "string" || !validGrades.has(row.grade as Grade)) {
        addIssue(issues, "INVALID_GRADE_MAPPING", `${rowPath}.grade`, "Mapping grade is not a supported grade label.");
      } else if (seenGrades.has(row.grade)) {
        addIssue(issues, "INVALID_GRADE_MAPPING", `${rowPath}.grade`, `Duplicate grade mapping '${row.grade}'.`);
      } else {
        seenGrades.add(row.grade);
      }
      if (
        !isObject(row) ||
        typeof row.gradePoint !== "number" ||
        !Number.isFinite(row.gradePoint) ||
        row.gradePoint < 0
      ) {
        addIssue(issues, "INVALID_GRADE_MAPPING", `${rowPath}.gradePoint`, "Grade point must be finite and non-negative.");
      }
    });
    return;
  }

  if (!isObject(data) && !Array.isArray(data)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", path, "Policy category data must be an object or array.");
  }
}

function calculatedPolicyStatus(categories: Record<string, unknown>): PolicyVerificationStatus {
  const statuses = POLICY_CATEGORY_IDS.map((category) => {
    const config = categories[category];
    return isObject(config) && config.verificationStatus === "VERIFIED";
  });
  const verifiedCount = statuses.filter(Boolean).length;
  if (verifiedCount === 0) return "UNVERIFIED";
  if (verifiedCount === POLICY_CATEGORY_IDS.length) return "VERIFIED";
  return "PARTIALLY_VERIFIED";
}

export function validateAcademicPolicyConfig(raw: unknown): PolicyResult<ValidatedAcademicPolicy> {
  const issues: PolicyValidationIssue[] = [];
  if (!isObject(raw)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$", "Policy configuration must be an object.");
    return policyError("INVALID_POLICY_STRUCTURE", "Policy configuration is not an object.", issues);
  }

  if (!isNonEmptyString(raw.policyId)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.policyId", "Policy ID is required.");
  }
  if (!isNonEmptyString(raw.schemeId)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.schemeId", "Scheme ID is required.");
  }
  if (!isNonEmptyString(raw.admissionBatch)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.admissionBatch", "Admission batch is required.");
  } else if (!batchPattern.test(raw.admissionBatch)) {
    addIssue(issues, "UNSUPPORTED_BATCH", "$.admissionBatch", "Admission batch must be a four-digit year identifier.");
  }
  if (!(raw.effectiveAcademicYear === null || isNonEmptyString(raw.effectiveAcademicYear))) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.effectiveAcademicYear", "Effective academic year must be specified or null if unknown.");
  }
  if (raw.applicableBranches !== null && raw.applicableBranches !== "ALL") {
    if (!Array.isArray(raw.applicableBranches) || raw.applicableBranches.length === 0) {
      addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.applicableBranches", "Branch scope must be ALL, a non-empty list, or null if unknown.");
    } else {
      const branches = new Set<string>();
      raw.applicableBranches.forEach((branch, index) => {
        if (!isNonEmptyString(branch)) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `$.applicableBranches[${index}]`, "Branch codes must be non-empty strings.");
        } else if (branches.has(branch)) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `$.applicableBranches[${index}]`, `Duplicate branch scope '${branch}'.`);
        } else {
          branches.add(branch);
        }
      });
    }
  }
  if (raw.applicableCourseTypes !== null && raw.applicableCourseTypes !== "ALL") {
    if (!Array.isArray(raw.applicableCourseTypes) || raw.applicableCourseTypes.length === 0) {
      addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.applicableCourseTypes", "Course-type scope must be ALL, a non-empty list, or null if unknown.");
    } else {
      const courseTypes = new Set<string>();
      raw.applicableCourseTypes.forEach((courseType, index) => {
        if (!isNonEmptyString(courseType)) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `$.applicableCourseTypes[${index}]`, "Course types must be non-empty strings.");
        } else if (courseTypes.has(courseType)) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `$.applicableCourseTypes[${index}]`, `Duplicate course type '${courseType}'.`);
        } else {
          courseTypes.add(courseType);
        }
      });
    }
  }
  if (!isNonEmptyString(raw.policyVersion) || !policyVersionPattern.test(raw.policyVersion)) {
    addIssue(issues, "INVALID_POLICY_VERSION", "$.policyVersion", "Policy version must use major.minor.patch format.");
  }
  if (!isPolicyStatus(raw.verificationStatus)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.verificationStatus", "Verification status is invalid.");
  }
  for (const field of ["sourceDocument", "sourcePageOrSection"] as const) {
    if (!isNullableString(raw[field])) {
      addIssue(issues, "INVALID_POLICY_STRUCTURE", `$.${field}`, "Source metadata must be a non-empty string or null.");
    }
  }
  if (!isObject(raw.categories)) {
    addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.categories", "All policy categories must be represented.");
  } else {
    for (const category of POLICY_CATEGORY_IDS) {
      const categoryPath = `$.categories.${category}`;
      const config = raw.categories[category];
      if (!isObject(config)) {
        addIssue(issues, "INVALID_POLICY_STRUCTURE", categoryPath, "Policy category configuration is required.");
        continue;
      }
      if (!isCategoryStatus(config.verificationStatus)) {
        addIssue(issues, "INVALID_POLICY_STRUCTURE", `${categoryPath}.verificationStatus`, "Category status must be VERIFIED or UNVERIFIED.");
      }
      for (const field of ["sourceDocument", "sourcePageOrSection"] as const) {
        if (!isNullableString(config[field])) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `${categoryPath}.${field}`, "Category source metadata must be a non-empty string or null.");
        }
      }
      const hasData = Object.prototype.hasOwnProperty.call(config, "data");
      if (config.verificationStatus === "VERIFIED") {
        if (!hasData) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `${categoryPath}.data`, "Verified categories require data.");
        }
        if (!isNonEmptyString(config.sourceDocument)) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `${categoryPath}.sourceDocument`, "Verified categories require a source document.");
        }
        if (!isNonEmptyString(config.sourcePageOrSection)) {
          addIssue(issues, "INVALID_POLICY_STRUCTURE", `${categoryPath}.sourcePageOrSection`, "Verified categories require a source page or section.");
        }
      }
      if (hasData) isValidCategoryData(category, config.data, `${categoryPath}.data`, issues);
    }

    const unknownCategories = Object.keys(raw.categories).filter(
      (category) => !POLICY_CATEGORY_IDS.includes(category as PolicyCategoryId),
    );
    unknownCategories.forEach((category) => {
      addIssue(issues, "INVALID_POLICY_STRUCTURE", `$.categories.${category}`, "Unknown policy category.");
    });

    const expectedStatus = calculatedPolicyStatus(raw.categories);
    if (raw.verificationStatus !== expectedStatus) {
      addIssue(
        issues,
        "INVALID_POLICY_STRUCTURE",
        "$.verificationStatus",
        `Aggregate status must be ${expectedStatus} based on category statuses.`,
      );
    }
    if (expectedStatus === "VERIFIED") {
      if (raw.effectiveAcademicYear === null) {
        addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.effectiveAcademicYear", "Fully verified policies require an effective academic year.");
      }
      if (raw.applicableBranches === null) {
        addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.applicableBranches", "Fully verified policies require an explicit branch scope.");
      }
      if (raw.applicableCourseTypes === null) {
        addIssue(issues, "INVALID_POLICY_STRUCTURE", "$.applicableCourseTypes", "Fully verified policies require an explicit course-type scope.");
      }
      if (!isNonEmptyString(raw.sourceDocument) || !isNonEmptyString(raw.sourcePageOrSection)) {
        addIssue(issues, "INVALID_POLICY_STRUCTURE", "$", "Fully verified policies require root source document and page/section metadata.");
      }
    }
  }

  if (issues.length > 0) {
    const mainCode = issues.find((entry) => entry.code === "INVALID_POLICY_VERSION")?.code ??
      issues.find((entry) => entry.code === "UNSUPPORTED_BATCH")?.code ??
      issues.find((entry) => entry.code === "INVALID_GRADE_MAPPING")?.code ??
      issues.find((entry) => entry.code === "INVALID_GRADE_THRESHOLDS")?.code ??
      "INVALID_POLICY_STRUCTURE";
    return policyError(mainCode, "Policy configuration failed runtime validation.", issues);
  }

  try {
    return { ok: true, value: deepFreeze(cloneJson(raw) as unknown as AcademicPolicyConfig) };
  } catch {
    const serializationIssue: PolicyValidationIssue = {
      code: "INVALID_POLICY_STRUCTURE",
      path: "$",
      message: "Policy configuration must be JSON-serializable.",
    };
    return policyError("INVALID_POLICY_STRUCTURE", "Policy configuration is not JSON-serializable.", [serializationIssue]);
  }
}

export function loadAcademicPolicyConfig(raw: unknown): PolicyResult<ValidatedAcademicPolicy> {
  return validateAcademicPolicyConfig(raw);
}

export function parseAcademicPolicyConfig(jsonText: string): PolicyResult<ValidatedAcademicPolicy> {
  let raw: unknown;
  try {
    raw = JSON.parse(jsonText) as unknown;
  } catch {
    return policyError("INVALID_POLICY_JSON", "Policy JSON text could not be parsed.");
  }
  return validateAcademicPolicyConfig(raw);
}

const validatedDraftPolicy = validateAcademicPolicyConfig(draftPolicy);
if (!validatedDraftPolicy.ok) {
  throw new Error(`Built-in academic policy draft is invalid: ${validatedDraftPolicy.error.message}`);
}

export const DEFAULT_ACADEMIC_POLICY_REGISTRY: AcademicPolicyRegistry = Object.freeze([
  validatedDraftPolicy.value,
]);

export function registerAcademicPolicyConfig(
  raw: unknown,
  registry: AcademicPolicyRegistry = DEFAULT_ACADEMIC_POLICY_REGISTRY,
): PolicyResult<AcademicPolicyRegistry> {
  const validated = validateAcademicPolicyConfig(raw);
  if (!validated.ok) return validated;
  if (registry.some((policy) => policy.policyId === validated.value.policyId)) {
    return policyError("DUPLICATE_POLICY_ID", `Policy ID '${validated.value.policyId}' is already registered.`);
  }
  return { ok: true, value: Object.freeze([...registry, validated.value]) };
}

export function getAcademicPolicyBySchemeAndBatch(
  schemeId: string,
  admissionBatch: string,
  registry: AcademicPolicyRegistry = DEFAULT_ACADEMIC_POLICY_REGISTRY,
): PolicyResult<ValidatedAcademicPolicy> {
  if (!isNonEmptyString(admissionBatch) || !batchPattern.test(admissionBatch)) {
    return policyError("UNSUPPORTED_BATCH", `Admission batch '${String(admissionBatch)}' is unsupported.`);
  }
  const matches = registry.filter(
    (policy) => policy.schemeId === schemeId && policy.admissionBatch === admissionBatch,
  );
  if (matches.length === 0) {
    return policyError("POLICY_NOT_FOUND", `No policy is registered for ${schemeId}/${admissionBatch}.`);
  }
  if (matches.length > 1) {
    return policyError("POLICY_AMBIGUOUS", `More than one policy is registered for ${schemeId}/${admissionBatch}; use the exact year and branch resolver.`);
  }
  return { ok: true, value: matches[0] };
}

function branchScopeMatches(
  scope: ValidatedAcademicPolicy["applicableBranches"],
  branch: string,
): boolean {
  return scope === "ALL" || (Array.isArray(scope) && scope.includes(branch));
}

function courseTypeScopeMatches(
  scope: ValidatedAcademicPolicy["applicableCourseTypes"],
  courseType: string,
): boolean {
  return scope === "ALL" || (Array.isArray(scope) && scope.includes(courseType));
}

export function resolveAcademicPolicy(
  query: AcademicPolicyQuery,
  registry: AcademicPolicyRegistry = DEFAULT_ACADEMIC_POLICY_REGISTRY,
): PolicyResult<ValidatedAcademicPolicy> {
  if (!query || !isNonEmptyString(query.schemeId) || !isNonEmptyString(query.effectiveAcademicYear) || !isNonEmptyString(query.branch) || !isNonEmptyString(query.courseType)) {
    return policyError("INVALID_POLICY_STRUCTURE", "Scheme, effective year, branch, and course type are required for exact policy resolution.");
  }
  if (!isNonEmptyString(query.admissionBatch) || !batchPattern.test(query.admissionBatch)) {
    return policyError("UNSUPPORTED_BATCH", `Admission batch '${String(query.admissionBatch)}' is unsupported.`);
  }

  const batchMatches = registry.filter(
    (policy) => policy.schemeId === query.schemeId && policy.admissionBatch === query.admissionBatch,
  );
  if (batchMatches.length === 0) {
    return policyError("POLICY_NOT_FOUND", `No policy is registered for ${query.schemeId}/${query.admissionBatch}.`);
  }

  const yearMatches = batchMatches.filter((policy) => policy.effectiveAcademicYear === query.effectiveAcademicYear);
  if (yearMatches.length === 0) {
    if (batchMatches.some((policy) => policy.effectiveAcademicYear === null)) {
      return policyError("POLICY_IDENTITY_INCOMPLETE", "Registered policy has no verified effective academic year.");
    }
    return policyError("POLICY_NOT_APPLICABLE", "No policy matches the requested effective academic year.");
  }

  const branchMatches = yearMatches.filter((policy) => branchScopeMatches(policy.applicableBranches, query.branch));
  if (branchMatches.length === 0) {
    if (yearMatches.some((policy) => policy.applicableBranches === null)) {
      return policyError("POLICY_IDENTITY_INCOMPLETE", "Registered policy has no verified branch scope.");
    }
    return policyError("POLICY_NOT_APPLICABLE", "No policy applies to the requested branch.");
  }
  const courseMatches = branchMatches.filter((policy) => courseTypeScopeMatches(policy.applicableCourseTypes, query.courseType));
  if (courseMatches.length === 0) {
    if (branchMatches.some((policy) => policy.applicableCourseTypes === null)) {
      return policyError("POLICY_IDENTITY_INCOMPLETE", "Registered policy has no verified course-type scope.");
    }
    return policyError("POLICY_NOT_APPLICABLE", "No policy applies to the requested course type.");
  }
  if (courseMatches.length > 1) {
    return policyError("POLICY_AMBIGUOUS", "Multiple policies match the exact scheme, batch, year, branch, and course type.");
  }
  return { ok: true, value: courseMatches[0] };
}

export function getPolicyCategoryVerification(
  policy: ValidatedAcademicPolicy | AcademicPolicyConfig,
  category: PolicyCategoryId,
): PolicyResult<PolicyCategoryVerification> {
  if (!POLICY_CATEGORY_IDS.includes(category)) {
    return policyError("INVALID_POLICY_STRUCTURE", `Unknown policy category '${String(category)}'.`);
  }
  const config = policy.categories[category];
  if (!config) {
    return policyError("INVALID_POLICY_STRUCTURE", `Policy category '${category}' is missing.`);
  }
  return {
    ok: true,
    value: {
      category,
      verificationStatus: config.verificationStatus,
      verified: config.verificationStatus === "VERIFIED",
      sourceDocument: config.sourceDocument,
      sourcePageOrSection: config.sourcePageOrSection,
    },
  };
}

export function resolveVerifiedPolicyCategory(
  query: AcademicPolicyQuery,
  category: PolicyCategoryId,
  registry: AcademicPolicyRegistry = DEFAULT_ACADEMIC_POLICY_REGISTRY,
): PolicyResult<ResolvedPolicyCategory> {
  const resolved = resolveAcademicPolicy(query, registry);
  if (!resolved.ok) return resolved;
  const categoryConfig = resolved.value.categories[category];
  if (!categoryConfig || categoryConfig.verificationStatus !== "VERIFIED") {
    return policyError("POLICY_CATEGORY_UNVERIFIED", `Policy category '${category}' is not verified for official use.`);
  }
  return {
    ok: true,
    value: {
      policy: resolved.value,
      category,
      config: categoryConfig,
      officialEligible: resolved.value.verificationStatus === "VERIFIED",
    },
  };
}
