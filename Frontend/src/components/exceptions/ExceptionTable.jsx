import React from 'react';
import PropTypes from 'prop-types';
import { DataTable, StatusBadge, Button } from '../common';
import { formatSLACountdown } from '../../utils/formatters';

export function ExceptionTable({ exceptions = [], loading = false, onSelect }) {
  const columns = [
    { key: 'employeeId', label: 'Employee ID', sortable: true },
    { key: 'course', label: 'Course', sortable: true },
    {
      key: 'confidence',
      label: 'Confidence',
      sortable: true,
      render: (value) => <StatusBadge status={value || 'N/A'} size="sm" />,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => <StatusBadge status={value || 'N/A'} size="sm" />,
    },
    {
      key: 'slaDeadline',
      label: 'SLA Deadline',
      sortable: true,
      render: (value) => {
        const sla = formatSLACountdown(value);
        const colorMap = {
          red: 'text-error',
          green: 'text-success',
          neutral: 'text-neutral-500',
        };
        return (
          <span className={`text-sm font-medium ${colorMap[sla.color] || 'text-neutral-700'}`}>
            {sla.text}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_value, row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(row);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  const dataWithClick = exceptions.map((exc, idx) => ({
    ...exc,
    id: exc.id ?? idx,
  }));

  return (
    <div className="w-full overflow-x-auto">
      <DataTable
        columns={columns}
        data={dataWithClick}
        loading={loading}
        emptyMessage="No pending exceptions"
      />
    </div>
  );
}

ExceptionTable.propTypes = {
  exceptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      employeeId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      course: PropTypes.string,
      confidence: PropTypes.string,
      status: PropTypes.string,
      slaDeadline: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
  onSelect: PropTypes.func.isRequired,
};
