import { useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { DataTable, StatusBadge, Button, ConfirmDialog } from '../common';

export function ProgramTable({ programs, loading, onEdit, onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingProgram, setDeletingProgram] = useState(null);

  const handleDeleteClick = (program) => {
    setDeletingProgram(program);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingProgram && onDelete) {
      onDelete(deletingProgram.id);
    }
    setConfirmOpen(false);
    setDeletingProgram(null);
  };

  const handleCancelDelete = () => {
    setConfirmOpen(false);
    setDeletingProgram(null);
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (value, row) => (
        <Link
          to={`/programs/${row.id}`}
          className="font-medium text-primary-600 hover:text-primary-700 hover:underline transition-colors"
        >
          {value}
        </Link>
      ),
    },
    {
      key: 'targetAudience',
      label: 'Target Audience',
      sortable: true,
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      sortable: true,
      render: (value) => {
        if (!value) return '—';
        try {
          const d = new Date(value);
          if (Number.isNaN(d.getTime())) return '—';
          return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
          });
        } catch {
          return '—';
        }
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <StatusBadge status={value || 'Pending'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_value, row) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(row)}>
            <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
            </svg>
            <span className="sr-only">Edit</span>
          </Button>
          <Button variant="danger" size="sm" onClick={() => handleDeleteClick(row)}>
            <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={programs}
        loading={loading}
        emptyMessage="No programs found"
      />
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Program"
        message={`Are you sure you want to delete "${deletingProgram?.name || ''}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
}

ProgramTable.propTypes = {
  programs: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};
