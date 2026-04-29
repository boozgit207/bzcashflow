// User Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  sex: 'male' | 'female' | 'other';
  passwordHash: string;
  secretQuestion?: string;
  secretAnswerHash?: string;
  profilePhoto?: string;
  preferredCurrency: 'XAF' | 'XOF';
  isGuest: boolean;
  createdAt: Date;
}

// Transaction Types
export type TransactionType = 'expense' | 'income' | 'contribution';
export type ExpenseNature = 'need' | 'want' | 'unexpected';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  currency: 'XAF' | 'XOF';
  category: string;
  description: string;
  nature?: ExpenseNature;
  source?: string;
  receiptPhoto?: string;
  date: Date;
  createdAt: Date;
}

// Debt Types
export interface Debt {
  id: string;
  userId: string;
  type: 'owed' | 'owing';
  description: string;
  amount: number;
  currency: 'XAF' | 'XOF';
  interestRate?: number;
  dueDate?: Date;
  status: 'pending' | 'paid' | 'overdue';
  createdAt: Date;
  paidAt?: Date;
}

// Task Types
export type TaskPriority = 'urgent' | 'important' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskTimeframe = 'today' | 'this_week' | 'this_month' | 'later';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  timeframe: TaskTimeframe;
  isUrgent: boolean;
  dueDate?: Date;
  completedAt?: Date;
  createdAt: Date;
}

// Notification Types
export type NotificationType = 'budget_alert' | 'debt_due' | 'task_reminder' | 'task_overdue';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

// Pomodoro Timer
export interface PomodoroSession {
  id: string;
  userId: string;
  type: 'work' | 'break';
  duration: number; // in minutes
  remainingTime: number; // in seconds
  isActive: boolean;
  startTime?: Date;
}

// AI Analysis
export interface FinancialAnalysis {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  needsPercentage: number;
  wantsPercentage: number;
  unexpectedPercentage: number;
  savingsRate: number;
  recommendations: string[];
}

export interface TaskOptimization {
  suggestedOrder: Task[];
  tips: string[];
  estimatedCompletionTime: number;
}

// Settings
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  language: 'fr' | 'en';
}
