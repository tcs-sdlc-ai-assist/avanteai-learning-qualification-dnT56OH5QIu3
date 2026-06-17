import React from 'react';
import PropTypes from 'prop-types';
import { EmptyState } from './EmptyState';
import { LoadingSpinner } from './LoadingSpinner';

function SortIcon({ direction }) {
  if (!direction) {
    return (
      <svg className="ml-1 inline h-4 w-4 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4M16 15l-4 4-4-4" />
      </svg>
    );
  }
  if (direction === 'asc') {
    return (
      <svg className="ml-1 inline h-4 w-4 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 15l4-4 4 4" />
      </svg>
    );
  }
  return (
    <svg className="ml-1 inline h-4 w-4 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 9l-4 4-4-4" />
    </svg>
  );
}

SortIcon.propTypes = {
  direction: PropTypes.oneOf(['asc', 'desc', null]),
};

function SkeletonRows({ columns, count = 5 }) {
  return Array.from({ length: count }).map((_, rowIdx) => (
    <tr key={rowIdx}>
      {columns.map((col) => (
        <td key={col.key} className="px-4 py-3">
          <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
        </td>
      ))}
    </tr>
  ));
}

SkeletonRows.propTypes = {
  columns: PropTypes.array.isRequired,
  count: PropTypes.number,
};

export function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No data available',
  onSort,
  sortKey,
  sortDirection,
  pagination,
}) {
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;

  const showFrom = pagination
    ? (pagination.page - 1) * pagination.pageSize + 1
    : null;
  const showTo = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.total)
    : null;

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-200 bg-neutral-50">
            {columns.map((col) => {
              const isSorted = sortKey === col.key;
              const ariaSortValue = isSorted
                ? sortDirection === 'asc'
                  ? 'ascending'
                  : 'descending'
                : undefined;

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSortValue}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-neutral-600 ${
                    col.sortable ? 'cursor-pointer select-none hover:text-neutral-900' : ''
                  }`}
                  onClick={
                    col.sortable && onSort ? () => onSort(col.key) : undefined
                  }
                >
                  <span className="inline-flex items-center">
                    {col.label}
                    {col.sortable && (
                      <SortIcon direction={isSorted ? sortDirection : null} />
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {loading && <SkeletonRows columns={columns} />}
          {!loading && data.length === 0 && (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState title={emptyMessage} />
              </td>
            </tr>
          )}
          {!loading &&
            data.map((row, rowIdx) => (
              <tr
                key={row.id ?? rowIdx}
                className="transition-colors hover:bg-neutral-50"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-neutral-700">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>

      {pagination && !loading && data.length > 0 && (
        <div className="flex items-center justify-between border-t border-neutral-200 px-4 py-3">
          <p className="text-sm text-neutral-600">
            Showing {showFrom}–{showTo} of {pagination.total}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-neutral-600">
              Page {pagination.page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  emptyMessage: PropTypes.string,
  onSort: PropTypes.func,
  sortKey: PropTypes.string,
  sortDirection: PropTypes.oneOf(['asc', 'desc']),
  pagination: PropTypes.shape({
    page: PropTypes.number.isRequired,
    pageSize: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
    onPageChange: PropTypes.func.isRequired,
  }),
};
