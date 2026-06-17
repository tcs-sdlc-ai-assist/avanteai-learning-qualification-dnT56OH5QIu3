import api from './api';

/**
 * Get policies with optional query params.
 * @param {object} [params]
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getPolicies = (params) => {
  return api.get('/policies', { params });
};

/**
 * Get a single policy by ID.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getPolicy = (id) => {
  return api.get(`/policies/${id}`);
};

/**
 * Create a new policy.
 * @param {object} data
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const createPolicy = (data) => {
  return api.post('/policies', data);
};

/**
 * Update an existing policy.
 * @param {string|number} id
 * @param {object} data
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const updatePolicy = (id, data) => {
  return api.put(`/policies/${id}`, data);
};

/**
 * Delete a policy.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const deletePolicy = (id) => {
  return api.delete(`/policies/${id}`);
};

/**
 * Get version history for a policy.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getPolicyVersions = (id) => {
  return api.get(`/policies/${id}/versions`);
};
