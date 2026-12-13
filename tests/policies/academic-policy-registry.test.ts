import { describe, expect, it } from "vitest";
import {
  POLICY_CATEGORY_IDS,
  DEFAULT_ACADEMIC_POLICY_REGISTRY,
  getAcademicPolicyBySchemeAndBatch,
  getPolicyCategoryVerification,
  parseAcademicPolicyConfig,
  registerAcademicPolicyConfig,
  resolveAcademicPolicy,
  resolveVerifiedPolicyCategory,
  validateAcademicPolicyConfig,
  type AcademicPolicyConfig,
  type PolicyCategoryConfig,
  type PolicyCategoryId,
} from "../../src/lib/policies/registry";

const testSourceDocument = "TEST FIXTURE ONLY — not an academic source";
const testSourceSection = "TEST FIXTURE ONLY — not an official citation";

function makePolicy(overrides: {
  policyId?: string;
  schemeId?: string;
  admissionBatch?: string;
  effectiveAcademicYear?: string | null;
  applicableBranches?: readonly string[] | "ALL" | null;
  applicableCourseTypes?: readonly string[] | "ALL" | null;
  verifiedCategory?: PolicyCategoryId;
  categoryData?: unknown;
} = {}): AcademicPolicyConfig {
  const verifiedCategory = overrides.verifiedCategory;
  const categories = Object.fromEntries(
    POLICY_CATEGORY_IDS.map((category) => {
      const verified = category === verifiedCategory;
      const config: PolicyCategoryConfig = {
        verificationStatus: verified ? "VERIFIED" : "UNVERIFIED",
        sourceDocument: verified ? testSourceDocument : null,
        sourcePageOrSection: verified ? testSourceSection : null,
        ...(verified ? { data: overrides.categoryData ?? {} } : {}),
      };
      return [category, config];
    }),
  ) as Record<PolicyCategoryId, PolicyCategoryConfig>;

  return {
    policyId: overrides.policyId ?? "test-policy-2022-v1",
    schemeId: overrides.schemeId ?? "TEST-SCHEME-2022",
    admissionBatch: overrides.admissionBatch ?? "2022",
    effectiveAcademicYear: overrides.effectiveAcademicYear ?? "2022-2023",
    applicableBranches: overrides.applicableBranches === undefined ? "ALL" : overrides.applicableBranches,
    applicableCourseTypes: overrides.applicableCourseTypes === undefined ? "ALL" : overrides.applicableCourseTypes,
    policyVersion: "1.0.0",
    verificationStatus: verifiedCategory ? "PARTIALLY_VERIFIED" : "UNVERIFIED",
    sourceDocument: verifiedCategory ? testSourceDocument : null,
    sourcePageOrSection: verifiedCategory ? testSourceSection : null,
    categories,
  };
}

describe("academic policy configuration validation", () => {
  it("loads the built-in 2022 draft without promoting any policy categories", () => {
    expect(DEFAULT_ACADEMIC_POLICY_REGISTRY).toHaveLength(1);
    const result = getAcademicPolicyBySchemeAndBatch("VVCE-2022", "2022");
    expect(result).toMatchObject({
      ok: true,
      value: {
        schemeId: "VVCE-2022",
        admissionBatch: "2022",
        effectiveAcademicYear: null,
        applicableBranches: null,
        verificationStatus: "UNVERIFIED",
      },
    });
  });

  it("accepts an explicitly unverified configuration with missing evidence fields represented as null", () => {
    const result = validateAcademicPolicyConfig(makePolicy());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.verificationStatus).toBe("UNVERIFIED");
      expect(POLICY_CATEGORY_IDS.every((category) => result.value.categories[category].verificationStatus === "UNVERIFIED")).toBe(true);
    }
  });

  it("parses JSON and returns a structured syntax error", () => {
    expect(parseAcademicPolicyConfig("{broken")).toMatchObject({
      ok: false,
      error: { code: "INVALID_POLICY_JSON" },
    });
    expect(parseAcademicPolicyConfig(JSON.stringify(makePolicy())).ok).toBe(true);
  });

  it.each([
    ["missing scheme ID", (raw: Record<string, unknown>) => { delete raw.schemeId; }, "INVALID_POLICY_STRUCTURE"],
    ["missing admission batch", (raw: Record<string, unknown>) => { delete raw.admissionBatch; }, "INVALID_POLICY_STRUCTURE"],
    ["incorrect policy version", (raw: Record<string, unknown>) => { raw.policyVersion = "version-one"; }, "INVALID_POLICY_VERSION"],
    ["missing category", (raw: Record<string, unknown>) => { delete (raw.categories as Record<string, unknown>).roundingPrecision; }, "INVALID_POLICY_STRUCTURE"],
    ["invalid category status", (raw: Record<string, unknown>) => { ((raw.categories as Record<string, Record<string, unknown>>).gradeThresholds).verificationStatus = "APPROVED"; }, "INVALID_POLICY_STRUCTURE"],
    ["mismatched aggregate status", (raw: Record<string, unknown>) => { raw.verificationStatus = "VERIFIED"; }, "INVALID_POLICY_STRUCTURE"],
  ] as const)("rejects %s", (_case, mutate, expectedCode) => {
    const raw = makePolicy() as unknown as Record<string, unknown>;
    mutate(raw);
    const result = validateAcademicPolicyConfig(raw);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe(expectedCode);
  });

  it("requires source document and page or section for verified categories", () => {
    const policy = makePolicy({ verifiedCategory: "gradeThresholds", categoryData: [] });
    policy.categories.gradeThresholds.sourceDocument = null;
    const result = validateAcademicPolicyConfig(policy);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.issues?.some((issue) => issue.path.includes("gradeThresholds.sourceDocument"))).toBe(true);
    }
  });

  it("requires verified policy identity and root provenance", () => {
    const categories = Object.fromEntries(
      POLICY_CATEGORY_IDS.map((category) => [category, {
        verificationStatus: "VERIFIED",
        sourceDocument: testSourceDocument,
        sourcePageOrSection: testSourceSection,
        data: category === "gradeThresholds"
          ? [{ grade: "P", minimumMarks: 40 }]
          : category === "gradePointMapping"
            ? [{ grade: "P", gradePoint: 4 }]
            : {},
      }]),
    );
    const policy = {
      ...makePolicy(),
      effectiveAcademicYear: "2022-2023",
      applicableBranches: "ALL",
      applicableCourseTypes: "ALL",
      verificationStatus: "VERIFIED",
      categories,
      sourceDocument: null,
      sourcePageOrSection: null,
    };
    const result = validateAcademicPolicyConfig(policy);
    expect(result).toMatchObject({ ok: false, error: { code: "INVALID_POLICY_STRUCTURE" } });
  });

  it("rejects invalid grade mappings, duplicate grade entries, and non-finite points", () => {
    const invalidGrade = validateAcademicPolicyConfig(
      makePolicy({ verifiedCategory: "gradePointMapping", categoryData: [{ grade: "Z", gradePoint: 2 }] }),
    );
    expect(invalidGrade.ok).toBe(false);

    const duplicateGrade = validateAcademicPolicyConfig(
      makePolicy({
        verifiedCategory: "gradePointMapping",
        categoryData: [
          { grade: "O", gradePoint: 10 },
          { grade: "O", gradePoint: 9 },
        ],
      }),
    );
    expect(duplicateGrade.ok).toBe(false);

    const nonFinitePoint = validateAcademicPolicyConfig(
      makePolicy({ verifiedCategory: "gradePointMapping", categoryData: [{ grade: "O", gradePoint: Number.NaN }] }),
    );
    expect(nonFinitePoint.ok).toBe(false);
  });
});

describe("academic policy registry matching", () => {
  it("retrieves only an exact scheme and admission batch", () => {
    const policy = makePolicy();
    const registered = registerAcademicPolicyConfig(policy, []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;
    expect(getAcademicPolicyBySchemeAndBatch("TEST-SCHEME-2022", "2022", registered.value).ok).toBe(true);
    expect(getAcademicPolicyBySchemeAndBatch("TEST-SCHEME-2022", "2024", registered.value)).toMatchObject({
      ok: false,
      error: { code: "POLICY_NOT_FOUND" },
    });
  });

  it("returns structured missing and unsupported policy errors", () => {
    expect(getAcademicPolicyBySchemeAndBatch("VVCE-2024", "2024")).toMatchObject({
      ok: false,
      error: { code: "POLICY_NOT_FOUND" },
    });
    expect(getAcademicPolicyBySchemeAndBatch("TEST-SCHEME", "batch-2030", [])).toMatchObject({
      ok: false,
      error: { code: "UNSUPPORTED_BATCH" },
    });
  });

  it("rejects duplicate policy IDs during pure registration", () => {
    const policy = makePolicy();
    const first = registerAcademicPolicyConfig(policy, []);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(registerAcademicPolicyConfig(policy, first.value)).toMatchObject({
      ok: false,
      error: { code: "DUPLICATE_POLICY_ID" },
    });
    expect(first.value).toHaveLength(1);
  });

  it("resolves exact branch scope and does not use another branch policy", () => {
    const cse = makePolicy({ policyId: "fixture-cse", applicableBranches: ["CSE"] });
    const aiml = makePolicy({ policyId: "fixture-aiml", applicableBranches: ["AIML"] });
    const first = registerAcademicPolicyConfig(cse, []);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    const second = registerAcademicPolicyConfig(aiml, first.value);
    expect(second.ok).toBe(true);
    if (!second.ok) return;

    expect(resolveAcademicPolicy({
      schemeId: "TEST-SCHEME-2022",
      admissionBatch: "2022",
      effectiveAcademicYear: "2022-2023",
      branch: "CSE",
      courseType: "THEORY",
    }, second.value)).toMatchObject({ ok: true, value: { policyId: "fixture-cse" } });
    expect(resolveAcademicPolicy({
      schemeId: "TEST-SCHEME-2022",
      admissionBatch: "2022",
      effectiveAcademicYear: "2022-2023",
      branch: "EEE",
      courseType: "THEORY",
    }, second.value)).toMatchObject({ ok: false, error: { code: "POLICY_NOT_APPLICABLE" } });
  });

  it("resolves exact course-type scope and does not use another course type", () => {
    const theory = makePolicy({ policyId: "fixture-theory", applicableCourseTypes: ["THEORY"] });
    const registered = registerAcademicPolicyConfig(theory, []);
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    const baseQuery = {
      schemeId: "TEST-SCHEME-2022",
      admissionBatch: "2022",
      effectiveAcademicYear: "2022-2023",
      branch: "CSE",
    };
    expect(resolveAcademicPolicy({ ...baseQuery, courseType: "THEORY" }, registered.value)).toMatchObject({
      ok: true,
      value: { policyId: "fixture-theory" },
    });
    expect(resolveAcademicPolicy({ ...baseQuery, courseType: "LAB" }, registered.value)).toMatchObject({
      ok: false,
      error: { code: "POLICY_NOT_APPLICABLE" },
    });
  });

  it("does not resolve the draft with unknown year/branch scope for official matching", () => {
    expect(resolveAcademicPolicy({
      schemeId: "VVCE-2022",
      admissionBatch: "2022",
      effectiveAcademicYear: "2022-2023",
      branch: "CSE",
      courseType: "THEORY",
    })).toMatchObject({ ok: false, error: { code: "POLICY_IDENTITY_INCOMPLETE" } });
  });

  it("does not fall back across batches or schemes", () => {
    const registry = [makePolicy({ schemeId: "VVCE-2022", admissionBatch: "2022" })];
    for (const query of [
      { schemeId: "VVCE-2022", admissionBatch: "2024", effectiveAcademicYear: "2024-2025", branch: "CSE", courseType: "THEORY" },
      { schemeId: "VVCE-2024", admissionBatch: "2022", effectiveAcademicYear: "2022-2023", branch: "CSE", courseType: "THEORY" },
    ]) {
      expect(resolveAcademicPolicy(query, registry)).toMatchObject({
        ok: false,
        error: { code: "POLICY_NOT_FOUND" },
      });
    }
  });
});

describe("category-level verification", () => {
  it("reports unverified categories without promoting them", () => {
    const policy = makePolicy();
    const status = getPolicyCategoryVerification(policy, "gradeThresholds");
    expect(status).toMatchObject({
      ok: true,
      value: { verificationStatus: "UNVERIFIED", verified: false },
    });
  });

  it("supports partial verification while blocking unverified categories", () => {
    const policy = makePolicy({
      verifiedCategory: "gradePointMapping",
      categoryData: [{ grade: "O", gradePoint: 10 }],
    });
    const registry = [policy];
    const query = {
      schemeId: policy.schemeId,
      admissionBatch: policy.admissionBatch,
      effectiveAcademicYear: policy.effectiveAcademicYear as string,
      branch: "CSE",
      courseType: "THEORY",
    };

    expect(policy.verificationStatus).toBe("PARTIALLY_VERIFIED");
    expect(resolveVerifiedPolicyCategory(query, "gradePointMapping", registry).ok).toBe(true);
    expect(resolveVerifiedPolicyCategory(query, "gradePointMapping", registry)).toMatchObject({
      ok: true,
      value: { officialEligible: false },
    });
    expect(resolveVerifiedPolicyCategory(query, "gradeThresholds", registry)).toMatchObject({
      ok: false,
      error: { code: "POLICY_CATEGORY_UNVERIFIED" },
    });
  });
});
