'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTransactions, saveTransaction, deleteTransaction } from '@/lib/storage';
import { Transaction, TransactionType, ExpenseNature } from '@/types';
import { Plus, Trash2, Edit2, Filter, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { TransactionsSkeleton } from '@/components/skeleton';

export default function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<TransactionType | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    type: 'expense' as TransactionType,
    amount: '',
    category: '',
    description: '',
    nature: 'need' as ExpenseNature,
    source: '',
  });

  const expenseCategories = ['Alimentation', 'Transport', 'Logement', 'Santé', 'Éducation', 'Loisirs', 'Shopping', 'Autres'];
  const incomeCategories = ['Salaire', 'Freelance', 'Investissement', 'Cadeau', 'Autres'];
  const contributionCategories = ['Épargne', 'Investissement', 'Autres'];

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        const userTransactions = getTransactions(user.id);
        setTransactions(userTransactions);
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  if (isLoading) {
    return <TransactionsSkeleton />;
  }

  const filteredTransactions = transactions.filter(t => 
    filter === 'all' || t.type === filter
  );

  const formatCurrency = (amount: number) => {
    const currency = user?.preferredCurrency || 'XAF';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const transaction: Transaction = {
      id: editingTransaction?.id || crypto.randomUUID(),
      userId: user.id,
      type: formData.type,
      amount: parseFloat(formData.amount),
      currency: user.preferredCurrency,
      category: formData.category,
      description: formData.description,
      nature: formData.type === 'expense' ? formData.nature : undefined,
      source: formData.type === 'income' ? formData.source : undefined,
      date: new Date(),
      createdAt: editingTransaction?.createdAt || new Date(),
    };

    saveTransaction(transaction);
    setTransactions([...transactions, transaction]);
    setShowModal(false);
    setEditingTransaction(null);
    setFormData({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      nature: 'need',
      source: '',
    });
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      type: transaction.type,
      amount: transaction.amount.toString(),
      category: transaction.category,
      description: transaction.description,
      nature: transaction.nature || 'need',
      source: transaction.source || '',
    });
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
      deleteTransaction(id);
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const getCategoryOptions = () => {
    switch (formData.type) {
      case 'expense':
        return expenseCategories;
      case 'income':
        return incomeCategories;
      case 'contribution':
        return contributionCategories;
      default:
        return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Transactions</h2>
          <p className="text-muted-foreground">Gérez vos revenus et dépenses</p>
        </div>
        <button
          onClick={() => {
            setEditingTransaction(null);
            setFormData({
              type: 'expense',
              amount: '',
              category: '',
              description: '',
              nature: 'need',
              source: '',
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Nouvelle</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 bg-card rounded-xl border border-border p-2">
        <Filter className="w-5 h-5 text-muted-foreground ml-2" />
        {(['all', 'expense', 'income', 'contribution'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === type
                ? 'bg-primary text-white'
                : 'text-foreground hover:bg-muted'
            }`}
          >
            {type === 'all' ? 'Toutes' : type === 'expense' ? 'Dépenses' : type === 'income' ? 'Revenus' : 'Cotisations'}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      <div className="bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
        {filteredTransactions.length > 0 ? (
          <div className="divide-y divide-border">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`p-3 rounded-xl ${
                      transaction.type === 'income'
                        ? 'bg-success/10'
                        : transaction.type === 'contribution'
                        ? 'bg-primary/10'
                        : 'bg-red-500/10'
                    }`}
                  >
                    {transaction.type === 'income' ? (
                      <ArrowUpRight className="w-5 h-5 text-success" />
                    ) : transaction.type === 'contribution' ? (
                      <ArrowUpRight className="w-5 h-5 text-primary" />
                    ) : (
                      <ArrowDownRight className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{transaction.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {transaction.category} • {formatDate(transaction.date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p
                    className={`text-lg font-semibold ${
                      transaction.type === 'income'
                        ? 'text-success'
                        : transaction.type === 'contribution'
                        ? 'text-primary'
                        : 'text-foreground'
                    }`}
                  >
                    {transaction.type === 'expense' ? '-' : '+'}
                    {formatCurrency(transaction.amount)}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(transaction)}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Edit2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                    <button
                      onClick={() => handleDelete(transaction.id)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <p>Aucune transaction trouvée</p>
            <p className="text-sm">Commencez par ajouter une nouvelle transaction</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-foreground mb-6">
                {editingTransaction ? 'Modifier' : 'Nouvelle'} Transaction
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as TransactionType, category: '' })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  >
                    <option value="expense">Dépense</option>
                    <option value="income">Revenu</option>
                    <option value="contribution">Cotisation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Montant
                  </label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Catégorie
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  >
                    <option value="">Sélectionner</option>
                    {getCategoryOptions().map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {formData.type === 'expense' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Nature
                    </label>
                    <select
                      value={formData.nature}
                      onChange={(e) => setFormData({ ...formData, nature: e.target.value as ExpenseNature })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="need">Besoin</option>
                      <option value="want">Envie</option>
                      <option value="unexpected">Imprévu</option>
                    </select>
                  </div>
                )}

                {formData.type === 'income' && (
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Source
                    </label>
                    <input
                      type="text"
                      value={formData.source}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Ex: Salaire, Freelance"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Description de la transaction"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingTransaction(null);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-border text-foreground hover:bg-muted transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 rounded-xl bg-primary text-white hover:opacity-90 transition-opacity"
                  >
                    {editingTransaction ? 'Modifier' : 'Ajouter'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
