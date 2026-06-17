import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Modal, FormField, Button } from '../common';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Archived', label: 'Archived' },
];

export function ProgramForm({ isOpen, onClose, onSuccess, program }) {
  const isEdit = Boolean(program);

  const [formData, setFormData] = useState({
    name: '',
    targetAudience: '',
    dueDate: '',
    status: 'Pending',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (program) {
        setFormData({
          name: program.name || '',
          targetAudience: program.targetAudience || '',
          dueDate: program.dueDate ? program.dueDate.slice(0, 10) : '',
          status: program.status || 'Pending',
        });
      } else {
        setFormData({
          name: '',
          targetAudience: '',
          dueDate: '',
          status: 'Pending',
        });
      }
      setErrors({});
      setApiError('');
      setSubmitting(false);
    }
  }, [isOpen, program]);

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
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.targetAudience.trim()) {
      newErrors.targetAudience = 'Target audience is required';
    }
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required';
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
      const { createProgram, updateProgram } = await import('../../services/programApi');
      if (isEdit) {
        await updateProgram(program.id, formData);
      } else {
        await createProgram(formData);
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit Program' : 'Add Program'}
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
          label="Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Enter program name"
          required
        />
        <FormField
          label="Target Audience"
          name="targetAudience"
          value={formData.targetAudience}
          onChange={handleChange}
          error={errors.targetAudience}
          placeholder="Enter target audience"
          required
        />
        <FormField
          label="Due Date"
          name="dueDate"
          type="date"
          value={formData.dueDate}
          onChange={handleChange}
          error={errors.dueDate}
          required
        />
        {isEdit && (
          <FormField
            label="Status"
            name="status"
            type="select"
            value={formData.status}
            onChange={handleChange}
            options={STATUS_OPTIONS}
          />
        )}
      </form>
    </Modal>
  );
}

ProgramForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  program: PropTypes.object,
};
