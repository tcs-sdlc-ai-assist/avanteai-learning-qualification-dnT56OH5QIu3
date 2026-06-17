import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import { useNotifications } from '../../context/NotificationContext';
import { formatDateTime } from '../../utils/formatters';

export function NotificationBell() {
  const { unreadCount, alerts, markAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const recentAlerts = alerts.slice(0, 5);

  const handleAlertClick = async (alert) => {
    if (!alert.isRead) {
      try {
        await markAsRead([alert.id]);
      } catch {
        // error already logged in context
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-full p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Icon name="bell" size={20} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-error text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-neutral-200 bg-white shadow-lg">
          <div className="border-b border-neutral-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-neutral-900">Notifications</h3>
          </div>

          {recentAlerts.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-neutral-500">
              No notifications
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-neutral-100 overflow-y-auto" role="list">
              {recentAlerts.map((alert) => (
                <li key={alert.id}>
                  <button
                    type="button"
                    onClick={() => handleAlertClick(alert)}
                    className={`flex w-full items-start gap-2 px-4 py-3 text-left transition-colors hover:bg-neutral-50 focus:outline-none focus:bg-neutral-50 ${
                      !alert.isRead ? 'bg-primary-50' : ''
                    }`}
                  >
                    <span
                      className={`mt-1.5 inline-block h-2 w-2 flex-shrink-0 rounded-full ${
                        !alert.isRead ? 'bg-primary-600' : 'bg-transparent'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-900">
                        {alert.title}
                      </p>
                      {alert.message && (
                        <p className="mt-0.5 truncate text-xs text-neutral-500">
                          {alert.message}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-neutral-400">
                        {formatDateTime(alert.timestamp)}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-neutral-200 px-4 py-2">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-sm font-medium text-primary-600 transition-colors hover:text-primary-700 focus:outline-none focus:underline"
            >
              View All
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
