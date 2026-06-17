import api from './api';

/**
 * Get all programs.
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getPrograms = () => {
  return api.get('/programs');
};

/**
 * Get a single program by ID.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getProgram = (id) => {
  return api.get(`/programs/${id}`);
};

/**
 * Create a new program.
 * @param {object} data
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const createProgram = (data) => {
  return api.post('/programs', data);
};

/**
 * Update an existing program.
 * @param {string|number} id
 * @param {object} data
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const updateProgram = (id, data) => {
  return api.put(`/programs/${id}`, data);
};

/**
 * Delete a program.
 * @param {string|number} id
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const deleteProgram = (id) => {
  return api.delete(`/programs/${id}`);
};
