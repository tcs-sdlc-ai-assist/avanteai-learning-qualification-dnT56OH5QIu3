import { useState, useEffect, useCallback } from 'react';
import { Card, FormField, LoadingSpinner, Alert } from '../components/common';
import { AuditLogTable } from '../components/audit/AuditLogTable';
import * as auditApi from '../services/auditApi';

const ACTION_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Created', label: 'Created' },
  { value: 'Updated', label: 'Updated' },
  { value: 'Deleted', label: 'Deleted' },
];

const PAGE_SIZE = 10;

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortKey, setSortKey] = useState('timestamp');
  const [sortDirection, setSortDirection] = useState('desc');

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('All');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        pageSize: PAGE_SIZE,
        sortBy: sortKey,
        sortDirection,
      };
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      if (userFilter.trim()) params.user = userFilter.trim();
      if (actionFilter && actionFilter !== 'All') params.action = actionFilter;

      const response = await auditApi.getAuditLogs(params);
      const data = response.data;
      const items = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
      const totalCount = typeof data?.total === 'number' ? data.total : items.length;
      setLogs(items);
      setTotal(totalCount);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to load audit logs.';
      setError(message);
      setLogs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, sortKey, sortDirection, dateFrom, dateTo, userFilter, actionFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleSort = (key) => {
    if (key === sortKey) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleApplyFilters = () => {
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Audit Log</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Review all system activity and changes.
        </p>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField
            label="Date From"
            name="auditDateFrom"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <FormField
            label="Date To"
            name="auditDateTo"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
          <FormField
            label="User"
            name="auditUser"
            type="text"
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            placeholder="Filter by user name"
          />
          <FormField
            label="Action"
            name="auditAction"
            type="select"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            options={ACTION_OPTIONS}
          />
        </div>
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={handleApplyFilters}
            className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            Apply Filters
          </button>
        </div>
      </Card>

      {error && (
        <Alert variant="error" title="Error">
          {error}
        </Alert>
      )}

      <Card>
        <AuditLogTable
          logs={logs}
          loading={loading}
          pagination={{ page, pageSize: PAGE_SIZE, total }}
          onPageChange={handlePageChange}
          onSort={handleSort}
          sortKey={sortKey}
          sortDirection={sortDirection}
        />
      </Card>
    </div>
  );
}
