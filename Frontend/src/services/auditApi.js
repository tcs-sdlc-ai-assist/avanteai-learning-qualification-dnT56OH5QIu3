import api from './api';

/**
 * Get audit logs with optional filters and pagination.
 * @param {object} [params] - Query params for filtering/pagination.
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getAuditLogs = (params) => {
  return api.get('/auditlogs', { params });
};
