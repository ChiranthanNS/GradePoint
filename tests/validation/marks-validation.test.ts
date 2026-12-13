import { describe, expect, it } from "vitest";
import {
  validateAggregateMarks,
  validateAssessmentComponents,
  validateCieMarks,
  validateCieSeeMarks,
  validateMarksAgainstMaximum,
  validateSeeMarks,
  type AssessmentComponentInput,
} from "../../src/lib/validation/marks";

describe("marks validation", () => {
  it("accepts zero and maximum marks without applying rounding", () => {
    expect(validateMarksAgainstMaximum(0, 100).status).toBe("VALID");
    expect(validateMarksAgainstMaximum(100, 100).status).toBe("VALID");
    expect(validateMarksAgainstMaximum(12.375, 20, { allowDecimals: true }).value).toBe(12.375);
    expect(validateMarksAgainstMaximum(12.375, 20).status).toBe("UNSUPPORTED");
    expect(validateMarksAgainstMaximum(12.375, 20, { allowDecimals: false }).errors).toContainEqual(
      expect.objectContaining({ code: "DECIMAL_MARKS_NOT_ALLOWED" }),
    );
  });

  it.each([
    [-0.01, 10, "MARKS_BELOW_ZERO"],
    [10.01, 10, "MARKS_ABOVE_MAXIMUM"],
    ["ten", 10, "MARKS_NOT_NUMERIC"],
    [Number.NaN, 10, "MARKS_NOT_FINITE"],
  ])("rejects invalid marks %s", (marks, maximum, code) => {
    expect(validateMarksAgainstMaximum(marks, maximum)).toMatchObject({
      status: "INVALID",
      errors: [{ code }],
    });
  });

  it("rejects an invalid assessment maximum", () => {
    expect(validateMarksAgainstMaximum(2, -1)).toMatchObject({
      status: "INVALID",
      errors: [{ code: "INVALID_MAXIMUM" }],
    });
  });

  it("distinguishes a missing value from zero", () => {
    expect(validateMarksAgainstMaximum(undefined, 10).status).toBe("INCOMPLETE");
    expect(validateMarksAgainstMaximum(null, 10).errors).toContainEqual(expect.objectContaining({ code: "MARKS_MISSING" }));
  });

  it("validates CIE, SEE, and aggregate marks independently", () => {
    expect(validateCieMarks(20, 50).status).toBe("VALID");
    expect(validateSeeMarks(45, 50).status).toBe("VALID");
    expect(validateAggregateMarks(65, 100).status).toBe("VALID");
    expect(validateCieSeeMarks({ cie: 20, cieMaximum: 50, see: 51, seeMaximum: 50 }).see.status).toBe("INVALID");
    expect(validateCieSeeMarks({
      cie: 20.5,
      cieMaximum: 50,
      cieAllowDecimals: true,
      see: 45,
      seeMaximum: 50,
    }).cie.value).toBe(20.5);
  });

  it("preserves actual, estimated, and hypothetical input kinds", () => {
    expect(validateMarksAgainstMaximum(4, 10).kind).toBe("ACTUAL");
    expect(validateMarksAgainstMaximum(4, 10, { kind: "ESTIMATED" }).status).toBe("ESTIMATED");
    expect(validateMarksAgainstMaximum(4, 10, { kind: "HYPOTHETICAL" }).status).toBe("HYPOTHETICAL");
    expect(validateMarksAgainstMaximum(4, 10, { kind: "OTHER" as never }).status).toBe("INVALID");
  });

  it.each([
    ["ABSENT", "ABSENT"],
    ["WITHHELD", "WITHHELD"],
  ] as const)("preserves the %s result state", (state, expected) => {
    expect(validateMarksAgainstMaximum({ state }, 10).status).toBe(expected);
  });

  it("detects missing required components and validates different component maxima", () => {
    const components: AssessmentComponentInput[] = [
      { id: "test-1", maximum: 20, marks: 15 },
      { id: "assignment", maximum: 10, marks: 8.5, allowDecimals: true },
    ];
    const result = validateAssessmentComponents(components, ["test-1", "assignment", "test-2"]);
    expect(result.status).toBe("INCOMPLETE");
    expect(result.missingComponentIds).toEqual(["test-2"]);
    expect(result.components.map((component) => component.result.status)).toEqual(["VALID", "VALID"]);
  });

  it("reports duplicate and malformed component structures", () => {
    const result = validateAssessmentComponents([
      { id: "test", maximum: 10, marks: 3 },
      { id: "test", maximum: -1, marks: 4 },
      { id: "lab", maximum: 5 },
    ]);
    expect(result.status).toBe("INVALID");
    expect(result.errors.map((error) => error.code)).toContain("DUPLICATE_COMPONENT_ID");
    expect(result.errors.map((error) => error.code)).toContain("INVALID_MAXIMUM");
    expect(result.missingComponentIds).toEqual([]);
  });
});
