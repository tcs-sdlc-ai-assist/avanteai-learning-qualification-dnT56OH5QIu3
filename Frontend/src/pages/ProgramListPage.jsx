import { useState, useEffect, useCallback } from 'react';
import { SearchBar, Button, LoadingSpinner } from '../components/common';
import { ProgramTable } from '../components/programs/ProgramTable';
import { ProgramForm } from '../components/programs/ProgramForm';
import * as programApi from '../services/programApi';

export default function ProgramListPage() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);
  const [error, setError] = useState('');

  const fetchPrograms = useCallback(() => {
    setLoading(true);
    setError('');
    programApi
      .getPrograms()
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPrograms(data);
      })
      .catch((err) => {
        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load programs.';
        setError(message);
        setPrograms([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const handleEdit = (program) => {
    setEditingProgram(program);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await programApi.deleteProgram(id);
      fetchPrograms();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to delete program.';
      setError(message);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProgram(null);
  };

  const handleFormSuccess = () => {
    fetchPrograms();
  };

  const handleAddClick = () => {
    setEditingProgram(null);
    setShowForm(true);
  };

  const filteredPrograms = programs.filter((p) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (p.name || '').toLowerCase().includes(term) ||
      (p.targetAudience || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Programs</h1>
        <Button variant="primary" onClick={handleAddClick}>
          <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Program
        </Button>
      </div>

      <div className="max-w-md">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search programs…"
        />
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

      {loading && !programs.length ? (
        <LoadingSpinner size="lg" className="py-12" />
      ) : (
        <div className="rounded-card border border-neutral-200 bg-white shadow-card">
          <ProgramTable
            programs={filteredPrograms}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      )}

      <ProgramForm
        isOpen={showForm}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        program={editingProgram}
      />
    </div>
  );
}
