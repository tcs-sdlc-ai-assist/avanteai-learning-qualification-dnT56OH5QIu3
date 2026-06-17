import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Modal, LoadingSpinner } from '../common';
import { formatDateTime } from '../../utils/formatters';
import * as policyApi from '../../services/policyApi';

export function VersionHistoryModal({ isOpen, onClose, policyId }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedVersions, setExpandedVersions] = useState({});

  useEffect(() => {
    if (isOpen && policyId) {
      setLoading(true);
      setError('');
      setExpandedVersions({});
      policyApi
        .getPolicyVersions(policyId)
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
          const sorted = [...data].sort((a, b) => (b.version || 0) - (a.version || 0));
          setVersions(sorted);
        })
        .catch((err) => {
          const message =
            err?.response?.data?.message ||
            err?.message ||
            'Failed to load version history.';
          setError(message);
          setVersions([]);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, policyId]);

  const toggleExpand = (versionNumber) => {
    setExpandedVersions((prev) => ({
      ...prev,
      [versionNumber]: !prev[versionNumber],
    }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Version History" size="lg">
      {loading && (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="md" />
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!loading && !error && versions.length === 0 && (
        <p className="py-8 text-center text-sm text-neutral-500">
          No version history available.
        </p>
      )}

      {!loading && !error && versions.length > 0 && (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-neutral-200" aria-hidden="true" />
          <ul className="space-y-4">
            {versions.map((v) => {
              const versionKey = v.version ?? v.id;
              const isExpanded = expandedVersions[versionKey] || false;
              const rulesStr =
                v.rules != null
                  ? typeof v.rules === 'string'
                    ? v.rules
                    : JSON.stringify(v.rules, null, 2)
                  : null;

              return (
                <li key={versionKey} className="relative pl-10">
                  <div className="absolute left-2.5 top-1.5 h-3 w-3 rounded-full border-2 border-primary-500 bg-white" aria-hidden="true" />
                  <div className="rounded-md border border-neutral-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-neutral-900">
                        Version {v.version}
                      </span>
                      <span className="text-xs text-neutral-500">
                        {formatDateTime(v.createdAt || v.createdDate) || '—'}
                      </span>
                    </div>
                    {rulesStr && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => toggleExpand(versionKey)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded"
                        >
                          <svg
                            className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                          {isExpanded ? 'Hide Rules' : 'Show Rules'}
                        </button>
                        {isExpanded && (
                          <pre className="mt-2 max-h-48 overflow-auto rounded-md bg-neutral-50 p-3 text-xs text-neutral-700 border border-neutral-200">
                            {rulesStr}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Modal>
  );
}

VersionHistoryModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  policyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
