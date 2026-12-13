/**
 * Policy-dependent grade conversion boundary.
 * No thresholds or mappings are defined in this module; verified policy
 * categories and an exact policy identity are mandatory inputs.
 */

import type { Grade } from "../../types/academic";
import {
  resolveVerifiedPolicyCategory,
  type AcademicPolicyQuery,
  type AcademicPolicyRegistry,
  type PolicyErrorCode,
  type PolicyResult,
  type ValidatedAcademicPolicy,
} from "../policies/registry";
import {
  validateMarksAgainstMaximum,
  type MarkKind,
  type MarkValidationStatus,
} from "../validation/marks";

export type GradeConversionStatus =
  | MarkValidationStatus
  | "POLICY_UNVERIFIED"
  | "UNSUPPORTED";

export type GradeConversionErrorCode =
  | import("../validation/marks").MarkValidationErrorCode
  | PolicyErrorCode
  | "POLICY_NOT_FULLY_VERIFIED"
  | "GRADE_NOT_DEFINED"
  | "GRADE_POINT_NOT_DEFINED"
  | "AMBIGUOUS_GRADE_THRESHOLD"
  | "INVALID_POLICY_DATA";

export interface GradeConversionError {
  code: GradeConversionErrorCode;
  message: string;
}

export interface GradeConversionOptions {
  kind?: MarkKind;
  allowDecimals?: boolean;
}

export interface GradeConversionResult {
  status: GradeConversionStatus;
  officialEligible: boolean;
  marks?: number;
  maximum?: number;
  grade?: Grade;
  gradePoint?: number;
  errors: readonly GradeConversionError[];
  policy?: ValidatedAcademicPolicy;
}

export interface GradePointLookupResult {
  status: "VALID" | "POLICY_UNVERIFIED" | "UNSUPPORTED";
  officialEligible: boolean;
  grade: Grade;
  gradePoint?: number;
  errors: readonly GradeConversionError[];
  policy?: ValidatedAcademicPolicy;
}

type GradeThresholdRow = { grade: Grade; minimumMarks: number };
type GradePointRow = { grade: Grade; gradePoint: number };

function conversionError(
  status: "POLICY_UNVERIFIED" | "UNSUPPORTED",
  code: GradeConversionErrorCode,
  message: string,
  policy?: ValidatedAcademicPolicy,
): GradeConversionResult {
  return { status, officialEligible: false, errors: [{ code, message }], ...(policy ? { policy } : {}) };
}

function policyFailure(
  result: PolicyResult<unknown>,
): GradeConversionResult | undefined {
  if (result.ok) return undefined;
  const unverified = result.error.code === "POLICY_CATEGORY_UNVERIFIED";
  return conversionError(
    unverified ? "POLICY_UNVERIFIED" : "UNSUPPORTED",
    result.error.code,
    result.error.message,
  );
}

function isThresholdRows(data: unknown): data is GradeThresholdRow[] {
  return Array.isArray(data) && data.length > 0 && data.every((row) => {
    if (typeof row !== "object" || row === null) return false;
    const record = row as Record<string, unknown>;
    const minimumMarks = record.minimumMarks;
    return typeof record.grade === "string" && typeof minimumMarks === "number" &&
      Number.isFinite(minimumMarks) && minimumMarks >= 0;
  });
}

function isGradePointRows(data: unknown): data is GradePointRow[] {
  return Array.isArray(data) && data.length > 0 && data.every((row) => {
    if (typeof row !== "object" || row === null) return false;
    const record = row as Record<string, unknown>;
    const gradePoint = record.gradePoint;
    return typeof record.grade === "string" && typeof gradePoint === "number" &&
      Number.isFinite(gradePoint) && gradePoint >= 0;
  });
}

function asPolicyDataError(policy: ValidatedAcademicPolicy): GradeConversionResult {
  return conversionError("UNSUPPORTED", "INVALID_POLICY_DATA", "Verified grade policy data has an invalid shape.", policy);
}

/** Convert marks only when the exact policy and both required categories resolve. */
export function marksToGrade(
  marks: unknown,
  maximum: unknown,
  query: AcademicPolicyQuery,
  registry?: AcademicPolicyRegistry,
  options: GradeConversionOptions = {},
): GradeConversionResult {
  const markResult = validateMarksAgainstMaximum(marks, maximum, {
    kind: options.kind,
    allowDecimals: options.allowDecimals,
  });
  if (markResult.status === "INVALID" || markResult.status === "INCOMPLETE" ||
      markResult.status === "ABSENT" || markResult.status === "WITHHELD" || markResult.status === "UNSUPPORTED") {
    return {
      status: markResult.status,
      officialEligible: false,
      ...(markResult.value === undefined ? {} : { marks: markResult.value }),
      ...(markResult.maximum === undefined ? {} : { maximum: markResult.maximum }),
      errors: markResult.errors.map(({ code, message }) => ({ code, message })),
    };
  }

  const thresholds = resolveVerifiedPolicyCategory(query, "gradeThresholds", registry);
  const thresholdFailure = policyFailure(thresholds);
  if (thresholdFailure) return thresholdFailure;
  if (!thresholds.ok) return thresholdFailure!;

  const points = resolveVerifiedPolicyCategory(query, "gradePointMapping", registry);
  const pointsFailure = policyFailure(points);
  if (pointsFailure) return pointsFailure;
  if (!points.ok) return pointsFailure!;

  if (markResult.value !== undefined && !Number.isInteger(markResult.value)) {
    const precision = resolveVerifiedPolicyCategory(query, "roundingPrecision", registry);
    const precisionFailure = policyFailure(precision);
    if (precisionFailure) return precisionFailure;
    if (!precision.ok) return precisionFailure!;
  }

  const thresholdData = thresholds.value.config.data;
  const pointData = points.value.config.data;
  if (!isThresholdRows(thresholdData) || !isGradePointRows(pointData)) {
    return asPolicyDataError(thresholds.value.policy);
  }

  const eligibleThresholds = thresholdData.filter((threshold) => threshold.minimumMarks <= markResult.value!);
  if (eligibleThresholds.length === 0) {
    return conversionError("UNSUPPORTED", "GRADE_NOT_DEFINED", "The verified policy defines no grade threshold met by these marks.", thresholds.value.policy);
  }
  const highestThreshold = Math.max(...eligibleThresholds.map(({ minimumMarks }) => minimumMarks));
  const winningThresholds = eligibleThresholds.filter(({ minimumMarks }) => minimumMarks === highestThreshold);
  if (new Set(winningThresholds.map(({ grade }) => grade)).size !== 1) {
    return conversionError("UNSUPPORTED", "AMBIGUOUS_GRADE_THRESHOLD", "Multiple grades share the highest eligible threshold.", thresholds.value.policy);
  }
  const grade = winningThresholds[0].grade;
  const mapping = pointData.find((row) => row.grade === grade);
  if (!mapping) {
    return conversionError("UNSUPPORTED", "GRADE_POINT_NOT_DEFINED", `No verified grade-point mapping is defined for grade '${grade}'.`, thresholds.value.policy);
  }

  const policy = thresholds.value.policy;
  const policyFullyVerified = policy.verificationStatus === "VERIFIED" && points.value.policy.verificationStatus === "VERIFIED";
  const status: GradeConversionStatus = !policyFullyVerified
    ? "POLICY_UNVERIFIED"
    : markResult.status;
  return {
    status,
    officialEligible: policyFullyVerified && markResult.kind === "ACTUAL",
    marks: markResult.value,
    maximum: markResult.maximum,
    grade,
    gradePoint: mapping.gradePoint,
    errors: !policyFullyVerified
      ? [{ code: "POLICY_NOT_FULLY_VERIFIED", message: "Required categories are verified, but the complete policy is not verified; this result is non-official." }]
      : [],
    policy,
  };
}

/** Look up one grade point using the exact policy's verified mapping category. */
export function gradeToGradePoint(
  grade: Grade,
  query: AcademicPolicyQuery,
  registry?: AcademicPolicyRegistry,
): GradePointLookupResult {
  const resolved = resolveVerifiedPolicyCategory(query, "gradePointMapping", registry);
  if (!resolved.ok) {
    const unverified = resolved.error.code === "POLICY_CATEGORY_UNVERIFIED";
    return {
      status: unverified ? "POLICY_UNVERIFIED" : "UNSUPPORTED",
      officialEligible: false,
      grade,
      errors: [{ code: resolved.error.code, message: resolved.error.message }],
    };
  }
  if (!isGradePointRows(resolved.value.config.data)) {
    return {
      status: "UNSUPPORTED",
      officialEligible: false,
      grade,
      errors: [{ code: "INVALID_POLICY_DATA", message: "Verified grade-point mapping has an invalid shape." }],
      policy: resolved.value.policy,
    };
  }
  const row = resolved.value.config.data.find((entry) => entry.grade === grade);
  if (!row) {
    return {
      status: "UNSUPPORTED",
      officialEligible: false,
      grade,
      errors: [{ code: "GRADE_POINT_NOT_DEFINED", message: `No verified grade-point mapping is defined for grade '${grade}'.` }],
      policy: resolved.value.policy,
    };
  }
  const policyFullyVerified = resolved.value.policy.verificationStatus === "VERIFIED";
  return {
    status: policyFullyVerified ? "VALID" : "POLICY_UNVERIFIED",
    officialEligible: policyFullyVerified,
    grade,
    gradePoint: row.gradePoint,
    errors: policyFullyVerified ? [] : [{
      code: "POLICY_NOT_FULLY_VERIFIED",
      message: "The mapping category is verified, but the complete policy is not verified; this result is non-official.",
    }],
    policy: resolved.value.policy,
  };
}
