/**
 * Pure mark input validation. This module checks supplied maxima and input
 * shape only; it does not define VVCE limits, scaling, rounding, or outcomes.
 */

export type MarkKind = "ACTUAL" | "ESTIMATED" | "HYPOTHETICAL";
export type MarkValidationStatus =
  | "VALID"
  | "INVALID"
  | "INCOMPLETE"
  | "ESTIMATED"
  | "HYPOTHETICAL"
  | "ABSENT"
  | "WITHHELD"
  | "UNSUPPORTED";

export type MarkValidationErrorCode =
  | "INVALID_MAXIMUM"
  | "INVALID_MARK_KIND"
  | "MARKS_MISSING"
  | "MARKS_NOT_NUMERIC"
  | "MARKS_NOT_FINITE"
  | "MARKS_BELOW_ZERO"
  | "MARKS_ABOVE_MAXIMUM"
  | "DECIMAL_POLICY_UNSPECIFIED"
  | "DECIMAL_MARKS_NOT_ALLOWED"
  | "INVALID_ASSESSMENT_STRUCTURE"
  | "DUPLICATE_COMPONENT_ID"
  | "MISSING_COMPONENT";

export interface MarkValidationError {
  code: MarkValidationErrorCode;
  path: string;
  message: string;
}

export interface MarkValidationOptions {
  kind?: MarkKind;
  path?: string;
  /** Explicitly allow or reject fractional marks. No rounding is performed. */
  allowDecimals?: boolean;
}

export interface MarkValidationResult {
  status: MarkValidationStatus;
  /** True means the supplied record is structurally acceptable. */
  valid: boolean;
  value?: number;
  maximum?: number;
  kind: MarkKind;
  errors: readonly MarkValidationError[];
}

export interface AssessmentComponentInput {
  id: string;
  maximum: unknown;
  marks?: unknown;
  kind?: MarkKind;
  allowDecimals?: boolean;
}

export interface ValidatedAssessmentComponent {
  id: string;
  result: MarkValidationResult;
}

export interface AssessmentComponentsValidationResult {
  status: MarkValidationStatus;
  valid: boolean;
  components: readonly ValidatedAssessmentComponent[];
  missingComponentIds: readonly string[];
  errors: readonly MarkValidationError[];
}

export interface CieSeeMarksInput {
  cie: unknown;
  cieMaximum: unknown;
  see: unknown;
  seeMaximum: unknown;
  cieKind?: MarkKind;
  seeKind?: MarkKind;
  cieAllowDecimals?: boolean;
  seeAllowDecimals?: boolean;
}

export interface CieSeeMarksValidationResult {
  status: MarkValidationStatus;
  valid: boolean;
  cie: MarkValidationResult;
  see: MarkValidationResult;
  errors: readonly MarkValidationError[];
}

const defaultKind: MarkKind = "ACTUAL";

function makeResult(
  status: MarkValidationStatus,
  kind: MarkKind,
  errors: readonly MarkValidationError[] = [],
  value?: number,
  maximum?: number,
): MarkValidationResult {
  return {
    status,
    valid: status !== "INVALID" && status !== "INCOMPLETE" && status !== "UNSUPPORTED",
    kind,
    ...(value === undefined ? {} : { value }),
    ...(maximum === undefined ? {} : { maximum }),
    errors,
  };
}

function error(
  code: MarkValidationErrorCode,
  path: string,
  message: string,
): MarkValidationError {
  return { code, path, message };
}

function isMarkKind(value: unknown): value is MarkKind {
  return value === "ACTUAL" || value === "ESTIMATED" || value === "HYPOTHETICAL";
}

function isMissing(value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

function combineStatuses(statuses: readonly MarkValidationStatus[]): MarkValidationStatus {
  const priority: readonly MarkValidationStatus[] = [
    "INVALID", "UNSUPPORTED", "WITHHELD", "ABSENT", "INCOMPLETE", "HYPOTHETICAL", "ESTIMATED", "VALID",
  ];
  return priority.find((status) => statuses.includes(status)) ?? "INCOMPLETE";
}

/** Validate one mark value against an explicitly supplied maximum. */
export function validateMarksAgainstMaximum(
  marks: unknown,
  maximum: unknown,
  options: MarkValidationOptions = {},
): MarkValidationResult {
  const path = options.path ?? "marks";
  if (options.kind !== undefined && !isMarkKind(options.kind)) {
    return makeResult("INVALID", defaultKind, [error("INVALID_MARK_KIND", `${path}.kind`, "Mark kind must be ACTUAL, ESTIMATED, or HYPOTHETICAL.")]);
  }
  const kind = options.kind ?? defaultKind;
  const validMaximum = typeof maximum === "number" && Number.isFinite(maximum) && maximum >= 0;
  if (!validMaximum) {
    const maximumError = error("INVALID_MAXIMUM", `${path}.maximum`, "Maximum must be a finite, non-negative number supplied by the caller.");
    return makeResult("INVALID", kind, [maximumError]);
  }
  const numericMaximum = maximum;

  if (typeof marks === "object" && marks !== null && !Array.isArray(marks)) {
    const markRecord = marks as Record<string, unknown>;
    if (markRecord.state === "ABSENT") return makeResult("ABSENT", kind, [], undefined, numericMaximum);
    if (markRecord.state === "WITHHELD") return makeResult("WITHHELD", kind, [], undefined, numericMaximum);
    if (markRecord.state === "PRESENT" && "marks" in markRecord) marks = markRecord.marks;
  }

  if (isMissing(marks)) {
    return makeResult("INCOMPLETE", kind, [error("MARKS_MISSING", path, "Marks are missing; zero must be entered explicitly.")], undefined, numericMaximum);
  }
  if (typeof marks !== "number") {
    return makeResult("INVALID", kind, [error("MARKS_NOT_NUMERIC", path, "Marks must be supplied as a number; numeric strings are not coerced.")], undefined, numericMaximum);
  }
  if (!Number.isFinite(marks)) {
    return makeResult("INVALID", kind, [error("MARKS_NOT_FINITE", path, "Marks must be finite.")], undefined, numericMaximum);
  }
  if (marks < 0) {
    return makeResult("INVALID", kind, [error("MARKS_BELOW_ZERO", path, "Marks cannot be negative.")], marks, numericMaximum);
  }
  if (marks > numericMaximum) {
    return makeResult("INVALID", kind, [error("MARKS_ABOVE_MAXIMUM", path, "Marks cannot exceed the supplied maximum.")], marks, numericMaximum);
  }
  if (!Number.isInteger(marks) && options.allowDecimals === undefined) {
    return makeResult("UNSUPPORTED", kind, [error("DECIMAL_POLICY_UNSPECIFIED", path, "Fractional marks require an explicit decimal-input rule.")], marks, numericMaximum);
  }
  if (!Number.isInteger(marks) && options.allowDecimals === false) {
    return makeResult("INVALID", kind, [error("DECIMAL_MARKS_NOT_ALLOWED", path, "Fractional marks are not allowed by the supplied input rule.")], marks, numericMaximum);
  }
  const status: MarkValidationStatus = kind === "ESTIMATED"
    ? "ESTIMATED"
    : kind === "HYPOTHETICAL" ? "HYPOTHETICAL" : "VALID";
  return makeResult(status, kind, [], marks, numericMaximum);
}

/** Backwards-compatible name retained for callers of the original stub. */
export function validateMarks(
  marks: unknown,
  maximum: unknown,
  options: MarkValidationOptions = {},
): MarkValidationResult {
  return validateMarksAgainstMaximum(marks, maximum, options);
}

export function validateCieMarks(
  marks: unknown,
  maximum: unknown,
  options: MarkValidationOptions = {},
): MarkValidationResult {
  return validateMarksAgainstMaximum(marks, maximum, { ...options, path: options.path ?? "cieMarks" });
}

export function validateSeeMarks(
  marks: unknown,
  maximum: unknown,
  options: MarkValidationOptions = {},
): MarkValidationResult {
  return validateMarksAgainstMaximum(marks, maximum, { ...options, path: options.path ?? "seeMarks" });
}

export function validateAggregateMarks(
  marks: unknown,
  maximum: unknown,
  options: MarkValidationOptions = {},
): MarkValidationResult {
  return validateMarksAgainstMaximum(marks, maximum, { ...options, path: options.path ?? "aggregateMarks" });
}

/** Validate independent CIE and SEE inputs; no scaling or combining is done. */
export function validateCieSeeMarks(input: CieSeeMarksInput): CieSeeMarksValidationResult {
  if (!input || typeof input !== "object") {
    const invalid = makeResult("INVALID", defaultKind, [error("INVALID_ASSESSMENT_STRUCTURE", "assessment", "CIE/SEE input must be an object.")]);
    return { status: "INVALID", valid: false, cie: invalid, see: invalid, errors: invalid.errors };
  }
  const cie = validateCieMarks(input.cie, input.cieMaximum, {
    kind: input.cieKind,
    allowDecimals: input.cieAllowDecimals,
  });
  const see = validateSeeMarks(input.see, input.seeMaximum, {
    kind: input.seeKind,
    allowDecimals: input.seeAllowDecimals,
  });
  const errors = [...cie.errors, ...see.errors];
  const status = combineStatuses([cie.status, see.status]);
  return { status, valid: cie.valid && see.valid, cie, see, errors };
}

/** Validate each supplied component and report any required component absent from the structure. */
export function validateAssessmentComponents(
  components: readonly AssessmentComponentInput[],
  requiredComponentIds: readonly string[] = [],
): AssessmentComponentsValidationResult {
  const errors: MarkValidationError[] = [];
  if (!Array.isArray(components) || !Array.isArray(requiredComponentIds)) {
    const structureError = error("INVALID_ASSESSMENT_STRUCTURE", "components", "Components and required IDs must be arrays.");
    return { status: "INVALID", valid: false, components: [], missingComponentIds: [], errors: [structureError] };
  }
  const seen = new Set<string>();
  const validated: ValidatedAssessmentComponent[] = [];
  for (const [index, component] of components.entries()) {
    if (!component || typeof component !== "object" || typeof component.id !== "string" || component.id.trim() === "") {
      errors.push(error("INVALID_ASSESSMENT_STRUCTURE", `components[${index}]`, "Each component must have a non-empty ID."));
      continue;
    }
    if (seen.has(component.id)) errors.push(error("DUPLICATE_COMPONENT_ID", `components[${index}].id`, `Duplicate component ID '${component.id}'.`));
    seen.add(component.id);
    const result = validateMarksAgainstMaximum(component.marks, component.maximum, {
      kind: component.kind,
      allowDecimals: component.allowDecimals,
      path: `components[${index}].marks`,
    });
    errors.push(...result.errors);
    validated.push({ id: component.id, result });
  }
  const missingComponentIds = [...new Set(requiredComponentIds.filter((id) => !seen.has(id)))];
  for (const id of missingComponentIds) errors.push(error("MISSING_COMPONENT", `components.${id}`, `Required assessment component '${id}' is not supplied.`));
  const statuses = validated.map(({ result }) => result.status);
  if (missingComponentIds.length > 0) statuses.push("INCOMPLETE");
  if (errors.some(({ code }) => code === "INVALID_ASSESSMENT_STRUCTURE" || code === "DUPLICATE_COMPONENT_ID")) statuses.push("INVALID");
  const status = combineStatuses(statuses);
  return {
    status,
    valid: status !== "INVALID" && status !== "INCOMPLETE" && status !== "UNSUPPORTED",
    components: validated,
    missingComponentIds,
    errors,
  };
}

/** Generic credit shape validation retained for compatibility; no GPA policy is applied. */
export function validateCredits(credits: unknown): { valid: boolean; errors: string[] } {
  if (typeof credits !== "number" || !Number.isFinite(credits) || credits < 0) {
    return { valid: false, errors: ["Credits must be a finite, non-negative number."] };
  }
  return { valid: true, errors: [] };
}
