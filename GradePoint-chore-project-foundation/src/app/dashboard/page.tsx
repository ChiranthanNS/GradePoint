'use client';

import { useState, useEffect } from 'react';
import { Card, Alert } from '@/components/common';
import { NumberInput } from '@/components/forms';

export default function DashboardPage() {
  const [semesters, setSemesters] = useState<any[]>([]);
  const [cgpa, setCGPA] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('gradepoint_dashboard');
    if (saved) {
      const data = JSON.parse(saved);
      setSemesters(data.semesters || []);
      setCGPA(data.cgpa || 0);
    }
    setLoading(false);
  }, []);

  const saveDashboard = () => {
    localStorage.setItem('gradepoint_dashboard', JSON.stringify({
      semesters,
      cgpa,
      timestamp: new Date().toISOString()
    }));
    alert('Dashboard saved!');
  };

  const addSemester = () => {
    setSemesters([...semesters, {
      semester: semesters.length + 1,
      sgpa: 0,
      credits: 0,
      date: new Date().toISOString()
    }]);
  };

  const updateSemester = (idx: number, field: string, value: any) => {
    const updated = [...semesters];
    updated[idx] = { ...updated[idx], [field]: value };
    setSemesters(updated);

    // Auto-calculate CGPA
    const totalCredits = updated.reduce((sum, s) => sum + s.credits, 0);
    const totalWeighted = updated.reduce((sum, s) => sum + s.sgpa * s.credits, 0);
    if (totalCredits > 0) {
      setCGPA(parseFloat((totalWeighted / totalCredits).toFixed(2)));
    }
  };

  const getGradeColor = (sgpa: number) => {
    if (sgpa >= 9) return 'text-green-600';
    if (sgpa >= 8) return 'text-blue-600';
    if (sgpa >= 7) return 'text-purple-600';
    if (sgpa >= 6) return 'text-amber-600';
    return 'text-red-600';
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Academic Dashboard</h1>
        <p className="text-slate-600 mb-8">Your academic progress at a glance</p>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-green-200 bg-green-50">
            <Card.Body>
              <p className="text-xs text-slate-600 uppercase">Current CGPA</p>
              <p className="text-3xl font-bold text-green-600">{cgpa.toFixed(2)}</p>
              <p className="text-xs text-slate-500 mt-1">/10.0</p>
            </Card.Body>
          </Card>

          <Card className="border-blue-200 bg-blue-50">
            <Card.Body>
              <p className="text-xs text-slate-600 uppercase">Total Semesters</p>
              <p className="text-3xl font-bold text-blue-600">{semesters.length}</p>
              <p className="text-xs text-slate-500 mt-1">Completed</p>
            </Card.Body>
          </Card>

          <Card className="border-purple-200 bg-purple-50">
            <Card.Body>
              <p className="text-xs text-slate-600 uppercase">Total Credits</p>
              <p className="text-3xl font-bold text-purple-600">
                {semesters.reduce((sum, s) => sum + s.credits, 0)}
              </p>
              <p className="text-xs text-slate-500 mt-1">Earned</p>
            </Card.Body>
          </Card>

          <Card className="border-orange-200 bg-orange-50">
            <Card.Body>
              <p className="text-xs text-slate-600 uppercase">Avg SGPA</p>
              <p className="text-3xl font-bold text-orange-600">
                {semesters.length > 0 
                  ? (semesters.reduce((sum, s) => sum + s.sgpa, 0) / semesters.length).toFixed(2)
                  : '0.00'
                }
              </p>
              <p className="text-xs text-slate-500 mt-1">Per semester</p>
            </Card.Body>
          </Card>
        </div>

        {/* CGPA Trend Chart */}
        {semesters.length > 0 && (
          <Card className="mb-6">
            <Card.Header>CGPA Trend</Card.Header>
            <Card.Body>
              <div className="h-48 bg-slate-50 rounded flex items-end gap-2 p-4">
                {semesters.map((sem, idx) => {
                  const height = (sem.sgpa / 10) * 100;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center">
                      <div className="relative w-full h-32 bg-slate-100 rounded flex items-end">
                        <div
                          className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded transition-all"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold mt-2 text-slate-600">S{sem.semester}</span>
                      <span className={`text-sm font-bold ${getGradeColor(sem.sgpa)}`}>
                        {sem.sgpa.toFixed(1)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card.Body>
          </Card>
        )}

        {/* Semesters Data */}
        <Card className="mb-6">
          <Card.Header>Semester Data</Card.Header>
          <Card.Body className="space-y-4">
            {semesters.length === 0 ? (
              <Alert variant="info">No semesters added yet. Add your semester data to track progress.</Alert>
            ) : (
              <div className="space-y-4">
                {semesters.map((sem, idx) => (
                  <div key={idx} className="border-b pb-4 last:border-b-0 grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="flex items-end">
                      <span className="font-semibold">Semester {sem.semester}</span>
                    </div>
                    <NumberInput
                      id={`sem-sgpa-${idx}`}
                      name={`sem-sgpa-${idx}`}
                      label="SGPA"
                      value={sem.sgpa}
                      onChange={(v) => updateSemester(idx, 'sgpa', v || 0)}
                      min={0}
                      max={10}
                      step={0.1}
                      allowDecimals
                    />
                    <NumberInput
                      id={`sem-credits-${idx}`}
                      name={`sem-credits-${idx}`}
                      label="Credits"
                      value={sem.credits}
                      onChange={(v) => updateSemester(idx, 'credits', v || 0)}
                      min={0}
                    />
                    <button
                      onClick={() => setSemesters(semesters.filter((_, i) => i !== idx))}
                      className="px-3 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200 text-sm font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-4">
              <button
                onClick={addSemester}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold"
              >
                + Add Semester
              </button>
              <button
                onClick={saveDashboard}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold"
              >
                Save Dashboard
              </button>
            </div>
          </Card.Body>
        </Card>

        {/* Grade Distribution */}
        {semesters.length > 0 && (
          <Card className="mb-6">
            <Card.Header>Performance Summary</Card.Header>
            <Card.Body className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-green-50 p-3 rounded">
                  <p className="text-xs text-slate-600">Highest SGPA</p>
                  <p className="text-2xl font-bold text-green-600">
                    {Math.max(...semesters.map(s => s.sgpa)).toFixed(2)}
                  </p>
                </div>
                <div className="bg-red-50 p-3 rounded">
                  <p className="text-xs text-slate-600">Lowest SGPA</p>
                  <p className="text-2xl font-bold text-red-600">
                    {Math.min(...semesters.map(s => s.sgpa)).toFixed(2)}
                  </p>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <p className="text-xs text-slate-600">Total Credits</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {semesters.reduce((sum, s) => sum + s.credits, 0)}
                  </p>
                </div>
                <div className="bg-purple-50 p-3 rounded">
                  <p className="text-xs text-slate-600">Avg per Semester</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {(semesters.reduce((sum, s) => sum + s.credits, 0) / semesters.length).toFixed(0)}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
