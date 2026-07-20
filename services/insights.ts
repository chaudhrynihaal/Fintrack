import { Ionicons } from '@expo/vector-icons';

import { Budget, Category, Transaction } from '../types';

import { calculateBudgetProgress, isSameMonth } from './budgets';
import { formatCurrency } from './format';

export interface Insight {
  id: string;
  kind: 'positive' | 'warning';
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
}

function previousMonth(reference: Date): Date {
  return new Date(reference.getFullYear(), reference.getMonth() - 1, 1);
}

export function computeInsights(
  transactions: Transaction[],
  budgets: Budget[],
  categories: Category[],
  currencyCode: string,
  reference: Date = new Date()
): Insight[] {
  const insights: Insight[] = [];
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const lastMonth = previousMonth(reference);

  const thisMonthExpenses = transactions.filter((t) => t.type === 'expense' && isSameMonth(t.date, reference));
  const lastMonthExpenses = transactions.filter((t) => t.type === 'expense' && isSameMonth(t.date, lastMonth));
  const thisMonthIncome = transactions.filter((t) => t.type === 'income' && isSameMonth(t.date, reference));
  const thisMonthSavings = transactions.filter((t) => t.type === 'saving' && isSameMonth(t.date, reference));
  const thisMonthSavingsDeducted = thisMonthSavings.filter((t) => t.deductFromBalance !== false);

  const totalThisMonth = thisMonthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const totalLastMonth = lastMonthExpenses.reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = thisMonthIncome.reduce((sum, t) => sum + t.amount, 0);
  const totalSavings = thisMonthSavings.reduce((sum, t) => sum + t.amount, 0);
  const totalSavingsDeducted = thisMonthSavingsDeducted.reduce((sum, t) => sum + t.amount, 0);

  // Month-over-month spending trend
  if (totalLastMonth > 0) {
    const change = ((totalThisMonth - totalLastMonth) / totalLastMonth) * 100;
    if (change <= -10) {
      insights.push({
        id: 'trend-down',
        kind: 'positive',
        icon: 'trending-down-outline',
        title: 'Spending is down',
        message: `You spent ${Math.abs(Math.round(change))}% less than last month — ${formatCurrency(totalThisMonth, currencyCode)} vs ${formatCurrency(totalLastMonth, currencyCode)}. Keep it up.`,
      });
    } else if (change >= 15) {
      insights.push({
        id: 'trend-up',
        kind: 'warning',
        icon: 'trending-up-outline',
        title: 'Spending is up',
        message: `You've spent ${Math.round(change)}% more than last month — ${formatCurrency(totalThisMonth, currencyCode)} vs ${formatCurrency(totalLastMonth, currencyCode)}.`,
      });
    }
  }

  // Budget adherence — worst overage and best headroom
  const overBudget: { name: string; over: number }[] = [];
  const underBudget: { name: string; percentage: number }[] = [];
  for (const budget of budgets) {
    const progress = calculateBudgetProgress(budget, transactions, reference);
    if (progress.spent === 0) continue;
    const name = categoryById.get(budget.categoryId)?.name ?? 'Other';
    if (progress.percentage > 1) {
      overBudget.push({ name, over: progress.spent - progress.limit });
    } else if (progress.percentage <= 0.7) {
      underBudget.push({ name, percentage: progress.percentage });
    }
  }
  overBudget.sort((a, b) => b.over - a.over);
  if (overBudget[0]) {
    insights.push({
      id: 'budget-over',
      kind: 'warning',
      icon: 'alert-circle-outline',
      title: `Over budget on ${overBudget[0].name}`,
      message: `You're ${formatCurrency(overBudget[0].over, currencyCode)} over your ${overBudget[0].name} budget this month.`,
    });
  }
  underBudget.sort((a, b) => a.percentage - b.percentage);
  if (underBudget[0]) {
    insights.push({
      id: 'budget-under',
      kind: 'positive',
      icon: 'checkmark-circle-outline',
      title: `${underBudget[0].name} budget under control`,
      message: `You've only used ${Math.round(underBudget[0].percentage * 100)}% of your ${underBudget[0].name} budget this month.`,
    });
  }

  // Category concentration
  const byCategory = new Map<string, number>();
  for (const t of thisMonthExpenses) {
    byCategory.set(t.categoryId, (byCategory.get(t.categoryId) ?? 0) + t.amount);
  }
  if (totalThisMonth > 0 && byCategory.size > 0) {
    const [topCategoryId, topAmount] = [...byCategory.entries()].sort((a, b) => b[1] - a[1])[0];
    const share = topAmount / totalThisMonth;
    if (share >= 0.4) {
      const name = categoryById.get(topCategoryId)?.name ?? 'Other';
      insights.push({
        id: 'concentration',
        kind: 'warning',
        icon: 'pie-chart-outline',
        title: `${name} dominates your spending`,
        message: `${name} makes up ${Math.round(share * 100)}% of your expenses this month — ${formatCurrency(topAmount, currencyCode)}.`,
      });
    }
  }

  // Overspending vs income (same formula Home uses for Balance)
  if (totalIncome > 0) {
    const balance = totalIncome - totalThisMonth - totalSavingsDeducted;
    if (balance < 0) {
      insights.push({
        id: 'overspend',
        kind: 'warning',
        icon: 'warning-outline',
        title: 'Spending more than you earn',
        message: `Your expenses and savings this month exceed your income by ${formatCurrency(Math.abs(balance), currencyCode)}.`,
      });
    } else {
      const savingsRate = totalSavings / totalIncome;
      if (savingsRate >= 0.2) {
        insights.push({
          id: 'good-savings-rate',
          kind: 'positive',
          icon: 'trophy-outline',
          title: 'Healthy savings rate',
          message: `You saved ${Math.round(savingsRate * 100)}% of your income this month — solid discipline.`,
        });
      }
    }
  }

  if (insights.length === 0 && thisMonthExpenses.length > 0) {
    insights.push({
      id: 'steady',
      kind: 'positive',
      icon: 'checkmark-done-outline',
      title: "You're on track",
      message: 'Nothing stands out this month — no budget overruns, no unusual spikes. Steady as it goes.',
    });
  }

  return insights;
}
