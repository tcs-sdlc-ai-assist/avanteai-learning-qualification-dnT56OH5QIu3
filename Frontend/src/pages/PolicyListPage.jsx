import { useState, useEffect, useCallback } from 'react';
import { SearchBar, Button, LoadingSpinner } from '../components/common';
import { PolicyTable } from '../components/policies/PolicyTable';
import { PolicyForm } from '../components/policies/PolicyForm';
import * as policyApi from '../services/policyApi';
import * as programApi from '../services/programApi';

export default function PolicyListPage() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('');
  const [programs, setPrograms] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    programApi
      .getPrograms()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPrograms(data);
      })
      .catch(() => {
        setPrograms([]);
      });
  }, []);

  const fetchPolicies = useCallback(() => {
    setLoading(true);
    setError('');
    const params = {};
    if (programFilter) {
      params.programId = programFilter;
    }
    policyApi
      .getPolicies(params)
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPolicies(data);
      })
      .catch((err) => {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load policies.';
        setError(message);
        setPolicies([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [programFilter]);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const handleEdit = (policy) => {
    setEditingPolicy(policy);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await policyApi.deletePolicy(id);
      fetchPolicies();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to delete policy.';
      setError(message);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingPolicy(null);
  };

  const handleFormSuccess = () => {
    fetchPolicies();
  };

  const handleAddClick = () => {
    setEditingPolicy(null);
    setShowForm(true);
  };

  const filteredPolicies = policies.filter((p) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (p.title || '').toLowerCase().includes(term) ||
      (p.programName || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Policies</h1>
        <Button variant="primary" onClick={handleAddClick}>
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Policy
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="max-w-md flex-1">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search policies…"
          />
        </div>
        <div>
          <select
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            aria-label="Filter by program"
          >
            <option value="">All Programs</option>
            {programs.map((prog) => (
              <option key={prog.id} value={prog.id}>
                {prog.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {loading && !policies.length ? (
        <LoadingSpinner size="lg" className="py-12" />
      ) : (
        <div className="rounded-card border border-neutral-200 bg-white shadow-card">
          <PolicyTable
            policies={filteredPolicies}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      )}

      <PolicyForm
        isOpen={showForm}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        policy={editingPolicy}
      />
    </div>
  );
}
