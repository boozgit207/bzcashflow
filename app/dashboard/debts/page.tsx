'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getDebts, saveDebt, deleteDebt } from '@/lib/storage';
import { Debt } from '@/types';
import { Plus, Trash2, Edit2, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

export default function DebtsPage() {
  const { user } = useAuth();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [filter, setFilter] = useState<'all' | 'owed' | 'owing'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    type: 'owed' as 'owed' | 'owing',
    description: '',
    amount: '',
    interestRate: '',
    dueDate: '',
  });

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        const userDebts = getDebts(user.id);
        setDebts(userDebts);
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  const filteredDebts = debts.filter(d => 
    filter === 'all' || d.type === filter
  );

  const owedDebts = filteredDebts.filter(d => d.type === 'owed');
  const owingDebts = filteredDebts.filter(d => d.type === 'owing');

  const totalOwed = owedDebts
    .filter(d => d.status !== 'paid')
    .reduce((sum, d) => sum + d.amount, 0);

  const totalOwing = owingDebts
    .filter(d => d.status !== 'paid')
    .reduce((sum, d) => sum + d.amount, 0);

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
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const isOverdue = (debt: Debt) => {
    if (!debt.dueDate || debt.status === 'paid') return false;
    return new Date(debt.dueDate) < new Date();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const debt: Debt = {
      id: editingDebt?.id || crypto.randomUUID(),
      userId: user.id,
      type: formData.type,
      description: formData.description,
      amount: parseFloat(formData.amount),
      currency: user.preferredCurrency,
      interestRate: formData.interestRate ? parseFloat(formData.interestRate) : undefined,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
      status: editingDebt?.status || 'pending',
      createdAt: editingDebt?.createdAt || new Date(),
    };

    saveDebt(debt);
    setDebts([...debts, debt]);
    setShowModal(false);
    setEditingDebt(null);
    setFormData({
      type: 'owed',
      description: '',
      amount: '',
      interestRate: '',
      dueDate: '',
    });
  };

  const handleEdit = (debt: Debt) => {
    setEditingDebt(debt);
    setFormData({
      type: debt.type,
      description: debt.description,
      amount: debt.amount.toString(),
      interestRate: debt.interestRate?.toString() || '',
      dueDate: debt.dueDate ? debt.dueDate.toISOString().split('T')[0] : '',
    });
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette dette ?')) {
      deleteDebt(id);
      setDebts(debts.filter(d => d.id !== id));
    }
  };

  const handleMarkAsPaid = (debt: Debt) => {
    const updatedDebt = {
      ...debt,
      status: 'paid' as const,
      paidAt: new Date(),
    };
    saveDebt(updatedDebt);
    setDebts(debts.map(d => d.id === debt.id ? updatedDebt : d));
  };

  const DebtCard = ({ debt }: { debt: Debt }) => (
    <div className={`p-4 rounded-xl border ${
      debt.status === 'paid' ? 'opacity-60 border-success bg-success/5' :
      isOverdue(debt) ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10' :
      'border-border bg-muted'
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {isOverdue(debt) && debt.status !== 'paid' && (
              <AlertCircle className="w-4 h-4 text-red-500" />
            )}
            <h4 className={`font-medium ${debt.status === 'paid' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
              {debt.description}
            </h4>
          </div>
          <p className="text-2xl font-bold text-foreground mb-2">
            {formatCurrency(debt.amount)}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {debt.interestRate && (
              <span>Taux: {debt.interestRate}%</span>
            )}
            {debt.dueDate && (
              <span>Échéance: {formatDate(debt.dueDate)}</span>
            )}
          </div>
          {debt.status === 'paid' && debt.paidAt && (
            <p className="text-sm text-success mt-2">
              Payé le {formatDate(debt.paidAt)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {debt.status !== 'paid' && (
            <button
              onClick={() => handleMarkAsPaid(debt)}
              className="p-2 rounded-lg hover:bg-success/10 text-success transition-colors"
              title="Marquer comme payé"
            >
              <TrendingUp className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => handleEdit(debt)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <Edit2 className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => handleDelete(debt.id)}
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-muted rounded animate-pulse" />
            <div className="h-4 w-64 bg-muted rounded animate-pulse" />
          </div>
          <div className="h-10 w-32 bg-muted rounded-xl animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <h2 className="text-2xl font-bold text-foreground">Dettes & Emprunts</h2>
          <p className="text-muted-foreground">Suivez vos dettes et vos prêts</p>
        </div>
        <button
          onClick={() => {
            setEditingDebt(null);
            setFormData({
              type: 'owed',
              description: '',
              amount: '',
              interestRate: '',
              dueDate: '',
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Nouveau</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Owed (Dettes à payer) */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-500/10 rounded-xl">
              <TrendingDown className="w-6 h-6 text-red-500" />
            </div>
            <span className="text-sm text-muted-foreground">Dettes à payer</span>
          </div>
          <p className="text-3xl font-bold text-foreground mb-2">
            {formatCurrency(totalOwed)}
          </p>
          <p className="text-sm text-muted-foreground">
            {owedDebts.filter(d => d.status !== 'paid').length} dette(s) en cours
          </p>
        </div>

        {/* Owing (Prêts à recevoir) */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-success/10 rounded-xl">
              <TrendingUp className="w-6 h-6 text-success" />
            </div>
            <span className="text-sm text-muted-foreground">Prêts à recevoir</span>
          </div>
          <p className="text-3xl font-bold text-foreground mb-2">
            {formatCurrency(totalOwing)}
          </p>
          <p className="text-sm text-muted-foreground">
            {owingDebts.filter(d => d.status !== 'paid').length} prêt(s) en cours
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 bg-card rounded-xl border border-border p-2">
        {(['all', 'owed', 'owing'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filter === type
                ? 'bg-primary text-white'
                : 'text-foreground hover:bg-muted'
            }`}
          >
            {type === 'all' ? 'Toutes' : type === 'owed' ? 'Dettes' : 'Prêts'}
          </button>
        ))}
      </div>

      {/* Debts List */}
      <div className="space-y-6">
        {/* Dettes à payer */}
        {filter === 'all' || filter === 'owed' ? (
          <div className="space-y-3">
            <h3 className="font-semibold text-lg text-foreground flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-500" />
              Dettes à payer ({owedDebts.filter(d => d.status !== 'paid').length})
            </h3>
            {owedDebts.length > 0 ? (
              <div className="space-y-2">
                {owedDebts.map(debt => <DebtCard key={debt.id} debt={debt} />)}
              </div>
            ) : (
              <div className="p-4 border border-dashed border-border rounded-xl text-center text-muted-foreground text-sm">
                Aucune dette enregistrée
              </div>
            )}
          </div>
        ) : null}

        {/* Prêts à recevoir */}
        {filter === 'all' || filter === 'owing' ? (
          <div className="space-y-3">
            <h3 className="font-semibold text-lg text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-success" />
              Prêts à recevoir ({owingDebts.filter(d => d.status !== 'paid').length})
            </h3>
            {owingDebts.length > 0 ? (
              <div className="space-y-2">
                {owingDebts.map(debt => <DebtCard key={debt.id} debt={debt} />)}
              </div>
            ) : (
              <div className="p-4 border border-dashed border-border rounded-xl text-center text-muted-foreground text-sm">
                Aucun prêt enregistré
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-foreground mb-6">
                {editingDebt ? 'Modifier' : 'Nouvelle'} Dette/Prêt
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'owed' | 'owing' })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  >
                    <option value="owed">Dette à payer</option>
                    <option value="owing">Prêt à recevoir</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Ex: Prêt bancaire, Prêt à Marie"
                    required
                  />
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
                    Taux d'intérêt (%) (optionnel)
                  </label>
                  <input
                    type="number"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0"
                    step="0.1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Date d'échéance (optionnel)
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingDebt(null);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-border text-foreground hover:bg-muted transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 rounded-xl bg-primary text-white hover:opacity-90 transition-opacity"
                  >
                    {editingDebt ? 'Modifier' : 'Ajouter'}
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
