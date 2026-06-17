import { useState } from 'react';
import { Button, Card, Alert, LoadingSpinner } from '../components/common';
import { AlertList } from '../components/notifications/AlertList';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationsPage() {
  const { alerts, loading, error, markAsRead, unreadCount } = useNotifications();
  const [markingAll, setMarkingAll] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleMarkAllAsRead = async () => {
    const unreadIds = alerts.filter((a) => !a.isRead).map((a) => a.id);
    if (unreadIds.length === 0) return;

    setMarkingAll(true);
    setLocalError('');
    try {
      await markAsRead(unreadIds);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Failed to mark all as read.';
      setLocalError(message);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleMarkSingleAsRead = async (alertIds) => {
    try {
      await markAsRead(alertIds);
    } catch {
      // error already logged in context
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Notifications</h1>
          <p className="mt-1 text-sm text-neutral-500">
            View and manage your notifications.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="secondary"
            size="sm"
            loading={markingAll}
            onClick={handleMarkAllAsRead}
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {(error || localError) && (
        <Alert variant="error" title="Error">
          {error || localError}
        </Alert>
      )}

      {loading ? (
        <LoadingSpinner size="lg" className="py-12" />
      ) : (
        <Card>
          <AlertList
            alerts={alerts}
            onMarkAsRead={handleMarkSingleAsRead}
            loading={false}
          />
        </Card>
      )}
    </div>
  );
}
