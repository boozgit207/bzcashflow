import { Transaction, Task, FinancialAnalysis, TaskOptimization } from '@/types';

// Local rule-based AI for financial analysis
export function analyzeFinances(transactions: Transaction[]): FinancialAnalysis {
  const income = transactions.filter(t => t.type === 'income');
  const expenses = transactions.filter(t => t.type === 'expense');
  
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  // Categorize expenses by nature
  const needs = expenses.filter(t => t.nature === 'need').reduce((sum, t) => sum + t.amount, 0);
  const wants = expenses.filter(t => t.nature === 'want').reduce((sum, t) => sum + t.amount, 0);
  const unexpected = expenses.filter(t => t.nature === 'unexpected').reduce((sum, t) => sum + t.amount, 0);

  const needsPercentage = totalExpenses > 0 ? (needs / totalExpenses) * 100 : 0;
  const wantsPercentage = totalExpenses > 0 ? (wants / totalExpenses) * 100 : 0;
  const unexpectedPercentage = totalExpenses > 0 ? (unexpected / totalExpenses) * 100 : 0;

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  // Generate recommendations based on analysis
  const recommendations: string[] = [];

  if (wantsPercentage > 30) {
    recommendations.push('Vos dépenses d\'envie représentent plus de 30% de vos dépenses. Essayez de réduire les achats non essentiels.');
  }

  if (unexpectedPercentage > 20) {
    recommendations.push('Les dépenses imprévues sont élevées. Envisagez de constituer un fonds d\'urgence.');
  }

  if (savingsRate < 10) {
    recommendations.push('Votre taux d\'épargne est inférieur à 10%. Essayez d\'épargner au moins 10% de vos revenus.');
  }

  if (savingsRate >= 20) {
    recommendations.push('Excellent taux d\'épargne ! Continuez ainsi et envisagez d\'investir vos économies.');
  }

  if (balance < 0) {
    recommendations.push('Attention : vos dépenses dépassent vos revenus. Revoyez votre budget rapidement.');
  }

  if (needsPercentage > 70) {
    recommendations.push('Vos dépenses de besoins sont élevées. Vérifiez si certaines peuvent être optimisées.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Votre budget est bien équilibré. Continuez à suivre vos dépenses !');
  }

  return {
    totalIncome,
    totalExpenses,
    balance,
    needsPercentage,
    wantsPercentage,
    unexpectedPercentage,
    savingsRate,
    recommendations,
  };
}

// Local rule-based AI for task optimization
export function optimizeTasks(tasks: Task[]): TaskOptimization {
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  
  // Sort tasks by priority and urgency
  const sortedTasks = [...pendingTasks].sort((a, b) => {
    // Priority order: urgent > important > low
    const priorityOrder = { urgent: 0, important: 1, low: 2 };
    const aPriority = priorityOrder[a.priority];
    const bPriority = priorityOrder[b.priority];
    
    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }
    
    // If same priority, sort by urgency
    if (a.isUrgent !== b.isUrgent) {
      return b.isUrgent ? -1 : 1;
    }
    
    // If same urgency, sort by due date
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    
    // If no due date, put last
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    
    return 0;
  });

  // Calculate estimated completion time (15 min per task average)
  const estimatedCompletionTime = sortedTasks.length * 15;

  // Generate tips
  const tips: string[] = [];

  const urgentCount = sortedTasks.filter(t => t.isUrgent).length;
  if (urgentCount > 3) {
    tips.push('Vous avez beaucoup de tâches urgentes. Priorisez celles qui ont des échéances proches.');
  }

  const overdueTasks = sortedTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date());
  if (overdueTasks.length > 0) {
    tips.push(`${overdueTasks.length} tâche(s) sont en retard. Concentrez-vous sur celles-ci d'abord.`);
  }

  const todayTasks = sortedTasks.filter(t => t.timeframe === 'today');
  if (todayTasks.length > 5) {
    tips.push("Vous avez beaucoup de tâches pour aujourd'hui. Utilisez le mode Pomodoro pour rester concentré.");
  }

  const importantNotUrgent = sortedTasks.filter(t => t.priority === 'important' && !t.isUrgent);
  if (importantNotUrgent.length > 0) {
    tips.push("Planifiez du temps pour les tâches importantes mais non urgentes pour éviter qu'elles ne deviennent urgentes.");
  }

  if (tips.length === 0) {
    tips.push('Votre organisation est excellente ! Continuez à planifier vos tâches.');
  }

  return {
    suggestedOrder: sortedTasks,
    tips,
    estimatedCompletionTime,
  };
}

// External AI integration (placeholder for future implementation)
export async function getExternalAIAnalysis(
  type: 'financial' | 'tasks',
  data: Transaction[] | Task[],
  apiKey?: string
): Promise<FinancialAnalysis | TaskOptimization | null> {
  if (!apiKey) {
    return null;
  }

  // TODO: Implement external AI API integration
  // This would call an external AI service (e.g., OpenAI, Anthropic, etc.)
  // For now, we'll use the local rule-based system as fallback
  
  if (type === 'financial') {
    return analyzeFinances(data as Transaction[]);
  } else {
    return optimizeTasks(data as Task[]);
  }
}
