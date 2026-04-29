'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getTasks, saveTask, deleteTask } from '@/lib/storage';
import { Task, TaskPriority, TaskStatus, TaskTimeframe } from '@/types';
import { Plus, Trash2, Edit2, Check, Clock, AlertCircle, Flame, Zap, Calendar, Pin, CheckCircle } from 'lucide-react';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { TasksSkeleton } from '@/components/skeleton';

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<TaskTimeframe | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'important' as TaskPriority,
    timeframe: 'today' as TaskTimeframe,
    isUrgent: false,
    dueDate: '',
  });

  useEffect(() => {
    if (user) {
      const timer = setTimeout(() => {
        const userTasks = getTasks(user.id);
        setTasks(userTasks);
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [user]);

  if (isLoading) {
    return <TasksSkeleton />;
  }

  const filteredTasks = tasks.filter(t => 
    filter === 'all' || t.timeframe === filter
  );

  // Eisenhower Matrix categories
  const urgentImportant = filteredTasks.filter(t => t.isUrgent && t.priority === 'important' && t.status !== 'completed');
  const urgentNotImportant = filteredTasks.filter(t => t.isUrgent && t.priority !== 'important' && t.status !== 'completed');
  const notUrgentImportant = filteredTasks.filter(t => !t.isUrgent && t.priority === 'important' && t.status !== 'completed');
  const notUrgentNotImportant = filteredTasks.filter(t => !t.isUrgent && t.priority !== 'important' && t.status !== 'completed');
  const completedTasks = filteredTasks.filter(t => t.status === 'completed');

  const formatDate = (date: Date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const task: Task = {
      id: editingTask?.id || crypto.randomUUID(),
      userId: user.id,
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: editingTask?.status || 'todo',
      timeframe: formData.timeframe,
      isUrgent: formData.isUrgent,
      dueDate: formData.dueDate ? new Date(formData.dueDate) : undefined,
      createdAt: editingTask?.createdAt || new Date(),
    };

    saveTask(task);
    setTasks([...tasks, task]);
    setShowModal(false);
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      priority: 'important',
      timeframe: 'today',
      isUrgent: false,
      dueDate: '',
    });
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      timeframe: task.timeframe,
      isUrgent: task.isUrgent,
      dueDate: task.dueDate ? task.dueDate.toISOString().split('T')[0] : '',
    });
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  const handleToggleComplete = (task: Task) => {
    const updatedTask = {
      ...task,
      status: task.status === 'completed' ? 'todo' : 'completed' as TaskStatus,
      completedAt: task.status === 'completed' ? undefined : new Date(),
    };
    saveTask(updatedTask);
    setTasks(tasks.map(t => t.id === task.id ? updatedTask : t));
  };

  const TaskCard = ({ task }: { task: Task }) => (
    <div className={`p-4 rounded-xl border ${task.status === 'completed' ? 'opacity-60' : ''} ${
      task.priority === 'urgent' ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10' :
      task.priority === 'important' ? 'border-primary bg-primary/5' :
      'border-border bg-muted'
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            {task.isUrgent && <AlertCircle className="w-4 h-4 text-red-500" />}
            <h4 className={`font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
              {task.title}
            </h4>
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground mb-2">{task.description}</p>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {task.dueDate && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleToggleComplete(task)}
            className={`p-2 rounded-lg transition-colors ${
              task.status === 'completed' ? 'bg-success text-white' : 'hover:bg-success/10 text-success'
            }`}
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleEdit(task)}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <Edit2 className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => handleDelete(task.id)}
            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );

  const MatrixSection = ({ title, tasks, color, icon: Icon }: { title: string; tasks: Task[]; color: string; icon: any }) => (
    <div className="space-y-3">
      <h3 className={`font-semibold text-lg ${color} flex items-center gap-2`}>
        <Icon className="w-5 h-5" />
        {title} ({tasks.length})
      </h3>
      {tasks.length > 0 ? (
        <div className="space-y-2">
          {tasks.map(task => <TaskCard key={task.id} task={task} />)}
        </div>
      ) : (
        <div className="p-4 border border-dashed border-border rounded-xl text-center text-muted-foreground text-sm">
          Aucune tâche
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Tâches</h2>
          <p className="text-muted-foreground">Organisez votre journée avec la matrice d'Eisenhower</p>
        </div>
        <button
          onClick={() => {
            setEditingTask(null);
            setFormData({
              title: '',
              description: '',
              priority: 'important',
              timeframe: 'today',
              isUrgent: false,
              dueDate: '',
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">Nouvelle tâche</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 bg-card rounded-xl border border-border p-2 overflow-x-auto">
        {(['all', 'today', 'this_week', 'this_month'] as const).map((timeframe) => (
          <button
            key={timeframe}
            onClick={() => setFilter(timeframe)}
            className={`px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
              filter === timeframe
                ? 'bg-primary text-white'
                : 'text-foreground hover:bg-muted'
            }`}
          >
            {timeframe === 'all' ? 'Toutes' : timeframe === 'today' ? "Aujourd'hui" : timeframe === 'this_week' ? 'Cette semaine' : 'Ce mois'}
          </button>
        ))}
      </div>

      {/* Pomodoro Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Eisenhower Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MatrixSection
              title="Urgent & Important"
              tasks={urgentImportant}
              color="text-red-500"
              icon={Flame}
            />
            <MatrixSection
              title="Urgent & Pas Important"
              tasks={urgentNotImportant}
              color="text-orange-500"
              icon={Zap}
            />
            <MatrixSection
              title="Pas Urgent & Important"
              tasks={notUrgentImportant}
              color="text-primary"
              icon={Calendar}
            />
            <MatrixSection
              title="Pas Urgent & Pas Important"
              tasks={notUrgentNotImportant}
              color="text-muted-foreground"
              icon={Pin}
            />
          </div>

          {/* Completed Tasks */}
          {completedTasks.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-lg text-muted-foreground flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Terminées ({completedTasks.length})
              </h3>
              <div className="space-y-2">
                {completedTasks.map(task => <TaskCard key={task.id} task={task} />)}
              </div>
            </div>
          )}
        </div>

        {/* Pomodoro Timer Sidebar */}
        <div className="lg:col-span-1">
          <PomodoroTimer />
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-xl font-semibold text-foreground mb-6">
                {editingTask ? 'Modifier' : 'Nouvelle'} Tâche
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Titre
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Titre de la tâche"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    placeholder="Description détaillée"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Priorité
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="urgent">Urgent</option>
                      <option value="important">Important</option>
                      <option value="low">Faible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Période
                    </label>
                    <select
                      value={formData.timeframe}
                      onChange={(e) => setFormData({ ...formData, timeframe: e.target.value as TaskTimeframe })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="today">Aujourd'hui</option>
                      <option value="this_week">Cette semaine</option>
                      <option value="this_month">Ce mois</option>
                      <option value="later">Plus tard</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="urgent"
                    checked={formData.isUrgent}
                    onChange={(e) => setFormData({ ...formData, isUrgent: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="urgent" className="text-sm font-medium text-foreground">
                    Marquer comme urgent
                  </label>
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
                      setEditingTask(null);
                    }}
                    className="flex-1 px-4 py-3 rounded-xl border border-border text-foreground hover:bg-muted transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-3 rounded-xl bg-primary text-white hover:opacity-90 transition-opacity"
                  >
                    {editingTask ? 'Modifier' : 'Ajouter'}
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
