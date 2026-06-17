import api from './api';

/**
 * Upload evidence file for a program.
 * @param {File} file
 * @param {string|number} programId
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const uploadEvidence = (file, programId) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('programId', programId);
  return api.post('/evidence/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * Preview an evidence file before uploading.
 * @param {File} file
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const previewEvidence = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/evidence/preview', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * Validate evidence for a program.
 * @param {string|number} programId
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const validateEvidence = (programId) => {
  return api.post('/evidence/validate', { programId });
};
