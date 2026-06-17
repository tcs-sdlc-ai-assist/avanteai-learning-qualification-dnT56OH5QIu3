import api from './api';

/**
 * Get the exception queue with optional query params.
 * @param {object} [params]
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getExceptionQueue = (params) => {
  return api.get('/exceptions/queue', { params });
};

/**
 * Approve an exception.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const approveException = (id) => {
  return api.put(`/exceptions/${id}/approve`);
};

/**
 * Override an exception with justification.
 * @param {string|number} id
 * @param {string} justification
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const overrideException = (id, justification) => {
  return api.put(`/exceptions/${id}/override`, { justification });
};

/**
 * Reject an exception.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const rejectException = (id) => {
  return api.put(`/exceptions/${id}/reject`);
};
