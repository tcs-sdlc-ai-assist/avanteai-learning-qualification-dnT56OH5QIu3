import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Modal, FormField, Button } from '../common';
import * as programApi from '../../services/programApi';

export function PolicyForm({ isOpen, onClose, onSuccess, policy, programId }) {
  const isEdit = Boolean(policy);

  const [formData, setFormData] = useState({
    programId: '',
    title: '',
    rules: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [programs, setPrograms] = useState([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoadingPrograms(true);
      programApi
        .getPrograms()
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
          setPrograms(data);
        })
        .catch(() => {
          setPrograms([]);
        })
        .finally(() => {
          setLoadingPrograms(false);
        });
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (policy) {
        setFormData({
          programId: String(policy.programId || ''),
          title: policy.title || '',
          rules: policy.rules
            ? typeof policy.rules === 'string'
              ? policy.rules
              : JSON.stringify(policy.rules, null, 2)
            : '',
        });
      } else {
        setFormData({
          programId: programId ? String(programId) : '',
          title: '',
          rules: '',
        });
      }
      setErrors({});
      setApiError('');
      setSubmitting(false);
    }
  }, [isOpen, policy, programId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.programId) {
      newErrors.programId = 'Program is required';
    }
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (formData.rules.trim()) {
      try {
        JSON.parse(formData.rules);
      } catch {
        newErrors.rules = 'Rules must be valid JSON';
      }
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');

    try {
      const { createPolicy, updatePolicy } = await import('../../services/policyApi');
      const payload = {
        ...formData,
        rules: formData.rules.trim() ? JSON.parse(formData.rules) : null,
      };
      if (isEdit) {
        await updatePolicy(policy.id, payload);
      } else {
        await createPolicy(payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'An error occurred. Please try again.';
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const programOptions = programs.map((p) => ({
    value: String(p.id),
    label: p.name,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Policy' : 'Add Policy'}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            loading={submitting}
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? 'Saving…' : isEdit ? 'Update' : 'Create'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {apiError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {apiError}
          </div>
        )}
        <FormField
          label="Program"
          name="programId"
          type="select"
          value={formData.programId}
          onChange={handleChange}
          error={errors.programId}
          options={programOptions}
          placeholder={loadingPrograms ? 'Loading programs…' : 'Select a program'}
          required
        />
        <FormField
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          error={errors.title}
          placeholder="Enter policy title"
          required
        />
        <FormField
          label="Rules (JSON)"
          name="rules"
          type="textarea"
          value={formData.rules}
          onChange={handleChange}
          error={errors.rules}
          placeholder='{"key": "value"}'
          rows={6}
        />
      </form>
    </Modal>
  );
}

PolicyForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  policy: PropTypes.object,
  programId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
