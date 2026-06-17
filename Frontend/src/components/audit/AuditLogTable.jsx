import { useState } from 'react';
import PropTypes from 'prop-types';
import { DataTable, StatusBadge } from '../common';
import { formatDateTime, truncateText } from '../../utils/formatters';

const ACTION_STATUS_MAP = {
  Created: 'Approved',
  Updated: 'Pending',
  Deleted: 'Rejected',
};

export function AuditLogTable({ logs, loading, pagination, onPageChange, onSort, sortKey, sortDirection }) {
  const [expandedRow, setExpandedRow] = useState(null);

  const toggleExpand = (id) => {
    setExpandedRow((prev) => (prev === id ? null : id));
  };

  const columns = [
    {
      key: 'userName',
      label: 'User Name',
      sortable: true,
    },
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (value) => {
        const mapped = ACTION_STATUS_MAP[value] || 'Archived';
        return <StatusBadge status={mapped} size="sm" />;
      },
    },
    {
      key: 'entity',
      label: 'Entity',
      sortable: true,
    },
    {
      key: 'entityId',
      label: 'Entity ID',
      sortable: false,
    },
    {
      key: 'timestamp',
      label: 'Timestamp',
      sortable: true,
      render: (value) => formatDateTime(value),
    },
    {
      key: 'details',
      label: 'Details',
      sortable: false,
      render: (value, row) => {
        if (!value) return '—';
        const isExpanded = expandedRow === row.id;
        return (
          <div>
            <span className="text-neutral-700">
              {isExpanded ? value : truncateText(value, 60)}
            </span>
            {value.length > 60 && (
              <button
                type="button"
                onClick={() => toggleExpand(row.id)}
                className="ml-1 text-xs font-medium text-primary-600 hover:text-primary-700 focus:outline-none focus:underline"
              >
                {isExpanded ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const paginationConfig = pagination
    ? {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total: pagination.total,
        onPageChange,
      }
    : undefined;

  return (
    <DataTable
      columns={columns}
      data={logs}
      loading={loading}
      emptyMessage="No audit logs found"
      onSort={onSort}
      sortKey={sortKey}
      sortDirection={sortDirection}
      pagination={paginationConfig}
    />
  );
}

AuditLogTable.propTypes = {
  logs: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  pagination: PropTypes.shape({
    page: PropTypes.number.isRequired,
    pageSize: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
  }),
  onPageChange: PropTypes.func,
  onSort: PropTypes.func,
  sortKey: PropTypes.string,
  sortDirection: PropTypes.oneOf(['asc', 'desc']),
};
