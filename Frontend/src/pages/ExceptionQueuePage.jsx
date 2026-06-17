import React, { useState, useEffect, useCallback } from 'react';
import { Alert, Card, LoadingSpinner } from '../components/common';
import { ExceptionTable } from '../components/exceptions/ExceptionTable';
import { ExceptionDetailDrawer } from '../components/exceptions/ExceptionDetailDrawer';
import { getExceptionQueue } from '../services/exceptionApi';

export default function ExceptionQueuePage() {
  const [exceptions, setExceptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedExc, setSelectedExc] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchExceptions = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await getExceptionQueue();
      setExceptions(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load exception queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExceptions();
  }, [fetchExceptions]);

  const handleSelect = useCallback((exception) => {
    setSelectedExc(exception);
    setDrawerOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setSelectedExc(null);
  }, []);

  const handleAction = useCallback(() => {
    setDrawerOpen(false);
    setSelectedExc(null);
    fetchExceptions();
  }, [fetchExceptions]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Exception Queue</h1>

      {error && (
        <Alert variant="error" title="Error" onDismiss={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card>
        {loading && exceptions.length === 0 ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : (
          <ExceptionTable
            exceptions={exceptions}
            loading={loading}
            onSelect={handleSelect}
          />
        )}
      </Card>

      <ExceptionDetailDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        exception={selectedExc}
        onAction={handleAction}
      />
    </div>
  );
}
