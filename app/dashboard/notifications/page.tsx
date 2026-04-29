'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getNotifications, markNotificationAsRead, clearReadNotifications } from '@/lib/storage';
import { Notification } from '@/types';
import { Bell, X, Check, Trash2, AlertCircle, TrendingUp, CheckSquare } from 'lucide-react';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        const userNotifications = getNotifications(user.id);
        setNotifications(userNotifications.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (notificationId: string) => {
    markNotificationAsRead(notificationId);
    setNotifications(notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  };

  const handleMarkAllAsRead = () => {
    notifications.forEach(n => {
      if (!n.read) {
        markNotificationAsRead(n.id);
      }
    });
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleClearRead = () => {
    clearReadNotifications(user!.id);
    setNotifications(notifications.filter(n => !n.read));
  };

  const handleDelete = (notificationId: string) => {
    const updated = notifications.filter(n => n.id !== notificationId);
    setNotifications(updated);
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'budget_alert':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'debt_due':
        return <TrendingUp className="w-5 h-5 text-warning" />;
      case 'task_reminder':
      case 'task_overdue':
        return <CheckSquare className="w-5 h-5 text-primary" />;
      default:
        return <Bell className="w-5 h-5 text-info" />;
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'budget_alert':
        return 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10';
      case 'debt_due':
        return 'border-warning bg-warning/10';
      case 'task_overdue':
        return 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10';
      case 'task_reminder':
        return 'border-primary bg-primary/5';
      default:
        return 'border-border bg-muted';
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now.getTime() - notificationDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours} h`;
    if (diffDays < 7) return `Il y a ${diffDays} j`;
    return notificationDate.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-muted rounded animate-pulse" />
            <div className="h-4 w-64 bg-muted rounded animate-pulse" />
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="p-4 rounded-xl border border-border bg-muted space-y-2">
              <div className="h-5 w-32 bg-muted rounded animate-pulse" />
              <div className="h-4 w-64 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Notifications</h2>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} notification(s) non lue(s)` : 'Toutes les notifications sont lues'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-foreground hover:bg-muted transition-colors"
            >
              <Check className="w-4 h-4" />
              <span className="font-medium">Tout marquer comme lu</span>
            </button>
          )}
          {notifications.some(n => n.read) && (
            <button
              onClick={handleClearRead}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-foreground hover:bg-muted transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span className="font-medium">Effacer les lues</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`p-4 rounded-xl border transition-all ${
                notification.read ? 'opacity-60 border-border bg-muted' : getNotificationColor(notification.type)
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-background">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className={`font-semibold ${notification.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {notification.title}
                    </h4>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {notification.message}
                  </p>
                  {!notification.read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-sm text-primary hover:underline"
                    >
                      Marquer comme lu
                    </button>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(notification.id)}
                  className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground hover:text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="p-4 rounded-full bg-muted mb-4">
            <Bell className="w-12 h-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Aucune notification
          </h3>
          <p className="text-muted-foreground">
            Vous serez notifié des alertes de budget, des échéances de dettes et des rappels de tâches.
          </p>
        </div>
      )}
    </div>
  );
}
