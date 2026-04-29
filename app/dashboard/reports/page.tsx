'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTransactions, getDebts } from '@/lib/storage';
import { Transaction, Debt } from '@/types';
import { FileText, Download, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { stringify } from 'csv-stringify/sync';

export default function ReportsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'all' | 'month' | 'year'>('month');

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        const userTransactions = getTransactions(user.id);
        const userDebts = getDebts(user.id);
        setTransactions(userTransactions);
        setDebts(userDebts);
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const formatCurrency = (amount: number) => {
    const currency = user?.preferredCurrency || 'XAF';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getFilteredTransactions = () => {
    const now = new Date();
    return transactions.filter(t => {
      if (dateRange === 'all') return true;
      const transactionDate = new Date(t.date);
      if (dateRange === 'month') {
        return transactionDate.getMonth() === now.getMonth() &&
               transactionDate.getFullYear() === now.getFullYear();
      }
      if (dateRange === 'year') {
        return transactionDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  };

  const filteredTransactions = getFilteredTransactions();

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalContributions = filteredTransactions
    .filter(t => t.type === 'contribution')
    .reduce((sum, t) => sum + t.amount, 0);

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Rapport Financier - Bz-finances', 14, 20);
    
    // User info
    doc.setFontSize(12);
    doc.text(`Utilisateur: ${user?.firstName} ${user?.lastName}`, 14, 30);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 14, 38);
    doc.text(`Période: ${dateRange === 'all' ? 'Tout' : dateRange === 'month' ? 'Ce mois' : 'Cette année'}`, 14, 46);

    // Summary
    doc.setFontSize(14);
    doc.text('Résumé', 14, 60);
    
    doc.setFontSize(11);
    doc.text(`Revenus totaux: ${formatCurrency(totalIncome)}`, 14, 70);
    doc.text(`Dépenses totales: ${formatCurrency(totalExpenses)}`, 14, 78);
    doc.text(`Cotisations: ${formatCurrency(totalContributions)}`, 14, 86);
    doc.text(`Solde: ${formatCurrency(totalIncome - totalExpenses)}`, 14, 94);

    // Transactions table
    doc.setFontSize(14);
    doc.text('Transactions', 14, 110);

    const tableData = filteredTransactions.map(t => [
      new Date(t.date).toLocaleDateString('fr-FR'),
      t.type === 'income' ? 'Revenu' : t.type === 'expense' ? 'Dépense' : 'Cotisation',
      t.category,
      t.description,
      formatCurrency(t.amount),
    ]);

    autoTable(doc, {
      head: [['Date', 'Type', 'Catégorie', 'Description', 'Montant']],
      body: tableData,
      startY: 115,
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [79, 70, 229],
        textColor: 255,
      },
    });

    // Debts table
    if (debts.length > 0) {
      const finalY = (doc as any).lastAutoTable.finalY + 20;
      doc.setFontSize(14);
      doc.text('Dettes & Prêts', 14, finalY);

      const debtData = debts.map(d => [
        d.type === 'owed' ? 'Dette' : 'Prêt',
        d.description,
        formatCurrency(d.amount),
        d.interestRate ? `${d.interestRate}%` : '-',
        d.dueDate ? new Date(d.dueDate).toLocaleDateString('fr-FR') : '-',
        d.status === 'paid' ? 'Payé' : 'En cours',
      ]);

      autoTable(doc, {
        head: [['Type', 'Description', 'Montant', 'Taux', 'Échéance', 'Statut']],
        body: debtData,
        startY: finalY + 10,
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [79, 70, 229],
          textColor: 255,
        },
      });
    }

    doc.save(`rapport-bzfinances-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportToCSV = () => {
    const csvData = filteredTransactions.map(t => ({
      Date: new Date(t.date).toLocaleDateString('fr-FR'),
      Type: t.type === 'income' ? 'Revenu' : t.type === 'expense' ? 'Dépense' : 'Cotisation',
      Catégorie: t.category,
      Description: t.description,
      Montant: t.amount,
      Devise: t.currency,
    }));

    const csv = stringify(csvData, {
      header: true,
      columns: {
        Date: 'Date',
        Type: 'Type',
        Catégorie: 'Catégorie',
        Description: 'Description',
        Montant: 'Montant',
        Devise: 'Devise',
      },
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions-bzfinances-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="h-12 w-12 bg-muted rounded-xl animate-pulse" />
            <div className="h-8 w-32 bg-muted rounded animate-pulse" />
          </div>
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="h-12 w-12 bg-muted rounded-xl animate-pulse" />
            <div className="h-8 w-32 bg-muted rounded animate-pulse" />
          </div>
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <div className="h-12 w-12 bg-muted rounded-xl animate-pulse" />
            <div className="h-8 w-32 bg-muted rounded animate-pulse" />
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
          <h2 className="text-2xl font-bold text-foreground">Rapports</h2>
          <p className="text-muted-foreground">Exportez vos données financières</p>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="flex items-center gap-2 bg-card rounded-xl border border-border p-2">
        {(['all', 'month', 'year'] as const).map((range) => (
          <button
            key={range}
            onClick={() => setDateRange(range)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              dateRange === range
                ? 'bg-primary text-white'
                : 'text-foreground hover:bg-muted'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{range === 'all' ? 'Tout' : range === 'month' ? 'Ce mois' : 'Cette année'}</span>
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-success/10 rounded-xl">
              <TrendingUp className="w-6 h-6 text-success" />
            </div>
            <span className="text-sm text-muted-foreground">Revenus</span>
          </div>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(totalIncome)}
          </p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-500/10 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-500" />
            </div>
            <span className="text-sm text-muted-foreground">Dépenses</span>
          </div>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(totalExpenses)}
          </p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Transactions</span>
          </div>
          <p className="text-3xl font-bold text-foreground">
            {filteredTransactions.length}
          </p>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-foreground mb-4">Exporter les données</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={exportToPDF}
            className="flex items-center justify-center gap-3 p-6 rounded-xl border border-border hover:bg-muted transition-colors group"
          >
            <div className="p-3 bg-red-500/10 rounded-lg group-hover:bg-red-500/20 transition-colors">
              <FileText className="w-6 h-6 text-red-500" />
            </div>
            <div className="text-left">
              <p className="font-medium text-foreground">Exporter en PDF</p>
              <p className="text-sm text-muted-foreground">Rapport complet avec tableaux</p>
            </div>
            <Download className="w-5 h-5 text-muted-foreground ml-auto" />
          </button>

          <button
            onClick={exportToCSV}
            className="flex items-center justify-center gap-3 p-6 rounded-xl border border-border hover:bg-muted transition-colors group"
          >
            <div className="p-3 bg-success/10 rounded-lg group-hover:bg-success/20 transition-colors">
              <FileText className="w-6 h-6 text-success" />
            </div>
            <div className="text-left">
              <p className="font-medium text-foreground">Exporter en CSV</p>
              <p className="text-sm text-muted-foreground">Données brutes pour Excel</p>
            </div>
            <Download className="w-5 h-5 text-muted-foreground ml-auto" />
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-foreground mb-4">Aperçu des transactions</h3>
        {filteredTransactions.length > 0 ? (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredTransactions.slice(0, 20).map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-3 bg-muted rounded-xl"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`p-2 rounded-lg ${
                      transaction.type === 'income'
                        ? 'bg-success/10'
                        : transaction.type === 'contribution'
                        ? 'bg-primary/10'
                        : 'bg-red-500/10'
                    }`}
                  >
                    {transaction.type === 'income' ? (
                      <TrendingUp className="w-4 h-4 text-success" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{transaction.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {transaction.category} • {new Date(transaction.date).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-foreground">
                  {formatCurrency(transaction.amount)}
                </p>
              </div>
            ))}
            {filteredTransactions.length > 20 && (
              <p className="text-center text-sm text-muted-foreground py-2">
                Et {filteredTransactions.length - 20} autres transactions...
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 rounded-full bg-muted mb-4">
              <FileText className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Aucune transaction
            </h3>
            <p className="text-muted-foreground">
              Aucune transaction trouvée pour cette période.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
