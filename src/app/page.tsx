'use client';

import Link from 'next/link';
import { Calculator, TrendingUp, FileText, Target, AlertTriangle, Award } from 'lucide-react';

const calculators = [
  {
    name: 'SGPA Calculator',
    description: 'Calculate your Semester Grade Point Average',
    href: '/sgpa',
    icon: Calculator,
    color: 'bg-blue-500',
  },
  {
    name: 'CGPA Calculator',
    description: 'Calculate your Cumulative Grade Point Average',
    href: '/cgpa',
    icon: Award,
    color: 'bg-green-500',
  },
  {
    name: 'IA Predictor',
    description: 'Predict your Internal Assessment marks',
    href: '/ia-predictor',
    icon: TrendingUp,
    color: 'bg-purple-500',
  },
  {
    name: 'SEE Predictor',
    description: 'Calculate required SEE marks for target grade',
    href: '/see-predictor',
    icon: Target,
    color: 'bg-orange-500',
  },
  {
    name: 'Target Planner',
    description: 'Plan your target CGPA for future semesters',
    href: '/target-planner',
    icon: Target,
    color: 'bg-indigo-500',
  },
  {
    name: 'Backlog Tracker',
    description: 'Track and manage your backlogs',
    href: '/backlog',
    icon: AlertTriangle,
    color: 'bg-red-500',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900">
          Welcome to <span className="text-blue-600">GradePoint</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Your complete academic calculator suite for{' '}
          <span className="font-semibold text-gray-900">
            Vidyavardhaka College of Engineering
          </span>
          , Mysuru
        </p>
        <div className="flex gap-4 justify-center pt-4">
          <Link
            href="/sgpa"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Calculator className="h-5 w-5" />
            Start Calculating
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:border-gray-400 transition-colors"
          >
            <FileText className="h-5 w-5" />
            View Dashboard
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {calculators.map((calculator) => (
          <Link
            key={calculator.name}
            href={calculator.href}
            className="group relative bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-gray-300 transition-all"
          >
            <div className="flex items-start gap-4">
              <div className={`${calculator.color} rounded-lg p-3 text-white`}>
                <calculator.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {calculator.name}
                </h3>
                <p className="text-sm text-gray-600 mt-1">{calculator.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Features Section */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Why GradePoint?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-blue-600 font-semibold mb-2">🔒 Privacy First</div>
            <p className="text-sm text-gray-600">
              All calculations happen on your device. Your marks never leave your browser.
            </p>
          </div>
          <div>
            <div className="text-blue-600 font-semibold mb-2">✅ Verified Accuracy</div>
            <p className="text-sm text-gray-600">
              Built using official VVCE regulations and grading policies.
            </p>
          </div>
          <div>
            <div className="text-blue-600 font-semibold mb-2">⚡ Instant Results</div>
            <p className="text-sm text-gray-600">
              Get your GPA, predictions, and reports calculated instantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
