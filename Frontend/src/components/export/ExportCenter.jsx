import { useState } from 'react';
import PropTypes from 'prop-types';
import { Button, Card, FormField } from '../common';
import * as exportApi from '../../services/exportApi';

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV' },
  { value: 'json', label: 'JSON' },
];

const ENTITY_OPTIONS = [
  { value: 'evidence', label: 'Evidence' },
  { value: 'exceptions', label: 'Exceptions' },
  { value: 'auditlogs', label: 'Audit Logs' },
];

export function ExportCenter() {
  const [format, setFormat] = useState('csv');
  const [entity, setEntity] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!entity) {
      setError('Please select an entity to export.');
      return;
    }

    setLoading(true);
    try {
      const filters = {
        format,
        entity,
      };
      if (dateFrom) filters.dateFrom = dateFrom;
      if (dateTo) filters.dateTo = dateTo;

      const response = await exportApi.requestExport(filters);
      const blob = new Blob([response.data], {
        type: format === 'csv' ? 'text/csv' : 'application/json',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${entity}-export.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setSuccess('Export downloaded successfully.');
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Export failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Export Data">
      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-neutral-700">Format</legend>
          <div className="flex items-center gap-6">
            {FORMAT_OPTIONS.map((opt) => (
              <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
                <input
                  type="radio"
                  name="exportFormat"
                  value={opt.value}
                  checked={format === opt.value}
                  onChange={(e) => setFormat(e.target.value)}
                  className="h-4 w-4 border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </fieldset>

        <FormField
          label="Entity"
          name="entity"
          type="select"
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          options={ENTITY_OPTIONS}
          placeholder="Select entity to export"
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Date From"
            name="dateFrom"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <FormField
            label="Date To"
            name="dateTo"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-error/20 bg-error-light px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {success && (
          <div role="status" className="rounded-md border border-success/20 bg-success-light px-4 py-3 text-sm text-green-800">
            {success}
          </div>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" loading={loading} disabled={!entity}>
            {loading ? 'Exporting…' : 'Export'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

ExportCenter.propTypes = {};
