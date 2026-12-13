'use client';

import { useState } from 'react';
import { Button, Card, Alert } from '@/components/common';
import { NumberInput, Select } from '@/components/forms';

export default function BacklogPage() {
  const [backlogs, setBacklogs] = useState<Array<{
    code: string;
    credits: number;
    originalGrade: string;
    newGrade: string;
  }>>([]);
  const [currentCGPA, setCurrentCGPA] = useState(7.0);
  const [currentCredits, setCurrentCredits] = useState(120);
  const [newBacklog, setNewBacklog] = useState({ code: '', credits: 4, originalGrade: 'F', newGrade: 'B' });
  const [result, setResult] = useState<any>(null);

  const gradePoints: Record<string, number> = {
    'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'F': 0
  };

  const addBacklog = () => {
    if (!newBacklog.code) return;
    setBacklogs([...backlogs, newBacklog]);
    setNewBacklog({ code: '', credits: 4, originalGrade: 'F', newGrade: 'B' });
  };

  const removeBacklog = (idx: number) => {
    setBacklogs(backlogs.filter((_, i) => i !== idx));
  };

  const simulateClearing = () => {
    if (backlogs.length === 0) {
      alert('Add at least one backlog');
      return;
    }

    let totalDifference = 0;
    backlogs.forEach(b => {
      const originalPoints = gradePoints[b.originalGrade] * b.credits;
      const newPoints = gradePoints[b.newGrade] * b.credits;
      totalDifference += newPoints - originalPoints;
    });

    const beforeCGPA = currentCGPA;
    const afterCGPA = (beforeCGPA * currentCredits + totalDifference) / currentCredits;

    setResult({
      beforeCGPA: beforeCGPA.toFixed(2),
      afterCGPA: afterCGPA.toFixed(2),
      improvement: (afterCGPA - beforeCGPA).toFixed(2),
      backlogs
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Backlog Tracker & Simulator</h1>
        <p className="text-slate-600 mb-8">Track and simulate backlog clearance impact</p>

        <Card className="mb-6">
          <Card.Header>Current Status</Card.Header>
          <Card.Body className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput
                id="current-cgpa"
                name="current-cgpa"
                label="Current CGPA"
                value={currentCGPA}
                onChange={(v) => setCurrentCGPA(v || 0)}
                min={0}
                max={10}
                step={0.1}
                allowDecimals
              />
              <NumberInput
                id="current-credits"
                name="current-credits"
                label="Total Credits"
                value={currentCredits}
                onChange={(v) => setCurrentCredits(v || 0)}
                min={0}
              />
            </div>
          </Card.Body>
        </Card>

        <Card className="mb-6">
          <Card.Header>Add Backlog</Card.Header>
          <Card.Body className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Subject Code"
                value={newBacklog.code}
                onChange={(e) => setNewBacklog({...newBacklog, code: e.target.value})}
                className="px-3 py-2 border border-slate-300 rounded"
              />
              <NumberInput
                id="backlog-credits"
                name="backlog-credits"
                label="Credits"
                value={newBacklog.credits}
                onChange={(v) => setNewBacklog({...newBacklog, credits: v || 4})}
                min={0}
              />
              <Select
                id="original-grade"
                name="original-grade"
                label="Original"
                value={newBacklog.originalGrade}
                onChange={(v) => setNewBacklog({...newBacklog, originalGrade: String(v)})}
                options={['F', 'C', 'B', 'B+', 'A', 'A+', 'O'].map(g => ({ value: g, label: g }))}
              />
              <Select
                id="new-grade"
                name="new-grade"
                label="New Grade"
                value={newBacklog.newGrade}
                onChange={(v) => setNewBacklog({...newBacklog, newGrade: String(v)})}
                options={['C', 'B', 'B+', 'A', 'A+', 'O'].map(g => ({ value: g, label: g }))}
              />
            </div>
            <Button onClick={addBacklog} variant="secondary" className="w-full">
              Add Backlog
            </Button>
          </Card.Body>
        </Card>

        {backlogs.length > 0 && (
          <Card className="mb-6">
            <Card.Header>Backlogs ({backlogs.length})</Card.Header>
            <Card.Body className="space-y-2">
              {backlogs.map((b, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-50 p-3 rounded">
                  <span className="text-sm font-semibold">{b.code} ({b.credits} credits)</span>
                  <span className="text-sm">{b.originalGrade} → {b.newGrade}</span>
                  <Button
                    onClick={() => removeBacklog(idx)}
                    variant="ghost"
                    className="text-red-600 text-sm"
                  >
                    ✕
                  </Button>
                </div>
              ))}
              <Button onClick={simulateClearing} variant="primary" className="w-full mt-4">
                Simulate Clearing
              </Button>
            </Card.Body>
          </Card>
        )}

        {result && (
          <Card className="mb-6 border-indigo-200 bg-indigo-50">
            <Card.Header>Simulation Result</Card.Header>
            <Card.Body className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded text-center">
                  <p className="text-sm text-slate-600">Before</p>
                  <p className="text-2xl font-bold text-red-600">{result.beforeCGPA}</p>
                </div>
                <div className="bg-white p-4 rounded text-center flex items-center justify-center">
                  <span className="text-2xl">→</span>
                </div>
                <div className="bg-white p-4 rounded text-center">
                  <p className="text-sm text-slate-600">After</p>
                  <p className="text-2xl font-bold text-green-600">{result.afterCGPA}</p>
                </div>
              </div>

              <Alert variant="success">
                Improvement: +{result.improvement} CGPA points
              </Alert>

              <div className="bg-white p-4 rounded">
                <h4 className="font-semibold text-sm mb-2">Backlog Changes:</h4>
                <div className="text-xs space-y-1">
                  {result.backlogs.map((b: any, idx: number) => (
                    <div key={idx} className="flex justify-between">
                      <span>{b.code}: {b.originalGrade} → {b.newGrade}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
