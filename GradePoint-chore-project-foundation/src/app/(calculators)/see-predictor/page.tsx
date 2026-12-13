'use client';

import { useState } from 'react';
import { Button, Card, Alert } from '@/components/common';
import { NumberInput, Select } from '@/components/forms';

export default function SEEPredictorPage() {
  const [cieMarks, setCieMarks] = useState(0);
  const [cieMax, setCieMax] = useState(25);
  const [seeMax, setSeeMax] = useState(75);
  const [targetGrade, setTargetGrade] = useState('B');
  const [result, setResult] = useState<any>(null);

  const gradeThresholds: Record<string, number> = {
    'O': 90,
    'A+': 80,
    'A': 70,
    'B+': 60,
    'B': 50,
    'C': 40,
    'F': 0
  };

  const calculateSEE = () => {
    const threshold = gradeThresholds[targetGrade];
    const ciePercent = (cieMarks / cieMax) * 100;
    const neededTotal = (threshold / 100) * (cieMax + seeMax);
    const neededSEE = Math.max(0, neededTotal - cieMarks);
    const feasible = neededSEE <= seeMax;

    setResult({
      cieMarks,
      targetGrade,
      requiredSEEMarks: neededSEE.toFixed(1),
      feasible,
      seeMax,
      eligibilityMet: cieMarks >= (cieMax * 0.4),
      message: feasible
        ? `You need ${neededSEE.toFixed(1)} out of ${seeMax} marks in SEE to get ${targetGrade}`
        : `${targetGrade} is not achievable. Maximum possible: ${(cieMarks + seeMax).toFixed(1)} marks`
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">SEE Marks Predictor</h1>
        <p className="text-slate-600 mb-8">Calculate SEE marks needed for target grade</p>

        <Card className="mb-6">
          <Card.Header>Enter Your Details</Card.Header>
          <Card.Body className="space-y-4">
            <NumberInput
              id="cie-marks"
              name="cie-marks"
              label="Current CIE Marks"
              value={cieMarks}
              onChange={(v) => setCieMarks(v || 0)}
              min={0}
              max={cieMax}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="cie-max"
                name="cie-max"
                label="CIE Maximum"
                value={cieMax}
                onChange={(v) => setCieMax(v || 25)}
                min={10}
              />
              <NumberInput
                id="see-max"
                name="see-max"
                label="SEE Maximum"
                value={seeMax}
                onChange={(v) => setSeeMax(v || 75)}
                min={25}
              />
            </div>

            <Select
              id="target-grade"
              name="target-grade"
              label="Target Grade"
              value={targetGrade}
              onChange={(v) => setTargetGrade(String(v))}
              options={['O', 'A+', 'A', 'B+', 'B', 'C', 'F'].map(g => ({ value: g, label: g }))}
            />

            <Button onClick={calculateSEE} variant="primary" className="w-full">
              Calculate Required SEE Marks
            </Button>
          </Card.Body>
        </Card>

        {result && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <Card.Header>SEE Requirement</Card.Header>
            <Card.Body className="space-y-4">
              {!result.eligibilityMet && (
                <Alert variant="warning">
                  Warning: Your CIE marks are below 40% minimum for SEE eligibility.
                </Alert>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded text-center">
                  <p className="text-sm text-slate-600">Required SEE Marks</p>
                  <p className="text-3xl font-bold text-orange-600">{result.requiredSEEMarks}</p>
                  <p className="text-xs text-slate-600">out of {result.seeMax}</p>
                </div>
                <div className="bg-white p-4 rounded text-center">
                  <p className="text-sm text-slate-600">Target Grade</p>
                  <p className="text-3xl font-bold text-blue-600">{result.targetGrade}</p>
                </div>
              </div>

              <Alert variant={result.feasible ? 'success' : 'error'}>
                {result.message}
              </Alert>

              <div className="bg-white p-4 rounded">
                <div className="text-xs font-semibold mb-2">SEE Achievement</div>
                <div className="w-full bg-slate-200 rounded-full h-4">
                  <div
                    className={`${result.feasible ? 'bg-green-600' : 'bg-red-600'} h-4 rounded-full transition-all`}
                    style={{ width: `${Math.min(100, (parseFloat(result.requiredSEEMarks) / result.seeMax) * 100)}%` }}
                  />
                </div>
              </div>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
