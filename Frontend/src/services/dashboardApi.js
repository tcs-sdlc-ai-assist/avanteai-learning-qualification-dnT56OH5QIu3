import api from './api';

/**
 * Get dashboard analytics data.
 * @param {object} [params] - Query params for analytics filters.
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getAnalytics = (params) => {
  return api.get('/dashboard/analytics', { params });
};
