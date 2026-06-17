import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, StatusBadge, Button, LoadingSpinner } from '../components/common';
import { PolicyTable } from '../components/policies/PolicyTable';
import { PolicyForm } from '../components/policies/PolicyForm';
import * as programApi from '../services/programApi';
import * as policyApi from '../services/policyApi';
import { formatDate } from '../utils/formatters';

export default function ProgramDetailPage() {
  const { id } = useParams();
  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [policies, setPolicies] = useState([]);
  const [policiesLoading, setPoliciesLoading] = useState(true);
  const [showPolicyForm, setShowPolicyForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);

  const fetchProgram = useCallback(() => {
    setLoading(true);
    setError('');
    programApi
      .getProgram(id)
      .then((res) => {
        setProgram(res.data?.data || res.data);
      })
      .catch((err) => {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load program.';
        setError(message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const fetchPolicies = useCallback(() => {
    setPoliciesLoading(true);
    policyApi
      .getPolicies({ programId: id })
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPolicies(data);
      })
      .catch(() => {
        setPolicies([]);
      })
      .finally(() => {
        setPoliciesLoading(false);
      });
  }, [id]);

  useEffect(() => {
    fetchProgram();
    fetchPolicies();
  }, [fetchProgram, fetchPolicies]);

  const handleEditPolicy = (policy) => {
    setEditingPolicy(policy);
    setShowPolicyForm(true);
  };

  const handleDeletePolicy = async (policyId) => {
    try {
      await policyApi.deletePolicy(policyId);
      fetchPolicies();
    } catch {
      // Error handled silently; table will remain unchanged
    }
  };

  const handlePolicyFormClose = () => {
    setShowPolicyForm(false);
    setEditingPolicy(null);
  };

  const handlePolicyFormSuccess = () => {
    fetchPolicies();
  };

  const handleAddPolicy = () => {
    setEditingPolicy(null);
    setShowPolicyForm(true);
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/programs"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
        >
          <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Programs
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

  if (!program) return null;

  return (
    <div className="space-y-6">
      <Link
        to="/programs"
        className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
      >
        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back to Programs
      </Link>

      <Card>
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-bold text-neutral-900">{program.name}</h1>
            <StatusBadge status={program.status || 'Pending'} />
          </div>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Target Audience
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">
                {program.targetAudience || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Due Date
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">
                {formatDate(program.dueDate) || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Status
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">
                {program.status || '—'}
              </dd>
            </div>
          </dl>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">Linked Policies</h2>
          <Button variant="primary" size="sm" onClick={handleAddPolicy}>
            <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Policy
          </Button>
        </div>
        <div className="rounded-card border border-neutral-200 bg-white shadow-card">
          <PolicyTable
            policies={policies}
            loading={policiesLoading}
            onEdit={handleEditPolicy}
            onDelete={handleDeletePolicy}
          />
        </div>
      </div>

      <PolicyForm
        isOpen={showPolicyForm}
        onClose={handlePolicyFormClose}
        onSuccess={handlePolicyFormSuccess}
        policy={editingPolicy}
        programId={id}
      />
    </div>
  );
}
