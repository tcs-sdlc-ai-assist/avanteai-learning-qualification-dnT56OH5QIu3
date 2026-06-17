import PropTypes from 'prop-types';
import { LoadingSpinner } from '../common';
import { formatDateTime } from '../../utils/formatters';

export function AlertList({ alerts, onMarkAsRead, loading }) {
  if (loading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }

  if (!alerts || alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-neutral-500">
        <svg
          className="mb-3 h-12 w-12 text-neutral-300"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.73 21a2 2 0 01-3.46 0" />
        </svg>
        <p className="text-sm font-medium">No notifications</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-neutral-200" role="list">
      {alerts.map((alert) => {
        const isUnread = !alert.isRead;
        return (
          <li key={alert.id}>
            <button
              type="button"
              onClick={() => {
                if (isUnread && onMarkAsRead) {
                  onMarkAsRead([alert.id]);
                }
              }}
              className={`flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 ${
                isUnread ? 'bg-primary-50' : 'bg-white'
              }`}
            >
              <div className="mt-1.5 flex-shrink-0">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full ${
                    isUnread ? 'bg-primary-600' : 'bg-neutral-300'
                  }`}
                  aria-label={isUnread ? 'Unread' : 'Read'}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm ${isUnread ? 'font-semibold text-neutral-900' : 'font-medium text-neutral-700'}`}>
                  {alert.title}
                </p>
                {alert.message && (
                  <p className="mt-0.5 text-sm text-neutral-500 line-clamp-2">
                    {alert.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-neutral-400">
                  {formatDateTime(alert.timestamp)}
                </p>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

AlertList.propTypes = {
  alerts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      title: PropTypes.string.isRequired,
      message: PropTypes.string,
      timestamp: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      isRead: PropTypes.bool,
    })
  ).isRequired,
  onMarkAsRead: PropTypes.func,
  loading: PropTypes.bool,
};
