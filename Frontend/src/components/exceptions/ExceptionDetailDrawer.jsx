import React, { useState, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Button, StatusBadge, ConfirmDialog } from '../common';
import { formatSLACountdown } from '../../utils/formatters';
import {
  approveException,
  overrideException,
  rejectException,
} from '../../services/exceptionApi';

export function ExceptionDetailDrawer({ isOpen, onClose, exception, onAction }) {
  const [actionLoading, setActionLoading] = useState('');
  const [showOverrideInput, setShowOverrideInput] = useState(false);
  const [justification, setJustification] = useState('');
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [error, setError] = useState('');
  const drawerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setShowOverrideInput(false);
      setJustification('');
      setShowRejectConfirm(false);
      setError('');
      setActionLoading('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleApprove = useCallback(async () => {
    if (!exception?.id) return;
    setError('');
    setActionLoading('approve');
    try {
      await approveException(exception.id);
      onAction('approve', exception.id);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to approve exception.');
    } finally {
      setActionLoading('');
    }
  }, [exception, onAction]);

  const handleOverrideSubmit = useCallback(async () => {
    if (!exception?.id || !justification.trim()) return;
    setError('');
    setActionLoading('override');
    try {
      await overrideException(exception.id, justification.trim());
      onAction('override', exception.id);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to override exception.');
    } finally {
      setActionLoading('');
    }
  }, [exception, justification, onAction]);

  const handleRejectConfirm = useCallback(async () => {
    if (!exception?.id) return;
    setShowRejectConfirm(false);
    setError('');
    setActionLoading('reject');
    try {
      await rejectException(exception.id);
      onAction('reject', exception.id);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to reject exception.');
    } finally {
      setActionLoading('');
    }
  }, [exception, onAction]);

  if (!exception) return null;

  const sla = formatSLACountdown(exception.slaDeadline);
  const slaColorMap = {
    red: 'text-error',
    green: 'text-success',
    neutral: 'text-neutral-500',
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exception-drawer-title"
        className={`fixed right-0 top-0 z-50 flex h-full w-96 max-w-full flex-col bg-white shadow-xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <h2
            id="exception-drawer-title"
            className="text-lg font-semibold text-neutral-900"
          >
            Exception Detail
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Close drawer"
          >
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <dl className="space-y-4">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Employee ID
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">{exception.employeeId}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Course
              </dt>
              <dd className="mt-1 text-sm text-neutral-900">{exception.course}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Confidence
              </dt>
              <dd className="mt-1">
                <StatusBadge status={exception.confidence || 'N/A'} />
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Status
              </dt>
              <dd className="mt-1">
                <StatusBadge status={exception.status || 'N/A'} />
              </dd>
            </div>
            {exception.reason && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Reason
                </dt>
                <dd className="mt-1 text-sm text-neutral-900">{exception.reason}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                SLA Countdown
              </dt>
              <dd className={`mt-1 text-sm font-medium ${slaColorMap[sla.color] || 'text-neutral-700'}`}>
                {sla.text}
              </dd>
            </div>
          </dl>

          {error && (
            <p className="mt-4 text-sm text-error" role="alert">
              {error}
            </p>
          )}

          {/* Override justification input */}
          {showOverrideInput && (
            <div className="mt-4">
              <label
                htmlFor="override-justification"
                className="mb-1 block text-sm font-medium text-neutral-700"
              >
                Override Justification
                <span className="text-error" aria-hidden="true"> *</span>
              </label>
              <textarea
                id="override-justification"
                aria-required="true"
                rows={3}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Enter justification for override..."
                className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 placeholder-neutral-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <div className="mt-2 flex gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  loading={actionLoading === 'override'}
                  disabled={!justification.trim()}
                  onClick={handleOverrideSubmit}
                  className="bg-warning text-white hover:bg-amber-600 focus:ring-warning"
                >
                  Submit Override
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowOverrideInput(false);
                    setJustification('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="border-t border-neutral-200 px-6 py-4">
          <div className="flex gap-3">
            <Button
              variant="primary"
              size="md"
              loading={actionLoading === 'approve'}
              disabled={!!actionLoading}
              onClick={handleApprove}
              className="bg-success text-white hover:bg-green-700 focus:ring-success"
            >
              Approve
            </Button>
            <Button
              variant="primary"
              size="md"
              loading={actionLoading === 'override'}
              disabled={!!actionLoading}
              onClick={() => setShowOverrideInput(true)}
              className="bg-warning text-white hover:bg-amber-600 focus:ring-warning"
            >
              Override
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={actionLoading === 'reject'}
              disabled={!!actionLoading}
              onClick={() => setShowRejectConfirm(true)}
            >
              Reject
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showRejectConfirm}
        onClose={() => setShowRejectConfirm(false)}
        onConfirm={handleRejectConfirm}
        title="Reject Exception"
        message="Are you sure you want to reject this exception? This action cannot be undone."
        confirmText="Reject"
        variant="danger"
      />
    </>
  );
}

ExceptionDetailDrawer.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  exception: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    employeeId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    course: PropTypes.string,
    confidence: PropTypes.string,
    status: PropTypes.string,
    reason: PropTypes.string,
    slaDeadline: PropTypes.string,
  }),
  onAction: PropTypes.func.isRequired,
};
