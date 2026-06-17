import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Button, LoadingSpinner } from '../components/common';
import { PolicyForm } from '../components/policies/PolicyForm';
import { VersionHistoryModal } from '../components/policies/VersionHistoryModal';
import * as policyApi from '../services/policyApi';
import { formatDate } from '../utils/formatters';

export default function PolicyDetailPage() {
  const { id } = useParams();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditForm, setShowEditForm] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);

  const fetchPolicy = useCallback(() => {
    setLoading(true);
    setError('');
    policyApi
      .getPolicy(id)
      .then((res) => {
        setPolicy(res.data?.data || res.data);
      })
      .catch((err) => {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load policy.';
        setError(message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchPolicy();
  }, [fetchPolicy]);

  const handleEditClose = () => {
    setShowEditForm(false);
  };

  const handleEditSuccess = () => {
    fetchPolicy();
  };

  const rulesDisplay = (() => {
    if (!policy?.rules) return null;
    if (typeof policy.rules === 'string') {
      try {
        return JSON.stringify(JSON.parse(policy.rules), null, 2);
      } catch {
        return policy.rules;
      }
    }
    return JSON.stringify(policy.rules, null, 2);
  })();

  if (loading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/policies"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
        >
          <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Policies
        </Link>
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      </div>
    );
  }

  if (!policy) return null;

  return (
    <div className="space-y-6">
      <Link
        to="/policies"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
      >
        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back to Policies
      </Link>

      <Card>
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-bold text-neutral-900">{policy.title}</h1>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowVersionHistory(true)}>
                <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Version History
              </Button>
              <Button variant="primary" size="sm" onClick={() => setShowEditForm(true)}>
                <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                </svg>
                Edit
              </Button>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Program
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">
                {policy.programName || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Current Version
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">
                {policy.currentVersion != null ? `v${policy.currentVersion}` : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Created At
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">
                {formatDate(policy.createdAt) || '—'}
              </dd>
            </div>
          </dl>

          {rulesDisplay && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Rules
              </h3>
              <pre className="max-h-64 overflow-auto rounded-md border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-700">
                {rulesDisplay}
              </pre>
            </div>
          )}
        </div>
      </Card>

      <PolicyForm
        isOpen={showEditForm}
        onClose={handleEditClose}
        onSuccess={handleEditSuccess}
        policy={policy}
      />

      <VersionHistoryModal
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        policyId={id}
      />
    </div>
  );
}
