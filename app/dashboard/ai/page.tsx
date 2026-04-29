'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTransactions, getTasks } from '@/lib/storage';
import { analyzeFinances, optimizeTasks } from '@/lib/ai';
import { Transaction, Task } from '@/types';
import { Brain, TrendingUp, CheckSquare, Lightbulb, Clock, AlertTriangle } from 'lucide-react';

export default function AIPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'financial' | 'tasks'>('financial');

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        const userTransactions = getTransactions(user.id);
        const userTasks = getTasks(user.id);
        setTransactions(userTransactions);
        setTasks(userTasks);
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const financialAnalysis = transactions.length > 0 ? analyzeFinances(transactions) : null;
  const taskOptimization = tasks.length > 0 ? optimizeTasks(tasks) : null;

  const formatCurrency = (amount: number) => {
    const currency = user?.preferredCurrency || 'XAF';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="h-6 w-32 bg-muted rounded animate-pulse" />
            <div className="h-8 w-48 bg-muted rounded animate-pulse" />
          </div>
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="h-6 w-32 bg-muted rounded animate-pulse" />
            <div className="h-8 w-48 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary" />
            IA Assistant
          </h2>
          <p className="text-muted-foreground">
            Analyses intelligentes de vos finances et de vos tâches
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-card rounded-xl border border-border p-2">
        <button
          onClick={() => setActiveTab('financial')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'financial'
              ? 'bg-primary text-white'
              : 'text-foreground hover:bg-muted'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Finances</span>
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'tasks'
              ? 'bg-primary text-white'
              : 'text-foreground hover:bg-muted'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Tâches</span>
        </button>
      </div>

      {/* Financial Analysis */}
      {activeTab === 'financial' && (
        <div className="space-y-6">
          {financialAnalysis ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-sm text-muted-foreground">Revenus</span>
                  </div>
                  <p className="text-3xl font-bold text-foreground">
                    {formatCurrency(financialAnalysis.totalIncome)}
                  </p>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-red-500/10 rounded-xl">
                      <AlertTriangle className="w-6 h-6 text-red-500" />
                    </div>
                    <span className="text-sm text-muted-foreground">Dépenses</span>
                  </div>
                  <p className="text-3xl font-bold text-foreground">
                    {formatCurrency(financialAnalysis.totalExpenses)}
                  </p>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-success/10 rounded-xl">
                      <Brain className="w-6 h-6 text-success" />
                    </div>
                    <span className="text-sm text-muted-foreground">Solde</span>
                  </div>
                  <p className="text-3xl font-bold text-foreground">
                    {formatCurrency(financialAnalysis.balance)}
                  </p>
                </div>
              </div>

              {/* Expense Breakdown */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-warning" />
                  Répartition des dépenses
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-muted rounded-xl">
                    <p className="text-sm text-muted-foreground mb-1">Besoins</p>
                    <p className="text-2xl font-bold text-foreground">
                      {financialAnalysis.needsPercentage.toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-4 bg-muted rounded-xl">
                    <p className="text-sm text-muted-foreground mb-1">Envies</p>
                    <p className="text-2xl font-bold text-foreground">
                      {financialAnalysis.wantsPercentage.toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-4 bg-muted rounded-xl">
                    <p className="text-sm text-muted-foreground mb-1">Imprévus</p>
                    <p className="text-2xl font-bold text-foreground">
                      {financialAnalysis.unexpectedPercentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Savings Rate */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-4">Taux d'épargne</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          financialAnalysis.savingsRate >= 20 ? 'bg-success' :
                          financialAnalysis.savingsRate >= 10 ? 'bg-primary' :
                          'bg-warning'
                        }`}
                        style={{ width: `${Math.min(financialAnalysis.savingsRate, 100)}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {financialAnalysis.savingsRate.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-warning" />
                  Recommandations
                </h3>
                <div className="space-y-3">
                  {financialAnalysis.recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-4 bg-muted rounded-xl"
                    >
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Lightbulb className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-foreground">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="p-4 rounded-full bg-muted mb-4">
                <TrendingUp className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aucune donnée financière
              </h3>
              <p className="text-muted-foreground">
                Ajoutez des transactions pour obtenir une analyse IA de vos finances.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Task Optimization */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          {taskOptimization ? (
            <>
              {/* Summary */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Temps estimé
                  </h3>
                  <p className="text-2xl font-bold text-foreground">
                    {taskOptimization.estimatedCompletionTime} min
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Basé sur une moyenne de 15 minutes par tâche
                </p>
              </div>

              {/* Tips */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-warning" />
                  Conseils d'organisation
                </h3>
                <div className="space-y-3">
                  {taskOptimization.tips.map((tip, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-4 bg-muted rounded-xl"
                    >
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Lightbulb className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-foreground">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Order */}
              <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-success" />
                  Ordre suggéré
                </h3>
                <div className="space-y-2">
                  {taskOptimization.suggestedOrder.map((task, index) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-4 p-3 bg-muted rounded-xl"
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white font-semibold text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{task.title}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          {task.isUrgent && <span className="text-red-500">Urgent</span>}
                          <span>•</span>
                          <span>{task.priority}</span>
                          {task.dueDate && (
                            <>
                              <span>•</span>
                              <span>{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="p-4 rounded-full bg-muted mb-4">
                <CheckSquare className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Aucune tâche
              </h3>
              <p className="text-muted-foreground">
                Ajoutez des tâches pour obtenir une optimisation IA de votre journée.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
