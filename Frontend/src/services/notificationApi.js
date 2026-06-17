import api from './api';

/**
 * Get unread notification alerts.
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getUnreadAlerts = () => {
  return api.get('/notifications/unread');
};

/**
 * Mark alerts as read.
 * @param {Array<string|number>} alertIds
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const markAsRead = (alertIds) => {
  return api.post('/notifications/markasread', { alertIds });
};
