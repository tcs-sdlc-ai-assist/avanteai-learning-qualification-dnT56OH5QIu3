import React from 'react';
import PropTypes from 'prop-types';
import { DataTable } from '../common';

const columns = [
  { key: 'employeeId', label: 'Employee ID', sortable: true },
  { key: 'completionDate', label: 'Completion Date', sortable: true },
  { key: 'course', label: 'Course', sortable: true },
];

export function EvidencePreviewTable({ data = [], loading = false }) {
  return (
    <div>
      {!loading && data.length > 0 && (
        <p className="mb-2 text-sm text-neutral-600">
          {data.length} {data.length === 1 ? 'row' : 'rows'} found
        </p>
      )}
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        emptyMessage="No evidence data to preview"
      />
    </div>
  );
}

EvidencePreviewTable.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      employeeId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      completionDate: PropTypes.string,
      course: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
};
