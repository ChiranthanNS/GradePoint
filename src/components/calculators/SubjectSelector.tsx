'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardHeader, CardBody, CardFooter } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/Alert';
import { getSupportedCurriculumCombinations, getCurriculum } from '@/lib/curriculum/registry';
import type { Subject } from '@/types/academic';

export interface SubjectSelectorProps {
  onSubjectsLoaded: (subjects: readonly Subject[]) => void;
  onSelectionChange?: (batch: string, branch: string, semester: number) => void;
  onError?: (error: string) => void;
}

export interface SubjectSelectorState {
  batch: string;
  branch: string;
  semester: number;
}

/**
 * SubjectSelector Component
 *
 * Provides batch, branch, and semester selection with curriculum lookup.
 * Features:
 * - Dropdowns populated from curriculum registry
 * - Branch dropdown filtered by selected batch
 * - Semester dropdown filtered by selected branch
 * - URL state integration for shareable links
 * - Automatic subject loading on selection
 *
 * Requirements: 1.1, 9.2
 */
export function SubjectSelector({
  onSubjectsLoaded,
  onSelectionChange,
  onError,
}: SubjectSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State for the current selection
  const [state, setState] = useState<SubjectSelectorState>({
    batch: '',
    branch: '',
    semester: 0,
  });

  // Derived state for available options
  const [batches, setBatches] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [semesters, setSemesters] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get all supported combinations
  const allCombinations = getSupportedCurriculumCombinations();

  /**
   * Initialize state from URL search params
   * Allows for shareable links with pre-selected values
   */
  useEffect(() => {
    const batch = searchParams.get('batch') || '';
    const branch = searchParams.get('branch') || '';
    const semester = parseInt(searchParams.get('semester') || '0', 10);

    if (batch || branch || semester) {
      setState({ batch, branch, semester });
    }
  }, [searchParams]);

  /**
   * Update available batches from registry
   * This runs once on mount to populate the first dropdown
   */
  useEffect(() => {
    const uniqueBatches = Array.from(
      new Set(allCombinations.map((c) => c.batch))
    ).sort();
    setBatches(uniqueBatches);
  }, [allCombinations]);

  /**
   * Update available branches when batch changes
   * Filters combinations by selected batch
   */
  useEffect(() => {
    if (!state.batch) {
      setBranches([]);
      setSemesters([]);
      setState((prev) => ({ ...prev, branch: '', semester: 0 }));
      return;
    }

    const availableBranches = Array.from(
      new Set(
        allCombinations
          .filter((c) => c.batch === state.batch)
          .map((c) => c.branch)
      )
    ).sort();

    setBranches(availableBranches);

    // Reset branch and semester if current branch is no longer available
    if (!availableBranches.includes(state.branch)) {
      setState((prev) => ({ ...prev, branch: '', semester: 0 }));
      setSemesters([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.batch, allCombinations]);

  /**
   * Update available semesters when branch changes
   * Filters combinations by batch and branch
   */
  useEffect(() => {
    if (!state.batch || !state.branch) {
      setSemesters([]);
      setState((prev) => ({ ...prev, semester: 0 }));
      return;
    }

    const availableSemesters = Array.from(
      new Set(
        allCombinations
          .filter((c) => c.batch === state.batch && c.branch === state.branch)
          .map((c) => c.semester)
      )
    ).sort((a, b) => a - b);

    setSemesters(availableSemesters);

    // Reset semester if current semester is no longer available
    if (state.semester && !availableSemesters.includes(state.semester)) {
      setState((prev) => ({ ...prev, semester: 0 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.batch, state.branch, allCombinations]);

  /**
   * Load subjects when all three selections are made
   */
  useEffect(() => {
    if (!state.batch || !state.branch || !state.semester) {
      setError(null);
      return;
    }

    const loadSubjects = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = getCurriculum({
          batch: state.batch,
          branch: state.branch,
          semester: state.semester,
        });

        if (!result.ok) {
          const errorMsg = result.error.message || 'Failed to load curriculum';
          setError(errorMsg);
          if (onError) {
            onError(errorMsg);
          }
          return;
        }

        const subjects = (result.value.subjects || []) as Subject[];
        onSubjectsLoaded(subjects);

        // Update URL with current selection for shareability
        const params = new URLSearchParams();
        params.set('batch', state.batch);
        params.set('branch', state.branch);
        params.set('semester', state.semester.toString());
        router.push(`?${params.toString()}`, { scroll: false });
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'An error occurred';
        setError(errorMsg);
        if (onError) {
          onError(errorMsg);
        }
      } finally {
        setLoading(false);
      }
    };

    loadSubjects();
  }, [state.batch, state.branch, state.semester, onSubjectsLoaded, onError, router]);

  /**
   * Notify parent of selection changes
   */
  useEffect(() => {
    if (onSelectionChange && state.batch && state.branch && state.semester) {
      onSelectionChange(state.batch, state.branch, state.semester);
    }
  }, [state, onSelectionChange]);

  const handleBatchChange = (batch: string) => {
    setState({ batch, branch: '', semester: 0 });
  };

  const handleBranchChange = (branch: string) => {
    setState((prev) => ({ ...prev, branch, semester: 0 }));
  };

  const handleSemesterChange = (semester: number) => {
    setState((prev) => ({ ...prev, semester }));
  };

  return (
    <Card variant="default" className="w-full">
      <CardHeader className="border-b">
        <h2 className="text-lg font-semibold text-slate-900">
          Select Curriculum
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Choose your batch, branch, and semester to load subjects
        </p>
      </CardHeader>

      <CardBody className="space-y-6">
        {/* Error Alert */}
        {error && (
          <Alert variant="error">
            <div>
              <p className="font-semibold">Error Loading Curriculum</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </Alert>
        )}

        {/* Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Batch Selector */}
          <div className="flex flex-col">
            <label htmlFor="batch-select" className="block text-sm font-medium text-slate-700 mb-2">
              Batch
            </label>
            <select
              id="batch-select"
              value={state.batch}
              onChange={(e) => handleBatchChange(e.target.value)}
              disabled={batches.length === 0}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors"
              aria-describedby="batch-help"
            >
              <option value="">Select batch...</option>
              {batches.map((batch) => (
                <option key={batch} value={batch}>
                  {batch}
                </option>
              ))}
            </select>
            {batches.length === 0 && (
              <p id="batch-help" className="text-xs text-slate-500 mt-1">
                Loading batches...
              </p>
            )}
          </div>

          {/* Branch Selector */}
          <div className="flex flex-col">
            <label htmlFor="branch-select" className="block text-sm font-medium text-slate-700 mb-2">
              Branch
            </label>
            <select
              id="branch-select"
              value={state.branch}
              onChange={(e) => handleBranchChange(e.target.value)}
              disabled={!state.batch || branches.length === 0}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors"
              aria-describedby="branch-help"
            >
              <option value="">Select branch...</option>
              {branches.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
            {!state.batch && (
              <p id="branch-help" className="text-xs text-slate-500 mt-1">
                Select batch first
              </p>
            )}
            {state.batch && branches.length === 0 && (
              <p id="branch-help" className="text-xs text-slate-500 mt-1">
                No branches available
              </p>
            )}
          </div>

          {/* Semester Selector */}
          <div className="flex flex-col">
            <label htmlFor="semester-select" className="block text-sm font-medium text-slate-700 mb-2">
              Semester
            </label>
            <select
              id="semester-select"
              value={state.semester}
              onChange={(e) => handleSemesterChange(parseInt(e.target.value, 10))}
              disabled={!state.batch || !state.branch || semesters.length === 0}
              className="px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors"
              aria-describedby="semester-help"
            >
              <option value={0}>Select semester...</option>
              {semesters.map((semester) => (
                <option key={semester} value={semester}>
                  Semester {semester}
                </option>
              ))}
            </select>
            {!state.batch || !state.branch ? (
              <p id="semester-help" className="text-xs text-slate-500 mt-1">
                Select batch and branch first
              </p>
            ) : semesters.length === 0 ? (
              <p id="semester-help" className="text-xs text-slate-500 mt-1">
                No semesters available
              </p>
            ) : null}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
            <span className="text-sm font-medium">Loading subjects...</span>
          </div>
        )}

        {/* Info Text */}
        {!state.batch && !state.branch && !state.semester && !error && (
          <p className="text-sm text-slate-600 p-3 bg-slate-50 rounded-lg">
            Start by selecting a batch to view available branches and semesters.
          </p>
        )}

        {/* Selection Summary */}
        {state.batch && state.branch && state.semester && !loading && (
          <div className="p-3 bg-green-50 text-green-700 rounded-lg">
            <p className="text-sm font-medium">
              Selected: Batch {state.batch} • {state.branch} • Semester {state.semester}
            </p>
          </div>
        )}
      </CardBody>

      {/* Footer with Actions */}
      {state.batch && state.branch && state.semester && (
        <CardFooter className="border-t flex gap-2 justify-end bg-slate-50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setState({ batch: '', branch: '', semester: 0 })}
          >
            Clear Selection
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
