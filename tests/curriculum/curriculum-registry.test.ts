import { describe, expect, it } from "vitest";
import type { CurriculumFile } from "../../src/types/grading-scheme";
import {
  getCurriculum,
  getElectivesByGroup,
  getSubjectByCode,
  getSubjects,
  getSupportedCurriculumCombinations,
  getZeroCreditSubjects,
  parseCurriculumJson,
  selectSubjects,
  validateCurriculum,
} from "../../src/lib/curriculum/registry";

const supportedCounts = [
  { batch: "2022", branch: "CSE", semesters: [3, 4, 5, 6, 7, 8] },
  { batch: "2022", branch: "AIML", semesters: [3, 4, 5, 6, 7, 8] },
  { batch: "2024", branch: "CSE", semesters: [3, 4, 5, 6] },
  { batch: "2024", branch: "AIML", semesters: [3, 4, 5, 6, 7, 8] },
  { batch: "2024", branch: "CV", semesters: [3, 4, 5, 6, 7, 8] },
  { batch: "2024", branch: "ME", semesters: [3, 4] },
  { batch: "2024", branch: "ECE", semesters: [3, 4, 5, 6] },
  { batch: "2024", branch: "EEE", semesters: [3, 4, 5, 6] },
  { batch: "2025", branch: "CSE", semesters: [3, 4] },
  { batch: "2025", branch: "AIML", semesters: [3, 4] },
  { batch: "2025", branch: "CV", semesters: [3, 4] },
  { batch: "2025", branch: "ECE", semesters: [3, 4] },
  { batch: "2025", branch: "EEE", semesters: [3, 4] },
];

function loadCSE2022Semester3(): CurriculumFile {
  const result = getCurriculum({ batch: "2022", branch: "CSE", semester: 3 });
  if (!result.ok) throw new Error(result.error.message);
  return structuredClone(result.value) as CurriculumFile;
}

describe("curriculum registry", () => {
  it("lists each of the 48 supported combinations exactly once", () => {
    const combinations = getSupportedCurriculumCombinations();
    expect(combinations).toHaveLength(48);
    expect(new Set(combinations.map(({ batch, branch, semester }) => `${batch}/${branch}/${semester}`)).size).toBe(48);

    for (const entry of supportedCounts) {
      expect(
        combinations
          .filter((item) => item.batch === entry.batch && item.branch === entry.branch)
          .map((item) => item.semester)
          .sort(),
      ).toEqual(entry.semesters);
    }
  });

  it.each(supportedCounts.flatMap(({ batch, branch, semesters }) =>
    semesters.map((semester) => [batch, branch, semester] as const),
  ))("loads the registered %s %s semester %i record", (batch, branch, semester) => {
    const result = getCurriculum({ batch, branch, semester });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.batch).toBe(batch);
      expect(result.value.branch).toBe(branch);
      expect(result.value.semester).toBe(semester);
      expect(result.value.status).toBe("VERIFIED");
      expect(Object.isFrozen(result.value)).toBe(true);
      expect(Object.isFrozen(result.value.subjects)).toBe(true);
      expect(Object.isFrozen(result.value.subjects[0])).toBe(true);
      expect(() => {
        (result.value.subjects[0] as { credits: number }).credits = -10;
      }).toThrow();
    }
  });

  it("distinguishes unsupported batch, branch, semester, and missing curriculum", () => {
    expect(getCurriculum({ batch: "2030", branch: "CSE", semester: 3 })).toMatchObject({
      ok: false,
      error: { code: "UNSUPPORTED_BATCH" },
    });
    expect(getCurriculum({ batch: "2022", branch: "BIOTECH", semester: 3 })).toMatchObject({
      ok: false,
      error: { code: "UNSUPPORTED_BRANCH" },
    });
    expect(getCurriculum({ batch: "2022", branch: "CSE-DS", semester: 3 })).toMatchObject({
      ok: false,
      error: { code: "UNSUPPORTED_BRANCH" },
    });
    expect(getCurriculum({ batch: "2022", branch: "CSE", semester: 9 })).toMatchObject({
      ok: false,
      error: { code: "UNSUPPORTED_SEMESTER" },
    });
    expect(getCurriculum({ batch: "2024", branch: "CSE", semester: 7 })).toMatchObject({
      ok: false,
      error: { code: "MISSING_CURRICULUM" },
    });
    expect(getCurriculum({ batch: "2022", branch: "ECE", semester: 3 })).toMatchObject({
      ok: false,
      error: { code: "MISSING_CURRICULUM" },
    });
  });
});

describe("curriculum runtime validation", () => {
  it("validates and preserves record provenance and status", () => {
    const curriculum = loadCSE2022Semester3();
    const result = validateCurriculum(curriculum, {
      batch: "2022",
      branch: "CSE",
      semester: 3,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe("VERIFIED");
      expect(result.value.sourceDocument).toBe(curriculum.sourceDocument);
      expect(result.value.subjects[0].sourceDocument).toBe(curriculum.subjects[0].sourceDocument);
      expect(result.value.subjects[0].curriculumVersion).toBe(curriculum.subjects[0].curriculumVersion);
    }
  });

  it("parses JSON and returns a structured parse error for malformed text", () => {
    const invalid = parseCurriculumJson("{broken");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.error.code).toBe("INVALID_JSON");
    expect(parseCurriculumJson(JSON.stringify(loadCSE2022Semester3())).ok).toBe(true);
  });

  it.each([
    ["missing top-level field", (record: Record<string, unknown>) => { delete record.sourceDocument; }, "INVALID_STRUCTURE"],
    ["missing subject code", (record: Record<string, unknown>) => { delete (record.subjects as Array<Record<string, unknown>>)[0].subjectCode; }, "INVALID_STRUCTURE"],
    ["incorrect subject name type", (record: Record<string, unknown>) => { (record.subjects as Array<Record<string, unknown>>)[0].subjectName = 123; }, "INVALID_STRUCTURE"],
    ["invalid batch identifier", (record: Record<string, unknown>) => { record.batch = "2030"; }, "INVALID_STRUCTURE"],
    ["incorrect semester type", (record: Record<string, unknown>) => { record.semester = "3"; }, "INVALID_STRUCTURE"],
    ["incorrect scheme identifier", (record: Record<string, unknown>) => { record.gradingSchemeId = "VVCE-2024"; }, "CURRICULUM_IDENTITY_MISMATCH"],
    ["invalid top-level verification status", (record: Record<string, unknown>) => { record.status = "APPROVED"; }, "INVALID_STRUCTURE"],
    ["invalid credit value", (record: Record<string, unknown>) => { (record.subjects as Array<Record<string, unknown>>)[0].credits = -1; }, "INVALID_STRUCTURE"],
    ["incorrect L-T-P type", (record: Record<string, unknown>) => { (record.subjects as Array<Record<string, unknown>>)[0].lectureHours = "two"; }, "INVALID_STRUCTURE"],
    ["unsupported course type", (record: Record<string, unknown>) => { (record.subjects as Array<Record<string, unknown>>)[0].courseType = "UNKNOWN"; }, "INVALID_STRUCTURE"],
    ["invalid assessment maximum", (record: Record<string, unknown>) => { ((record.subjects as Array<Record<string, unknown>>)[0].assessmentScheme as Record<string, unknown>).iaMaxMarks = -1; }, "INVALID_STRUCTURE"],
    ["missing assessment components", (record: Record<string, unknown>) => { delete ((record.subjects as Array<Record<string, unknown>>)[0].assessmentScheme as Record<string, unknown>).components; }, "INVALID_STRUCTURE"],
    ["invalid subject source metadata", (record: Record<string, unknown>) => { (record.subjects as Array<Record<string, unknown>>)[0].sourceDocument = ""; }, "INVALID_STRUCTURE"],
    ["inconsistent total credits", (record: Record<string, unknown>) => { record.totalCredits = 999; }, "INVALID_CREDIT_TOTAL"],
  ] as const)("rejects %s", (_name, mutate, expectedCode) => {
    const record = loadCSE2022Semester3() as unknown as Record<string, unknown>;
    mutate(record);
    const result = validateCurriculum(record);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.issues?.some((issue) => issue.code === expectedCode)).toBe(true);
  });

  it("rejects duplicate subject codes with a distinct structured error", () => {
    const record = loadCSE2022Semester3();
    record.subjects.push(structuredClone(record.subjects[0]));
    const result = validateCurriculum(record);
    expect(result).toMatchObject({ ok: false, error: { code: "DUPLICATE_SUBJECT_CODE" } });
  });

  it("rejects a curriculum record that does not match its expected registry identity", () => {
    const record = loadCSE2022Semester3();
    expect(validateCurriculum(record, { batch: "2024", branch: "CSE", semester: 3 })).toMatchObject({
      ok: false,
      error: { code: "CURRICULUM_IDENTITY_MISMATCH" },
    });
  });

  it("rejects invalid elective references and mismatched option credits", () => {
    const record = loadCSE2022Semester3();
    const elective = record.subjects.find((subject) => subject.isElective);
    expect(elective).toBeDefined();
    if (!elective) return;
    elective.electiveGroup = null;
    const invalidReference = validateCurriculum(record);
    expect(invalidReference).toMatchObject({ ok: false, error: { code: "INVALID_ELECTIVE_REFERENCE" } });

    const second = loadCSE2022Semester3();
    const group = second.subjects.filter((subject) => subject.isElective && subject.electiveGroup);
    if (group.length > 1) group[1].credits += 1;
    expect(validateCurriculum(second)).toMatchObject({
      ok: false,
      error: { code: "INVALID_ELECTIVE_REFERENCE" },
    });
  });

  it("rejects malformed assessment component fields", () => {
    const record = loadCSE2022Semester3();
    const subject = record.subjects[0] as unknown as { assessmentScheme: { components: unknown[] } };
    subject.assessmentScheme.components.push({ name: "Fixture component", maxMarks: -1, countedMarks: 0, notes: null });
    const result = validateCurriculum(record);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.issues?.some((item) => item.path.endsWith("components[0].maxMarks"))).toBe(true);
    }
  });

  it("preserves UNVERIFIED status without promoting it", () => {
    const record = loadCSE2022Semester3();
    record.status = "UNVERIFIED";
    record.verifiedBy = null;
    record.verifiedDate = null;
    record.subjects[0].status = "UNVERIFIED";
    const result = validateCurriculum(record);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.status).toBe("UNVERIFIED");
      expect(result.value.subjects[0].status).toBe("UNVERIFIED");
    }
  });

  it("requires user-created subjects to retain explicit unverified provenance", () => {
    const record = loadCSE2022Semester3();
    record.subjects[0].isCustom = true;
    expect(validateCurriculum(record)).toMatchObject({
      ok: false,
      error: { code: "INVALID_STRUCTURE" },
    });
    record.subjects[0].status = "UNVERIFIED";
    record.subjects[0].sourceDocument = "USER_CUSTOM";
    expect(validateCurriculum(record).ok).toBe(true);
  });
});

describe("subject retrieval and selection", () => {
  it("retrieves the semester subjects, a subject by code, electives, and zero-credit entries", () => {
    const lookup = getCurriculum({ batch: "2022", branch: "CSE", semester: 3 });
    expect(lookup.ok).toBe(true);
    if (!lookup.ok) return;
    const subjectsResult = getSubjects(lookup.value);
    expect(subjectsResult.ok).toBe(true);
    if (!subjectsResult.ok) return;
    const subjects = subjectsResult.value;
    expect(subjects.length).toBeGreaterThan(0);
    expect(getSubjectByCode(lookup.value, subjects[0].subjectCode)?.subjectName).toBe(subjects[0].subjectName);
    expect(getSubjectByCode(lookup.value, "not-a-code")).toBeUndefined();
    const elective = subjects.find((subject) => subject.isElective && subject.electiveGroup);
    expect(elective).toBeDefined();
    if (elective?.electiveGroup) {
      const electiveResult = getElectivesByGroup(lookup.value, elective.electiveGroup);
      expect(electiveResult.ok).toBe(true);
      if (electiveResult.ok) expect(electiveResult.value.length).toBeGreaterThan(0);
    }
    expect(getElectivesByGroup(lookup.value, "missing-group")).toMatchObject({
      ok: false,
      error: { code: "ELECTIVE_GROUP_NOT_FOUND" },
    });
    const zeroCredit = getZeroCreditSubjects(lookup.value);
    expect(zeroCredit.length).toBeGreaterThan(0);
    expect(zeroCredit.every((subject) => subject.credits === 0)).toBe(true);
  });

  it("returns a structured missing-curriculum error instead of an empty subject list", () => {
    expect(getCurriculum({ batch: "2024", branch: "CSE", semester: 7 })).toMatchObject({
      ok: false,
      error: { code: "MISSING_CURRICULUM" },
    });
  });

  it("rejects duplicate codes, unknown codes, and multiple choices in one elective group", () => {
    const lookup = getCurriculum({ batch: "2022", branch: "CSE", semester: 3 });
    expect(lookup.ok).toBe(true);
    if (!lookup.ok) return;
    const core = lookup.value.subjects.find((subject) => !subject.isElective);
    const electives = lookup.value.subjects.filter((subject) => subject.isElective);
    expect(core).toBeDefined();
    if (!core) return;
    expect(selectSubjects(lookup.value, [core.subjectCode, core.subjectCode])).toMatchObject({
      ok: false,
      error: { code: "DUPLICATE_SUBJECT_SELECTION" },
    });
    expect(selectSubjects(lookup.value, ["unknown-code"])).toMatchObject({
      ok: false,
      error: { code: "UNKNOWN_SUBJECT_CODE" },
    });
    const groupPair = electives.filter((subject) => subject.electiveGroup === electives[0]?.electiveGroup);
    expect(groupPair.length).toBeGreaterThan(1);
    if (groupPair.length > 1) {
      expect(selectSubjects(lookup.value, groupPair.map((subject) => subject.subjectCode))).toMatchObject({
        ok: false,
        error: { code: "MULTIPLE_ELECTIVES_SELECTED" },
      });
    }
    expect(selectSubjects(lookup.value, [core.subjectCode]).ok).toBe(true);
  });
});
