'use client';

import { useState } from 'react';
import { Button, Card, Alert, UnverifiedBadge } from '@/components/common';
import { NumberInput, FormError } from '@/components/forms';
import type { CgpaResult } from '@/lib/calculations/types';

export default function CGPAPage() {
  const [semesters, setSemesters] = useState<Array<{ semester: number; sgpa: number; credits: number }>>([
    { semester: 1, sgpa: 0, credits: 0 }
  ]);
  const [result, setResult] = useState<CgpaResult | null>(null);
  const [error, setError] = useState('');

  const updateSemester = (idx: number, field: string, value: any) => {
    const updated = [...semesters];
    updated[idx] = { ...updated[idx], [field]: value };
    setSemesters(updated);
  };

  const calculateCGPA = () => {
    try {
      const validSemesters = semesters.filter(s => s.sgpa > 0 && s.credits > 0);
      if (validSemesters.length === 0) {
        setError('Enter data for at least one semester');
        return;
      }

      const totalCredits = validSemesters.reduce((sum, s) => sum + s.credits, 0);
      const totalWeighted = validSemesters.reduce((sum, s) => sum + s.sgpa * s.credits, 0);
      const cgpa = totalWeighted / totalCredits;

      setResult({
        cgpa: parseFloat(cgpa.toFixed(2)),
        semesters: validSemesters,
        totalCredits,
        verificationStatus: 'UNOFFICIAL',
        timestamp: new Date().toISOString()
      });
      setError('');
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">CGPA Calculator</h1>
        <p className="text-slate-600 mb-8">Calculate your Cumulative Grade Point Average</p>

        <Card className="mb-6">
          <Card.Header>Enter Semester Data</Card.Header>
          <Card.Body className="space-y-4">
            {semesters.map((sem, idx) => (
              <div key={idx} className="border-b pb-4 last:border-b-0">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-end">
                    <span className="font-semibold text-sm">Semester {sem.semester}</span>
                  </div>
                  <NumberInput
                    id={`sgpa-${idx}`}
                    name={`sgpa-${idx}`}
                    label="SGPA"
                    value={sem.sgpa}
                    onChange={(v) => updateSemester(idx, 'sgpa', v)}
                    min={0}
                    max={10}
                    step={0.1}
                    allowDecimals
                  />
                  <NumberInput
                    id={`credits-${idx}`}
                    name={`credits-${idx}`}
                    label="Total Credits"
                    value={sem.credits}
                    onChange={(v) => updateSemester(idx, 'credits', v)}
                    min={0}
                    max={30}
                  />
                </div>
              </div>
            ))}

            <Button
              onClick={() => setSemesters([...semesters, { semester: semesters.length + 1, sgpa: 0, credits: 0 }])}
              variant="secondary"
              className="w-full"
            >
              + Add Semester
            </Button>

            <Button onClick={calculateCGPA} variant="primary" className="w-full mt-4">
              Calculate CGPA
            </Button>
          </Card.Body>
        </Card>

        {error && <Alert variant="error" className="mb-6">{error}</Alert>}

        {result && (
          <Card className="mb-6 border-purple-200 bg-purple-50">
            <Card.Header className="flex items-center justify-between">
              <span>Your CGPA Result</span>
              {result.verificationStatus === 'UNOFFICIAL' && <UnverifiedBadge size="sm" />}
            </Card.Header>
            <Card.Body className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-purple-600">{result.cgpa.toFixed(2)}</div>
                <p className="text-slate-600 mt-2">Out of 10.0</p>
              </div>

              <div className="bg-white p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm">Semester Details:</h4>
                <div className="text-xs space-y-1">
                  {result.semesters.map(s => (
                    <div key={s.semester} className="flex justify-between">
                      <span>Semester {s.semester}</span>
                      <span className="font-semibold">SGPA: {s.sgpa.toFixed(2)} | Credits: {s.credits}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Alert variant="info">
                CGPA calculated as weighted average across all semesters. This is a demo calculation using unverified policy data.
              </Alert>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
