import React from 'react';
import PropTypes from 'prop-types';

const statusColorMap = {
  Active: 'bg-success-light text-green-800',
  Approved: 'bg-success-light text-green-800',
  High: 'bg-success-light text-green-800',
  Pending: 'bg-warning-light text-amber-800',
  Medium: 'bg-warning-light text-amber-800',
  Inactive: 'bg-error-light text-red-800',
  Rejected: 'bg-error-light text-red-800',
  Low: 'bg-error-light text-red-800',
  Archived: 'bg-neutral-200 text-neutral-700',
  Overridden: 'bg-neutral-200 text-neutral-700',
};

const sizeMap = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export function StatusBadge({ status, size = 'md' }) {
  const colorClasses = statusColorMap[status] || 'bg-neutral-200 text-neutral-700';
  const sizeClasses = sizeMap[size] || sizeMap.md;

  return (
    <span
      role="status"
      className={`inline-flex items-center rounded-full font-medium ${colorClasses} ${sizeClasses}`}
    >
      {status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  size: PropTypes.oneOf(['sm', 'md']),
};
