'use client';

import { useState } from 'react';
import { Button, Card, Alert, UnverifiedBadge, Loading } from '@/components/common';
import { NumberInput, Select, FormError } from '@/components/forms';
import { calculateSGPA } from '@/lib/calculations/sgpa';
import { getCurriculum, getSupportedCurriculumCombinations } from '@/lib/curriculum/registry';
import type { SubjectResult } from '@/lib/calculations/types';

export default function SGPAPage() {
  const [batch, setBatch] = useState('2024');
  const [branch, setBranch] = useState('CSE');
  const [semester, setSemester] = useState('3');
  const [subjects, setSubjects] = useState<SubjectResult[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const combos = getSupportedCurriculumCombinations();
  const batches = [...new Set(combos.map(c => c.batch))].sort();
  const branches = [...new Set(combos.filter(c => c.batch === batch).map(c => c.branch))].sort();

  const loadSubjects = async () => {
    try {
      setLoading(true);
      const curriculum = getCurriculum({ batch, branch, semester: parseInt(semester) });
      if (!curriculum.ok) {
        setError('Curriculum not found');
        return;
      }
      
      const subs = curriculum.value!.subjects.map(s => ({
        code: s.subjectCode,
        credits: s.credits,
        cieMarks: null,
        seeMarks: null,
        totalMarks: null,
        grade: null,
        gradePoint: null,
        creditProduct: 0,
        status: 'VERIFIED' as const
      }));
      setSubjects(subs);
      setResult(null);
      setError('');
    } finally {
      setLoading(false);
    }
  };

  const updateMarks = (index: number, field: 'cieMarks' | 'seeMarks', value: number | null) => {
    const updated = [...subjects];
    updated[index] = { ...updated[index], [field]: value };
    setSubjects(updated);
  };

  const calculateResult = () => {
    try {
      const validSubjects = subjects.filter(s => s.cieMarks !== null && s.seeMarks !== null);
      if (validSubjects.length === 0) {
        setError('Enter marks for at least one subject');
        return;
      }

      const res = calculateSGPA(validSubjects);
      setResult(res);
      setError('');
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">SGPA Calculator</h1>
        <p className="text-slate-600 mb-8">Calculate your Semester Grade Point Average</p>

        {/* Selection Card */}
        <Card className="mb-6">
          <Card.Header>Select Curriculum</Card.Header>
          <Card.Body className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                id="batch"
                name="batch"
                label="Batch"
                value={batch}
                onChange={(v) => { setBatch(String(v)); setBranch(''); setSemester(''); setSubjects([]); }}
                options={batches.map(b => ({ value: b, label: b }))}
              />
              <Select
                id="branch"
                name="branch"
                label="Branch"
                value={branch}
                onChange={(v) => { setBranch(String(v)); setSemester(''); setSubjects([]); }}
                options={branches.map(b => ({ value: b, label: b }))}
              />
              <Select
                id="semester"
                name="semester"
                label="Semester"
                value={semester}
                onChange={(v) => { setSemester(String(v)); setSubjects([]); }}
                options={Array.from({length: 8}, (_, i) => ({ value: String(i+3), label: `Sem ${i+3}` }))}
              />
            </div>
            <Button onClick={loadSubjects} variant="primary" className="w-full">
              {loading ? <Loading size="sm" /> : 'Load Subjects'}
            </Button>
          </Card.Body>
        </Card>

        {/* Error Alert */}
        {error && <Alert variant="error" className="mb-6">{error}</Alert>}

        {/* Subjects Card */}
        {subjects.length > 0 && (
          <Card className="mb-6">
            <Card.Header>Enter Marks</Card.Header>
            <Card.Body>
              <div className="space-y-6">
                {subjects.map((subject, idx) => (
                  <div key={subject.code} className="border-b pb-4 last:border-b-0">
                    <h4 className="font-semibold mb-3">{subject.code} ({subject.credits} credits)</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NumberInput
                        id={`cie-${idx}`}
                        name={`cie-${idx}`}
                        label="CIE Marks"
                        value={subject.cieMarks}
                        onChange={(v) => updateMarks(idx, 'cieMarks', v)}
                        min={0}
                        max={25}
                      />
                      <NumberInput
                        id={`see-${idx}`}
                        name={`see-${idx}`}
                        label="SEE Marks"
                        value={subject.seeMarks}
                        onChange={(v) => updateMarks(idx, 'seeMarks', v)}
                        min={0}
                        max={75}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <Button onClick={calculateResult} variant="primary" className="w-full mt-6">
                Calculate SGPA
              </Button>
            </Card.Body>
          </Card>
        )}

        {/* Result Card */}
        {result && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <Card.Header className="flex items-center justify-between">
              <span>Your SGPA Result</span>
              {result.verificationStatus === 'UNOFFICIAL' && <UnverifiedBadge size="sm" />}
            </Card.Header>
            <Card.Body className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-green-600">{result.sgpa.toFixed(2)}</div>
                <p className="text-slate-600 mt-2">Out of 10.0</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-white p-3 rounded">
                  <p className="text-sm text-slate-600">Total Credits</p>
                  <p className="text-2xl font-bold">{result.totalCredits}</p>
                </div>
                <div className="bg-white p-3 rounded">
                  <p className="text-sm text-slate-600">Subjects</p>
                  <p className="text-2xl font-bold">{result.subjects.length}</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm">Subject Breakdown:</h4>
                <div className="text-xs space-y-1">
                  {result.subjects.map((s: any) => (
                    <div key={s.code} className="flex justify-between">
                      <span>{s.code}: {s.grade || 'N/A'}</span>
                      <span className="font-semibold">{s.gradePoint?.toFixed(1) || 'N/A'} pts</span>
                    </div>
                  ))}
                </div>
              </div>

              {result.verificationStatus === 'UNOFFICIAL' && (
                <Alert variant="warning" title="Unverified Policy">
                  This calculation uses unverified policy data and is for reference only.
                </Alert>
              )}
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
