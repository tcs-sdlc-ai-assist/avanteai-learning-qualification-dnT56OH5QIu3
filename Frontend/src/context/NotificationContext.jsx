import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import * as notificationApi from '../services/notificationApi';
import { createSignalRConnection, startConnection, stopConnection } from '../services/signalr';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

/**
 * NotificationProvider wraps children with real-time notification state.
 * @param {{ children: React.ReactNode }} props
 */
export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const connectionRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setAlerts([]);
      setUnreadCount(0);
      return;
    }

    let cancelled = false;

    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await notificationApi.getUnreadAlerts();
        if (!cancelled) {
          const data = response.data;
          setAlerts(Array.isArray(data.alerts) ? data.alerts : Array.isArray(data) ? data : []);
          if (typeof data.unreadCount === 'number') {
            setUnreadCount(data.unreadCount);
          } else if (Array.isArray(data)) {
            setUnreadCount(data.length);
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to fetch unread alerts:', err);
          setError('Failed to load notifications');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    init();

    const connection = createSignalRConnection();
    connectionRef.current = connection;

    connection.on('ReceiveAlert', (alert) => {
      if (!cancelled) {
        setAlerts((prev) => [alert, ...prev]);
        setUnreadCount((prev) => prev + 1);
      }
    });

    connection.on('UpdateUnreadCount', (count) => {
      if (!cancelled) {
        setUnreadCount(count);
      }
    });

    startConnection(connection).catch((err) => {
      if (!cancelled) {
        console.error('SignalR start failed:', err);
      }
    });

    return () => {
      cancelled = true;
      if (connectionRef.current) {
        stopConnection(connectionRef.current).catch((err) => {
          console.error('SignalR stop failed on cleanup:', err);
        });
        connectionRef.current = null;
      }
    };
  }, [isAuthenticated]);

  /**
   * Mark specific alerts as read.
   * @param {Array<string|number>} alertIds
   */
  const markAsRead = useCallback(async (alertIds) => {
    if (!alertIds || alertIds.length === 0) return;
    try {
      await notificationApi.markAsRead(alertIds);
      const idSet = new Set(alertIds);
      setAlerts((prev) =>
        prev.map((alert) =>
          idSet.has(alert.id) ? { ...alert, isRead: true } : alert,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - alertIds.length));
    } catch (err) {
      console.error('Failed to mark alerts as read:', err);
      throw err;
    }
  }, []);

  const value = useMemo(
    () => ({
      unreadCount,
      alerts,
      loading,
      error,
      markAsRead,
    }),
    [unreadCount, alerts, loading, error, markAsRead],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

NotificationProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Custom hook to consume NotificationContext.
 * @returns {{ unreadCount: number, alerts: Array, loading: boolean, error: string|null, markAsRead: Function }}
 */
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

export default NotificationContext;
