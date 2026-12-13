import { describe, expect, it } from "vitest";
import {
  gradeToGradePoint,
  marksToGrade,
} from "../../src/lib/calculations/grades";
import {
  POLICY_CATEGORY_IDS,
  registerAcademicPolicyConfig,
  type AcademicPolicyConfig,
  type PolicyCategoryId,
} from "../../src/lib/policies/registry";

const sourceDocument = "SYNTHETIC TEST FIXTURE — not an academic source";
const sourceSection = "SYNTHETIC TEST FIXTURE — not an official citation";

function makePolicy(
  batch = "2098",
  verifiedCategories: readonly PolicyCategoryId[] = POLICY_CATEGORY_IDS,
): AcademicPolicyConfig {
  const categories = Object.fromEntries(POLICY_CATEGORY_IDS.map((category) => {
    const verified = verifiedCategories.includes(category);
    const data = category === "gradeThresholds"
      ? [{ grade: "O", minimumMarks: 90 }, { grade: "P", minimumMarks: 40 }]
      : category === "gradePointMapping"
        ? [{ grade: "O", gradePoint: 10 }, { grade: "P", gradePoint: 4 }]
        : {};
    return [category, {
      verificationStatus: verified ? "VERIFIED" : "UNVERIFIED",
      sourceDocument: verified ? sourceDocument : null,
      sourcePageOrSection: verified ? sourceSection : null,
      ...(verified ? { data } : {}),
    }];
  })) as AcademicPolicyConfig["categories"];

  const verifiedCount = verifiedCategories.length;
  return {
    policyId: `synthetic-${batch}-policy`,
    schemeId: `SYNTHETIC-${batch}`,
    admissionBatch: batch,
    effectiveAcademicYear: "2098-2099",
    applicableBranches: ["SYNTHETIC"],
    applicableCourseTypes: ["SYNTHETIC"],
    policyVersion: "1.0.0",
    verificationStatus: verifiedCount === 0 ? "UNVERIFIED" : verifiedCount === POLICY_CATEGORY_IDS.length ? "VERIFIED" : "PARTIALLY_VERIFIED",
    sourceDocument: verifiedCount > 0 ? sourceDocument : null,
    sourcePageOrSection: verifiedCount > 0 ? sourceSection : null,
    categories,
  };
}

const query = {
  schemeId: "SYNTHETIC-2098",
  admissionBatch: "2098",
  effectiveAcademicYear: "2098-2099",
  branch: "SYNTHETIC",
  courseType: "SYNTHETIC",
};

describe("policy-dependent grade conversion", () => {
  it("uses only exact synthetic, fully verified thresholds and mappings", () => {
    const registered = registerAcademicPolicyConfig(makePolicy(), []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    expect(marksToGrade(95, 100, query, registered.value)).toMatchObject({
      status: "VALID",
      grade: "O",
      gradePoint: 10,
      officialEligible: true,
    });
    expect(marksToGrade(45, 100, query, registered.value)).toMatchObject({
      status: "VALID",
      grade: "P",
      gradePoint: 4,
    });
    expect(marksToGrade(90.5, 100, query, registered.value, { allowDecimals: true })).toMatchObject({
      status: "VALID",
      marks: 90.5,
      grade: "O",
    });
    expect(gradeToGradePoint("P", query, registered.value)).toMatchObject({
      status: "VALID",
      gradePoint: 4,
    });
  });

  it("returns POLICY_UNVERIFIED when required categories are not verified", () => {
    const policy = makePolicy("2098", ["gradeThresholds"]);
    const registered = registerAcademicPolicyConfig(policy, []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(marksToGrade(95, 100, query, registered.value)).toMatchObject({
      status: "POLICY_UNVERIFIED",
      officialEligible: false,
    });
    expect(gradeToGradePoint("O", query, registered.value).status).toBe("POLICY_UNVERIFIED");
  });

  it("keeps outputs non-official when only required categories are verified", () => {
    const registered = registerAcademicPolicyConfig(makePolicy("2098", ["gradeThresholds", "gradePointMapping"]), []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(marksToGrade(95, 100, query, registered.value)).toMatchObject({
      status: "POLICY_UNVERIFIED",
      grade: "O",
      gradePoint: 10,
      officialEligible: false,
      errors: [{ code: "POLICY_NOT_FULLY_VERIFIED" }],
    });
  });

  it("requires a verified precision category for fractional official conversion", () => {
    const registered = registerAcademicPolicyConfig(
      makePolicy("2098", ["gradeThresholds", "gradePointMapping"]),
      [],
    );
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(marksToGrade(90.5, 100, query, registered.value, { allowDecimals: true })).toMatchObject({
      status: "POLICY_UNVERIFIED",
      officialEligible: false,
      errors: [{ code: "POLICY_CATEGORY_UNVERIFIED" }],
    });
  });

  it("returns structured errors for missing and cross-batch policies", () => {
    expect(marksToGrade(95, 100, query, [])).toMatchObject({
      status: "UNSUPPORTED",
      errors: [{ code: "POLICY_NOT_FOUND" }],
    });
    const otherBatch = registerAcademicPolicyConfig(makePolicy("2097"), []);
    expect(otherBatch.ok).toBe(true);
    if (!otherBatch.ok) return;
    expect(marksToGrade(95, 100, query, otherBatch.value)).toMatchObject({
      status: "UNSUPPORTED",
      errors: [{ code: "POLICY_NOT_FOUND" }],
    });
  });

  it("returns a structured error for ambiguous exact policy matches", () => {
    const first = registerAcademicPolicyConfig(makePolicy(), []);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = registerAcademicPolicyConfig({ ...makePolicy(), policyId: "synthetic-2098-policy-duplicate-scope" }, first.value);
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(marksToGrade(95, 100, query, second.value)).toMatchObject({
      status: "UNSUPPORTED",
      errors: [{ code: "POLICY_AMBIGUOUS" }],
    });
  });

  it.each([
    ["ABSENT", "ABSENT"],
    ["WITHHELD", "WITHHELD"],
  ] as const)("does not infer a grade for %s marks", (state, expectedStatus) => {
    const result = marksToGrade({ state }, 100, query, []);
    expect(result.status).toBe(expectedStatus);
    expect(result.grade).toBeUndefined();
  });

  it("validates marks before policy-dependent grade conversion", () => {
    const registered = registerAcademicPolicyConfig(makePolicy(), []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(marksToGrade(-1, 100, query, registered.value).status).toBe("INVALID");
    expect(marksToGrade(undefined, 100, query, registered.value).status).toBe("INCOMPLETE");
    expect(marksToGrade(50, -1, query, registered.value).status).toBe("INVALID");
  });

  it.each([
    ["ACTUAL", "VALID"],
    ["ESTIMATED", "ESTIMATED"],
    ["HYPOTHETICAL", "HYPOTHETICAL"],
  ] as const)("preserves %s marks as %s", (kind, status) => {
    const registered = registerAcademicPolicyConfig(makePolicy(), []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(marksToGrade(95, 100, query, registered.value, { kind })).toMatchObject({
      status,
      grade: "O",
      officialEligible: kind === "ACTUAL",
    });
  });

  it("does not invent a grade below the lowest supplied threshold", () => {
    const registered = registerAcademicPolicyConfig(makePolicy(), []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(marksToGrade(20, 100, query, registered.value)).toMatchObject({
      status: "UNSUPPORTED",
      errors: [{ code: "GRADE_NOT_DEFINED" }],
    });
  });
});
