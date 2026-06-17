import React, { useState, useEffect, useCallback } from 'react';
import { Button, Alert, Card, LoadingSpinner } from '../components/common';
import { UploadZone } from '../components/evidence/UploadZone';
import { EvidencePreviewTable } from '../components/evidence/EvidencePreviewTable';
import { getPrograms } from '../services/programApi';
import { previewEvidence, validateEvidence } from '../services/evidenceApi';

export default function EvidenceUploadPage() {
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [previewData, setPreviewData] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [validateLoading, setValidateLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchPrograms = async () => {
      setProgramsLoading(true);
      try {
        const res = await getPrograms();
        if (!cancelled) {
          setPrograms(res.data || []);
          if (res.data?.length > 0) {
            setSelectedProgramId(String(res.data[0].id));
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load programs.');
        }
      } finally {
        if (!cancelled) setProgramsLoading(false);
      }
    };
    fetchPrograms();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpload = useCallback(
    async (file) => {
      setError('');
      setValidationResult(null);
      setPreviewData([]);
      setUploadLoading(true);
      setPreviewLoading(true);
      try {
        const res = await previewEvidence(file);
        setPreviewData(res.data || []);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to upload and preview evidence file.');
      } finally {
        setUploadLoading(false);
        setPreviewLoading(false);
      }
    },
    []
  );

  const handleValidate = useCallback(async () => {
    if (!selectedProgramId) {
      setError('Please select a program before validating.');
      return;
    }
    setError('');
    setValidateLoading(true);
    try {
      const res = await validateEvidence(selectedProgramId);
      setValidationResult(res.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Validation failed. Please try again.');
    } finally {
      setValidateLoading(false);
    }
  }, [selectedProgramId]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Evidence Upload</h1>

      {error && (
        <Alert variant="error" title="Error" onDismiss={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Program Selector */}
      <Card>
        <div className="space-y-4">
          <div>
            <label
              htmlFor="program-select"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              Program
              <span className="text-error" aria-hidden="true"> *</span>
            </label>
            {programsLoading ? (
              <LoadingSpinner size="sm" className="justify-start" />
            ) : (
              <select
                id="program-select"
                aria-required="true"
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="" disabled>
                  Select a program
                </option>
                {programs.map((program) => (
                  <option key={program.id} value={String(program.id)}>
                    {program.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Upload Zone */}
          <UploadZone onUpload={handleUpload} loading={uploadLoading} />
        </div>
      </Card>

      {/* Preview Table */}
      {(previewData.length > 0 || previewLoading) && (
        <Card title="Evidence Preview">
          <EvidencePreviewTable data={previewData} loading={previewLoading} />
          {previewData.length > 0 && !previewLoading && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="primary"
                loading={validateLoading}
                disabled={!selectedProgramId}
                onClick={handleValidate}
              >
                Validate
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Validation Results */}
      {validationResult && (
        <Alert
          variant={validationResult.exceptionCount > 0 ? 'warning' : 'success'}
          title="Validation Complete"
        >
          <div className="flex flex-wrap gap-4">
            <span className="text-sm">
              <strong>Validated:</strong> {validationResult.validatedCount ?? 0}
            </span>
            <span className="text-sm">
              <strong>Exceptions:</strong> {validationResult.exceptionCount ?? 0}
            </span>
          </div>
        </Alert>
      )}
    </div>
  );
}
