'use client';

import { useState } from 'react';
import { Button, Card, Alert } from '@/components/common';
import { NumberInput } from '@/components/forms';

export default function TargetPlannerPage() {
  const [completedCredits, setCompletedCredits] = useState(60);
  const [completedSGPA, setCompletedSGPA] = useState(7.5);
  const [remainingCredits, setRemainingCredits] = useState(90);
  const [targetCGPA, setTargetCGPA] = useState(8.0);
  const [result, setResult] = useState<any>(null);

  const calculatePlan = () => {
    const currentWeighted = completedSGPA * completedCredits;
    const targetWeighted = targetCGPA * (completedCredits + remainingCredits);
    const neededWeighted = targetWeighted - currentWeighted;
    const neededSGPA = neededWeighted / remainingCredits;
    const achievable = neededSGPA <= 10 && neededSGPA >= 0;
    const maxAchievable = (currentWeighted + 10 * remainingCredits) / (completedCredits + remainingCredits);

    setResult({
      achievable,
      neededSGPA: neededSGPA.toFixed(2),
      maxAchievable: maxAchievable.toFixed(2),
      message: achievable
        ? `You need average SGPA of ${neededSGPA.toFixed(2)} in remaining semesters`
        : `Target CGPA ${targetCGPA} is not achievable. Maximum possible: ${maxAchievable.toFixed(2)}`
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Target CGPA Planner</h1>
        <p className="text-slate-600 mb-8">Plan your future academic performance</p>

        <Card className="mb-6">
          <Card.Header>Completed Semesters</Card.Header>
          <Card.Body className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="completed-credits"
                name="completed-credits"
                label="Total Credits Completed"
                value={completedCredits}
                onChange={(v) => setCompletedCredits(v || 0)}
                min={0}
              />
              <NumberInput
                id="completed-sgpa"
                name="completed-sgpa"
                label="Current CGPA"
                value={completedSGPA}
                onChange={(v) => setCompletedSGPA(v || 0)}
                min={0}
                max={10}
                step={0.1}
                allowDecimals
              />
            </div>
          </Card.Body>
        </Card>

        <Card className="mb-6">
          <Card.Header>Future Planning</Card.Header>
          <Card.Body className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="remaining-credits"
                name="remaining-credits"
                label="Credits in Remaining Semesters"
                value={remainingCredits}
                onChange={(v) => setRemainingCredits(v || 0)}
                min={0}
              />
              <NumberInput
                id="target-cgpa"
                name="target-cgpa"
                label="Target Final CGPA"
                value={targetCGPA}
                onChange={(v) => setTargetCGPA(v || 0)}
                min={0}
                max={10}
                step={0.1}
                allowDecimals
              />
            </div>

            <Button onClick={calculatePlan} variant="primary" className="w-full">
              Calculate Plan
            </Button>
          </Card.Body>
        </Card>

        {result && (
          <Card className="mb-6 border-pink-200 bg-pink-50">
            <Card.Header>Your Plan</Card.Header>
            <Card.Body className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-pink-600">{result.neededSGPA}</div>
                <p className="text-slate-600 mt-2">Average SGPA needed in remaining semesters</p>
              </div>

              <Alert variant={result.achievable ? 'success' : 'warning'}>
                {result.message}
              </Alert>

              <div className="bg-white p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm">Summary:</h4>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Current CGPA:</span>
                    <span className="font-semibold">{completedSGPA.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Target CGPA:</span>
                    <span className="font-semibold">{targetCGPA.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Maximum Achievable:</span>
                    <span className="font-semibold">{result.maxAchievable}</span>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
