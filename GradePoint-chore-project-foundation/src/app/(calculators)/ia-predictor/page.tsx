'use client';

import { useState } from 'react';
import { Button, Card, Alert } from '@/components/common';
import { NumberInput } from '@/components/forms';

export default function IAPredictorPage() {
  const [cieMax, setCieMax] = useState(25);
  const [currentCIE, setCurrentCIE] = useState(0);
  const [targetIA, setTargetIA] = useState(0);
  const [result, setResult] = useState<any>(null);

  const calculatePrediction = () => {
    const maxAttainable = cieMax;
    const stillNeeded = Math.max(0, targetIA - currentCIE);
    const feasible = stillNeeded <= (cieMax - currentCIE);

    setResult({
      currentTotal: currentCIE,
      maxAttainable: maxAttainable,
      stillNeeded: stillNeeded,
      feasible: feasible,
      message: feasible 
        ? `You need ${stillNeeded.toFixed(1)} more marks in remaining tests to reach ${targetIA}`
        : `Target IA ${targetIA} is not achievable. Maximum possible: ${maxAttainable.toFixed(1)}`
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">IA Marks Predictor</h1>
        <p className="text-slate-600 mb-8">Predict marks needed to reach your IA target</p>

        <Card className="mb-6">
          <Card.Header>Enter Your Details</Card.Header>
          <Card.Body className="space-y-4">
            <NumberInput
              id="cie-max"
              name="cie-max"
              label="Maximum CIE Marks"
              value={cieMax}
              onChange={(v) => setCieMax(v || 25)}
              min={10}
              max={50}
            />
            
            <NumberInput
              id="current-cie"
              name="current-cie"
              label="Current CIE Marks"
              value={currentCIE}
              onChange={(v) => setCurrentCIE(v || 0)}
              min={0}
              max={cieMax}
            />

            <NumberInput
              id="target-ia"
              name="target-ia"
              label="Target IA Score"
              value={targetIA}
              onChange={(v) => setTargetIA(v || 0)}
              min={0}
              max={cieMax}
            />

            <Button onClick={calculatePrediction} variant="primary" className="w-full">
              Predict Marks
            </Button>
          </Card.Body>
        </Card>

        {result && (
          <Card className="mb-6 border-green-200 bg-green-50">
            <Card.Header>Prediction Result</Card.Header>
            <Card.Body className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded text-center">
                  <p className="text-sm text-slate-600">Current IA</p>
                  <p className="text-3xl font-bold text-green-600">{result.currentTotal.toFixed(1)}</p>
                </div>
                <div className="bg-white p-4 rounded text-center">
                  <p className="text-sm text-slate-600">Maximum Possible</p>
                  <p className="text-3xl font-bold text-blue-600">{result.maxAttainable.toFixed(1)}</p>
                </div>
              </div>

              <Alert variant={result.feasible ? 'success' : 'warning'}>
                {result.message}
              </Alert>

              <div className="bg-white p-4 rounded">
                <div className="w-full bg-slate-200 rounded-full h-4">
                  <div
                    className="bg-green-600 h-4 rounded-full transition-all"
                    style={{ width: `${(result.currentTotal / result.maxAttainable) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  {((result.currentTotal / result.maxAttainable) * 100).toFixed(1)}% Complete
                </p>
              </div>
            </Card.Body>
          </Card>
        )}
      </div>
    </div>
  );
}
