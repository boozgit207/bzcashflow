import { User, Transaction, Debt, Task, Notification, AppSettings } from '@/types';

const STORAGE_KEYS = {
  USERS: 'bzfinances_users',
  CURRENT_USER: 'bzfinances_current_user',
  TRANSACTIONS: 'bzfinances_transactions',
  DEBTS: 'bzfinances_debts',
  TASKS: 'bzfinances_tasks',
  NOTIFICATIONS: 'bzfinances_notifications',
  SETTINGS: 'bzfinances_settings',
};

// Generic storage helpers
const getFromStorage = <T>(key: string): T[] => {
  if (typeof window === 'undefined') return [];
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.error(`Error reading ${key} from storage:`, error);
    return [];
  }
};

const setToStorage = <T>(key: string, data: T[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing ${key} to storage:`, error);
  }
};

const getSingleFromStorage = <T>(key: string): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error reading ${key} from storage:`, error);
    return null;
  }
};

const setSingleToStorage = <T>(key: string, data: T | null): void => {
  if (typeof window === 'undefined') return;
  try {
    if (data === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(data));
    }
  } catch (error) {
    console.error(`Error writing ${key} to storage:`, error);
  }
};

// User storage
export const getUsers = (): User[] => getFromStorage<User>(STORAGE_KEYS.USERS);

export const saveUser = (user: User): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  setToStorage(STORAGE_KEYS.USERS, users);
};

export const getUserByEmail = (email: string): User | undefined => {
  const users = getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const getCurrentUser = (): User | null => {
  return getSingleFromStorage<User>(STORAGE_KEYS.CURRENT_USER);
};

export const setCurrentUser = (user: User | null): void => {
  setSingleToStorage(STORAGE_KEYS.CURRENT_USER, user);
};

// Transaction storage
export const getTransactions = (userId: string): Transaction[] => {
  const allTransactions = getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS);
  return allTransactions.filter(t => t.userId === userId);
};

export const saveTransaction = (transaction: Transaction): void => {
  const allTransactions = getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS);
  const index = allTransactions.findIndex(t => t.id === transaction.id);
  if (index >= 0) {
    allTransactions[index] = transaction;
  } else {
    allTransactions.push(transaction);
  }
  setToStorage(STORAGE_KEYS.TRANSACTIONS, allTransactions);
};

export const deleteTransaction = (transactionId: string): void => {
  const allTransactions = getFromStorage<Transaction>(STORAGE_KEYS.TRANSACTIONS);
  const filtered = allTransactions.filter(t => t.id !== transactionId);
  setToStorage(STORAGE_KEYS.TRANSACTIONS, filtered);
};

// Debt storage
export const getDebts = (userId: string): Debt[] => {
  const allDebts = getFromStorage<Debt>(STORAGE_KEYS.DEBTS);
  return allDebts.filter(d => d.userId === userId);
};

export const saveDebt = (debt: Debt): void => {
  const allDebts = getFromStorage<Debt>(STORAGE_KEYS.DEBTS);
  const index = allDebts.findIndex(d => d.id === debt.id);
  if (index >= 0) {
    allDebts[index] = debt;
  } else {
    allDebts.push(debt);
  }
  setToStorage(STORAGE_KEYS.DEBTS, allDebts);
};

export const deleteDebt = (debtId: string): void => {
  const allDebts = getFromStorage<Debt>(STORAGE_KEYS.DEBTS);
  const filtered = allDebts.filter(d => d.id !== debtId);
  setToStorage(STORAGE_KEYS.DEBTS, filtered);
};

// Task storage
export const getTasks = (userId: string): Task[] => {
  const allTasks = getFromStorage<Task>(STORAGE_KEYS.TASKS);
  return allTasks.filter(t => t.userId === userId);
};

export const saveTask = (task: Task): void => {
  const allTasks = getFromStorage<Task>(STORAGE_KEYS.TASKS);
  const index = allTasks.findIndex(t => t.id === task.id);
  if (index >= 0) {
    allTasks[index] = task;
  } else {
    allTasks.push(task);
  }
  setToStorage(STORAGE_KEYS.TASKS, allTasks);
};

export const deleteTask = (taskId: string): void => {
  const allTasks = getFromStorage<Task>(STORAGE_KEYS.TASKS);
  const filtered = allTasks.filter(t => t.id !== taskId);
  setToStorage(STORAGE_KEYS.TASKS, filtered);
};

// Notification storage
export const getNotifications = (userId: string): Notification[] => {
  const allNotifications = getFromStorage<Notification>(STORAGE_KEYS.NOTIFICATIONS);
  return allNotifications.filter(n => n.userId === userId);
};

export const saveNotification = (notification: Notification): void => {
  const allNotifications = getFromStorage<Notification>(STORAGE_KEYS.NOTIFICATIONS);
  const index = allNotifications.findIndex(n => n.id === notification.id);
  if (index >= 0) {
    allNotifications[index] = notification;
  } else {
    allNotifications.push(notification);
  }
  setToStorage(STORAGE_KEYS.NOTIFICATIONS, allNotifications);
};

export const markNotificationAsRead = (notificationId: string): void => {
  const allNotifications = getFromStorage<Notification>(STORAGE_KEYS.NOTIFICATIONS);
  const notification = allNotifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
    setToStorage(STORAGE_KEYS.NOTIFICATIONS, allNotifications);
  }
};

export const clearReadNotifications = (userId: string): void => {
  const allNotifications = getFromStorage<Notification>(STORAGE_KEYS.NOTIFICATIONS);
  const filtered = allNotifications.filter(n => n.userId === userId && !n.read);
  setToStorage(STORAGE_KEYS.NOTIFICATIONS, filtered);
};

// Settings storage
export const getSettings = (): AppSettings => {
  const defaultSettings: AppSettings = {
    theme: 'system',
    biometricEnabled: false,
    notificationsEnabled: true,
    language: 'fr',
  };
  return getSingleFromStorage<AppSettings>(STORAGE_KEYS.SETTINGS) || defaultSettings;
};

export const saveSettings = (settings: AppSettings): void => {
  setSingleToStorage(STORAGE_KEYS.SETTINGS, settings);
};

// Clear all data (for logout or guest mode)
export const clearAllData = (): void => {
  if (typeof window === 'undefined') return;
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};
