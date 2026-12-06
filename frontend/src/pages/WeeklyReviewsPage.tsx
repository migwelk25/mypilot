import { useEffect, useState } from 'react';
import {
  Plus,
  Save,
  Trash2,
  CalendarRange,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api, DEFAULT_USER_ID } from '../api/client';
import type { WeeklyReview } from '../types/mypilot';

function getCurrentMondayIso(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

export function WeeklyReviewsPage() {
  const [reviews, setReviews] = useState<WeeklyReview[]>([]);
  const [selectedId, setSelectedId] = useState<string | 'NEW'>('NEW');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [weekStartDate, setWeekStartDate] = useState(getCurrentMondayIso());
  const [difficulties, setDifficulties] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [nextPriorities, setNextPriorities] = useState('');

  function notify(msg: string) {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2500);
  }

  function fillForm(review: WeeklyReview) {
    setSelectedId(review.id);
    setWeekStartDate(
      review.weekStartDate
        ? new Date(review.weekStartDate).toISOString().split('T')[0]
        : getCurrentMondayIso(),
    );
    setDifficulties(review.difficulties ?? '');
    setLessonsLearned(review.lessonsLearned ?? '');
    setNextPriorities(review.nextPriorities ?? '');
  }

  function startNewReview() {
    setSelectedId('NEW');
    setWeekStartDate(getCurrentMondayIso());
    setDifficulties('');
    setLessonsLearned('');
    setNextPriorities('');
  }

  async function loadReviews(keepSelectedId?: string) {
    try {
      setLoading(true);
      const query = DEFAULT_USER_ID ? `?userId=${DEFAULT_USER_ID}` : '';
      const data = await api<WeeklyReview[]>(`/weekly-reviews${query}`);
      setReviews(data);
      setError(null);

      if (keepSelectedId && keepSelectedId !== 'NEW') {
        const found = data.find((r) => r.id === keepSelectedId);
        if (found) fillForm(found);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReviews();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!weekStartDate) return;

    try {
      setSaving(true);
      setError(null);

      const payload = {
        weekStartDate,
        difficulties: difficulties.trim() || undefined,
        lessonsLearned: lessonsLearned.trim() || undefined,
        nextPriorities: nextPriorities.trim() || undefined,
      };

      if (selectedId === 'NEW') {
        const created = await api<WeeklyReview>('/weekly-reviews', {
          method: 'POST',
          body: JSON.stringify({
            ...payload,
            ...(DEFAULT_USER_ID ? { userId: DEFAULT_USER_ID } : {}),
          }),
        });
        await loadReviews(created.id);
        notify('Bilan hebdomadaire enregistré');
      } else {
        await api<WeeklyReview>(`/weekly-reviews/${selectedId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        await loadReviews(selectedId);
        notify('Bilan mis à jour');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de sauvegarde');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api(`/weekly-reviews/${id}`, { method: 'DELETE' });
      const remaining = reviews.filter((r) => r.id !== id);
      setReviews(remaining);
      if (selectedId === id) {
        startNewReview();
      }
      notify('Bilan supprimé');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de suppression');
    }
  }

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Bilan hebdomadaire
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Prends du recul chaque semaine : blocages, apprentissages et cap à suivre.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedNotice && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {savedNotice}
            </div>
          )}

          <button
            type="button"
            onClick={startNewReview}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nouveau bilan
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Historique des bilans (4 colonnes) */}
        <div className="lg:col-span-4 rounded-2xl border border-white/[0.07] bg-[#111115] p-4 space-y-2 h-fit">
          <div className="flex items-center gap-2 px-2 pb-2 border-b border-white/[0.06]">
            <CalendarRange className="h-4 w-4 text-indigo-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Historique ({reviews.length})
            </h2>
          </div>

          {loading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-xl bg-white/[0.03]"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <p className="px-2 py-6 text-xs text-zinc-500 text-center">
              Aucun bilan enregistré pour l&apos;instant.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[460px] overflow-y-auto">
              {reviews.map((review) => {
                const isSelected = selectedId === review.id;
                const formattedDate = new Date(
                  review.weekStartDate,
                ).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                });

                return (
                  <div
                    key={review.id}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-colors ${
                      isSelected
                        ? 'bg-white/[0.09] text-white ring-1 ring-white/10'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => fillForm(review)}
                      className="flex-1 text-left truncate font-medium cursor-pointer"
                    >
                      Semaine du {formattedDate}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(review.id)}
                      className="opacity-0 group-hover:opacity-100 rounded-lg p-1 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400 transition-all cursor-pointer"
                      title="Supprimer ce bilan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Formulaire d'édition / création (8 colonnes) */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                {selectedId === 'NEW'
                  ? 'Rédiger un nouveau bilan'
                  : 'Modifier le bilan sélectionné'}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Début de semaine utilisé comme repère
              </p>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Semaine du
              </label>
              <input
                type="date"
                value={weekStartDate}
                onChange={(e) => setWeekStartDate(e.target.value)}
                required
                className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Difficultés & blocages rencontrés
            </label>
            <textarea
              rows={3}
              placeholder="Qu'est-ce qui a ralenti ou posé problème cette semaine ?"
              value={difficulties}
              onChange={(e) => setDifficulties(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Leçons apprises & victoires
            </label>
            <textarea
              rows={3}
              placeholder="Ce qui a bien fonctionné, ce que tu as compris ou débloqué..."
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Priorités de la semaine suivante
            </label>
            <textarea
              rows={3}
              placeholder="Les 2 ou 3 chantiers essentiels sur lesquels concentrer ton énergie..."
              value={nextPriorities}
              onChange={(e) => setNextPriorities(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving
                ? 'Enregistrement...'
                : selectedId === 'NEW'
                  ? 'Enregistrer le bilan'
                  : 'Mettre à jour'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}