import api from './api';

/**
 * Request an export with the given filters. Returns a blob for file download.
 * @param {object} filters
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const requestExport = (filters) => {
  return api.post('/export', filters, {
    responseType: 'blob',
  });
};
