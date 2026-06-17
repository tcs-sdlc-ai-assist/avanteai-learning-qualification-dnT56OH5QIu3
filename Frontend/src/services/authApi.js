import api from './api';

/**
 * Log in a user.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const login = (email, password) => {
  return api.post('/auth/login', { email, password });
};

/**
 * Register a new user.
 * @param {object} data - Registration payload.
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const register = (data) => {
  return api.post('/auth/register', data);
};
