'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTransactions } from '@/lib/storage';
import { Transaction } from '@/types';
import { Plus, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { DashboardSkeleton } from '@/components/skeleton';

export default function DashboardPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // Simulate loading delay for skeleton effect
      const timer = setTimeout(() => {
        const userTransactions = getTransactions(user.id);
        setTransactions(userTransactions);

        const income = userTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const expenses = userTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        setTotalIncome(income);
        setTotalExpenses(expenses);
        setTotalBalance(income - expenses);
        setIsLoading(false);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [user]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  // Prepare chart data
  const expenseCategories = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const chartData = Object.entries(expenseCategories).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ['#4F46E5', '#22C55E', '#06B6D4', '#F59E0B', '#EF4444', '#8B5CF6'];

  const formatCurrency = (amount: number) => {
    const currency = user?.preferredCurrency || 'XAF';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Bonjour, {user?.firstName} 👋
          </h2>
          <p className="text-muted-foreground">
            Voici un aperçu de vos finances
          </p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity">
          <Plus className="w-5 h-5" />
          <span className="font-medium">Transaction</span>
        </button>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Balance */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Solde Total</span>
          </div>
          <p className="text-3xl font-bold text-foreground mb-2">
            {formatCurrency(totalBalance)}
          </p>
          <div className="flex items-center gap-2 text-sm">
            <span className={totalBalance >= 0 ? 'text-success' : 'text-red-500'}>
              {totalBalance >= 0 ? '+' : ''}{formatCurrency(totalBalance)}
            </span>
            <span className="text-muted-foreground">vs mois dernier</span>
          </div>
        </div>

        {/* Income */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-success/10 rounded-xl">
              <TrendingUp className="w-6 h-6 text-success" />
            </div>
            <span className="text-sm text-muted-foreground">Revenus</span>
          </div>
          <p className="text-3xl font-bold text-foreground mb-2">
            {formatCurrency(totalIncome)}
          </p>
          <div className="flex items-center gap-2 text-sm text-success">
            <ArrowUpRight className="w-4 h-4" />
            <span>+12% ce mois</span>
          </div>
        </div>

        {/* Expenses */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-500/10 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-500" />
            </div>
            <span className="text-sm text-muted-foreground">Dépenses</span>
          </div>
          <p className="text-3xl font-bold text-foreground mb-2">
            {formatCurrency(totalExpenses)}
          </p>
          <div className="flex items-center gap-2 text-sm text-red-500">
            <ArrowDownRight className="w-4 h-4" />
            <span>-5% ce mois</span>
          </div>
        </div>
      </div>

      {/* Charts and Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Distribution Chart */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Répartition des dépenses
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              Aucune dépense enregistrée
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Transactions récentes
          </h3>
          {transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.slice(0, 5).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        transaction.type === 'income'
                          ? 'bg-success/10'
                          : 'bg-red-500/10'
                      }`}
                    >
                      {transaction.type === 'income' ? (
                        <ArrowUpRight className="w-4 h-4 text-success" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{transaction.description}</p>
                      <p className="text-sm text-muted-foreground">{transaction.category}</p>
                    </div>
                  </div>
                  <p
                    className={`font-semibold ${
                      transaction.type === 'income' ? 'text-success' : 'text-foreground'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              Aucune transaction enregistrée
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
