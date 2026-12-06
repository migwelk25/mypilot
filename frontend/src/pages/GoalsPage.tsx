import { useEffect, useState } from 'react';
import {
  Plus,
  Target,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  X,
  AlertCircle,
} from 'lucide-react';
import { api, DEFAULT_USER_ID } from '../api/client';
import type {
  Goal,
  GoalCategory,
  GoalStatus,
  Milestone,
  Priority,
} from '../types/mypilot';

const categoryLabels: Record<GoalCategory, string> = {
  ACADEMIC: 'Académique',
  PROFESSIONAL: 'Professionnel',
  TECHNICAL: 'Technique',
  PERSONAL: 'Personnel',
  FINANCIAL: 'Financier',
  OTHER: 'Autre',
};

const statusMeta: Record<GoalStatus, { label: string; badge: string }> = {
  NOT_STARTED: {
    label: 'Non démarré',
    badge: 'bg-zinc-800 text-zinc-300',
  },
  IN_PROGRESS: {
    label: 'En cours',
    badge: 'bg-indigo-500/15 text-indigo-300',
  },
  COMPLETED: {
    label: 'Atteint',
    badge: 'bg-emerald-500/15 text-emerald-300',
  },
  ABANDONED: {
    label: 'Abandonné',
    badge: 'bg-rose-500/15 text-rose-300',
  },
};

export function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal création objectif
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('TECHNICAL');
  const [priority, setPriority] = useState<Priority>('HIGH');
  const [targetDate, setTargetDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Inputs de nouveaux jalons par goalId
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>(
    {},
  );

  async function loadGoals() {
    try {
      setLoading(true);
      const query = DEFAULT_USER_ID ? `?userId=${DEFAULT_USER_ID}` : '';
      const data = await api<Goal[]>(`/goals${query}`);
      setGoals(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadGoals();
  }, []);

  async function handleCreateGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      const created = await api<Goal>('/goals', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          priority,
          status: 'IN_PROGRESS',
          targetDate: targetDate || undefined,
          ...(DEFAULT_USER_ID ? { userId: DEFAULT_USER_ID } : {}),
        }),
      });
      setGoals((prev) => [{ ...created, milestones: created.milestones ?? [] }, ...prev]);
      setTitle('');
      setDescription('');
      setTargetDate('');
      setIsModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de création');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteGoal(id: string) {
    try {
      await api(`/goals/${id}`, { method: 'DELETE' });
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de suppression');
    }
  }

  async function handleAddMilestone(e: React.FormEvent, goalId: string) {
    e.preventDefault();
    const rawTitle = milestoneInputs[goalId]?.trim();
    if (!rawTitle) return;

    try {
      await api<Milestone>(`/goals/${goalId}/milestones`, {
        method: 'POST',
        body: JSON.stringify({ title: rawTitle }),
      });
      setMilestoneInputs((prev) => ({ ...prev, [goalId]: '' }));
      await loadGoals();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur ajout jalon');
    }
  }

  async function handleToggleMilestone(milestone: Milestone) {
    try {
      await api<Milestone>(`/milestones/${milestone.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: !milestone.isCompleted }),
      });
      await loadGoals();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur mise à jour jalon');
    }
  }

  async function handleDeleteMilestone(milestoneId: string) {
    try {
      await api(`/milestones/${milestoneId}`, { method: 'DELETE' });
      await loadGoals();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur suppression jalon');
    }
  }

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Objectifs & Jalons
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Découpe tes grands caps en étapes concrètes et mesure ton avancement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nouvel objectif
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl bg-white/[0.03]"
            />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.01] p-14 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-400">
            <Target className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-medium text-zinc-200">
            Aucun objectif défini
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Crée ton premier objectif pour suivre tes jalons étape par étape.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const st = statusMeta[goal.status];
            return (
              <div
                key={goal.id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="font-medium text-indigo-400">
                        {categoryLabels[goal.category]}
                      </span>
                      {goal.targetDate && (
                        <>
                          <span className="text-zinc-600">•</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(goal.targetDate).toLocaleDateString('fr-FR')}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${st.badge}`}
                      >
                        {st.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="rounded-lg p-1 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Supprimer l'objectif"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      {goal.title}
                    </h2>
                    {goal.description && (
                      <p className="mt-1 text-sm text-zinc-400">
                        {goal.description}
                      </p>
                    )}
                  </div>

                  {/* Barre de progression */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Progression</span>
                      <span className="font-medium text-zinc-200">
                        {goal.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Liste des jalons */}
                <div className="space-y-3 border-t border-white/[0.06] pt-4">
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Jalons ({goal.milestones.filter((m) => m.isCompleted).length}/
                    {goal.milestones.length})
                  </span>

                  <div className="space-y-1.5">
                    {goal.milestones.map((ms) => (
                      <div
                        key={ms.id}
                        className="group flex items-center justify-between gap-2 rounded-lg bg-white/[0.02] px-3 py-2 text-xs hover:bg-white/[0.04]"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleMilestone(ms)}
                          className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          {ms.isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-zinc-500" />
                          )}
                          <span
                            className={`truncate ${
                              ms.isCompleted
                                ? 'line-through text-zinc-500'
                                : 'text-zinc-200'
                            }`}
                          >
                            {ms.title}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteMilestone(ms.id)}
                          className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-rose-400 transition-opacity cursor-pointer"
                          title="Retirer ce jalon"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Ajout rapide d'un jalon */}
                  <form
                    onSubmit={(e) => handleAddMilestone(e, goal.id)}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      placeholder="Ajouter une étape clé..."
                      value={milestoneInputs[goal.id] ?? ''}
                      onChange={(e) =>
                        setMilestoneInputs((prev) => ({
                          ...prev,
                          [goal.id]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-lg border border-white/10 bg-[#09090b] px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                    >
                      Ajouter
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal création objectif */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121216] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <h2 className="text-base font-semibold text-white">
                Nouvel objectif
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Titre de l&apos;objectif *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Publier la v1 de Budgeter"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  autoFocus
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Pourquoi cet objectif est important..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Catégorie
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GoalCategory)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="TECHNICAL">Technique</option>
                    <option value="ACADEMIC">Académique</option>
                    <option value="PROFESSIONAL">Professionnel</option>
                    <option value="PERSONAL">Personnel</option>
                    <option value="FINANCIAL">Financier</option>
                    <option value="OTHER">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Priorité
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="LOW">Basse</option>
                    <option value="MEDIUM">Moyenne</option>
                    <option value="HIGH">Haute</option>
                    <option value="URGENT">Urgente</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Date cible
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Création...' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}