import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckSquare,
  Target,
  CalendarRange,
  ArrowUpRight,
  Circle,
  Clock,
  CheckCircle2,
  Plus,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { api, DEFAULT_USER_ID } from '../api/client';
import type {
  Goal,
  Priority,
  Project,
  Task,
  TaskStatus,
  WeeklyReview,
} from '../types/mypilot';

const priorityBadge: Record<Priority, { label: string; style: string }> = {
  LOW: { label: 'Basse', style: 'bg-zinc-800 text-zinc-400' },
  MEDIUM: { label: 'Moyenne', style: 'bg-sky-500/10 text-sky-300' },
  HIGH: { label: 'Haute', style: 'bg-amber-500/10 text-amber-300' },
  URGENT: { label: 'Urgente', style: 'bg-rose-500/10 text-rose-300' },
};

const statusOrder: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [reviews, setReviews] = useState<WeeklyReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ajout rapide de tâche
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  async function loadDashboard() {
    try {
      setLoading(true);
      const query = DEFAULT_USER_ID ? `?userId=${DEFAULT_USER_ID}` : '';
      const [p, t, g, r] = await Promise.all([
        api<Project[]>(`/projects${query}`),
        api<Task[]>(`/tasks${query}`),
        api<Goal[]>(`/goals${query}`),
        api<WeeklyReview[]>(`/weekly-reviews${query}`),
      ]);
      setProjects(p);
      setTasks(t);
      setGoals(g);
      setReviews(r);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  async function handleQuickAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;

    try {
      setAddingTask(true);
      const created = await api<Task>('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: quickTaskTitle.trim(),
          priority: 'HIGH',
          ...(DEFAULT_USER_ID ? { userId: DEFAULT_USER_ID } : {}),
        }),
      });
      setTasks((prev) => [created, ...prev]);
      setQuickTaskTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur création tâche');
    } finally {
      setAddingTask(false);
    }
  }

  async function handleCycleTask(task: Task) {
    const nextStatus =
      statusOrder[(statusOrder.indexOf(task.status) + 1) % statusOrder.length];

    try {
      const updated = await api<Task>(`/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur mise à jour tâche');
    }
  }

  const openTasks = tasks.filter((t) => t.status !== 'DONE');
  const urgentCount = openTasks.filter(
    (t) => t.priority === 'URGENT' || t.priority === 'HIGH',
  ).length;
  const activeProjects = projects.filter(
    (p) => p.status !== 'COMPLETED' && p.status !== 'ARCHIVED',
  );
  const activeGoals = goals.filter((g) => g.status !== 'COMPLETED');
  const latestReview = reviews[0];

  const todayFormatted = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="space-y-8">
      {/* En-tête + Ajout rapide */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-400 capitalize">
            {todayFormatted}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Tableau de bord
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Ton cockpit quotidien : priorités, chantiers en cours et cap hebdo.
          </p>
        </div>

        <form
          onSubmit={handleQuickAddTask}
          className="flex items-center gap-2 w-full lg:w-96"
        >
          <input
            type="text"
            placeholder="Capture rapide d'une tâche..."
            value={quickTaskTitle}
            onChange={(e) => setQuickTaskTitle(e.target.value)}
            className="flex-1 rounded-xl border border-white/10 bg-[#111115] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={addingTask}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </form>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 cartes KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/projects"
          className="group rounded-2xl border border-white/[0.07] bg-[#111115] p-5 hover:border-indigo-500/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Projets actifs
            </span>
            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
              <FolderKanban className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {loading ? '—' : activeProjects.length}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            sur {projects.length} projet{projects.length > 1 ? 's' : ''} au total
          </p>
        </Link>

        <Link
          to="/tasks"
          className="group rounded-2xl border border-white/[0.07] bg-[#111115] p-5 hover:border-emerald-500/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Tâches ouvertes
            </span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <CheckSquare className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {loading ? '—' : openTasks.length}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            dont {urgentCount} haute priorité / urgente{urgentCount > 1 ? 's' : ''}
          </p>
        </Link>

        <Link
          to="/goals"
          className="group rounded-2xl border border-white/[0.07] bg-[#111115] p-5 hover:border-amber-500/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Objectifs en cours
            </span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
              <Target className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {loading ? '—' : activeGoals.length}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            jalons suivis en temps réel
          </p>
        </Link>

        <Link
          to="/reviews"
          className="group rounded-2xl border border-white/[0.07] bg-[#111115] p-5 hover:border-violet-500/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Bilans hebdo
            </span>
            <div className="rounded-lg bg-violet-500/10 p-2 text-violet-400">
              <CalendarRange className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-semibold text-white">
            {loading ? '—' : reviews.length}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500 truncate">
            {latestReview
              ? `Dernier : ${new Date(latestReview.weekStartDate).toLocaleDateString('fr-FR')}`
              : 'Aucun bilan rédigé'}
          </p>
        </Link>
      </div>

      {/* Grille principale : Tâches + Projets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tâches à traiter (7 colonnes) */}
        <section className="lg:col-span-7 rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
            <h2 className="text-sm font-semibold text-white">
              Focus du moment — Tâches à faire
            </h2>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Gérer tout <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-11 animate-pulse rounded-xl bg-white/[0.03]"
                />
              ))}
            </div>
          ) : openTasks.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-zinc-300 font-medium">
                Toutes tes tâches sont bouclées !
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Ajoute une nouvelle tâche ci-dessus ou avance sur un projet.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {openTasks.slice(0, 6).map((task) => {
                const prio = priorityBadge[task.priority];
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-[#09090b]/60 px-3.5 py-2.5 hover:border-white/15 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleCycleTask(task)}
                        title="Changer le statut"
                        className="shrink-0 text-zinc-400 hover:text-indigo-400 cursor-pointer"
                      >
                        {task.status === 'IN_PROGRESS' ? (
                          <Clock className="h-4 w-4 text-amber-400" />
                        ) : task.status === 'DONE' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Circle className="h-4 w-4" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-zinc-100 truncate">
                          {task.title}
                        </p>
                        {task.project && (
                          <span className="text-[11px] text-indigo-400">
                            {task.project.title}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-medium ${prio.style}`}
                    >
                      {prio.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Projets actifs (5 colonnes) */}
        <section className="lg:col-span-5 rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
            <h2 className="text-sm font-semibold text-white">
              Projets actifs
            </h2>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
            >
              Voir tout <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-white/[0.03]"
                />
              ))}
            </div>
          ) : activeProjects.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Aucun projet actif pour le moment.
            </p>
          ) : (
            <div className="space-y-3">
              {activeProjects.slice(0, 4).map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="block rounded-xl border border-white/[0.05] bg-[#09090b]/60 p-3.5 hover:border-indigo-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {project.title}
                    </span>
                    <span className="text-xs font-medium text-indigo-400">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bas de page : Objectifs & Priorités de la semaine */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
            <h2 className="text-sm font-semibold text-white">
              Progression des objectifs
            </h2>
            <Link
              to="/goals"
              className="text-xs font-medium text-indigo-400 hover:underline"
            >
              Détails
            </Link>
          </div>

          {activeGoals.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">
              Aucun objectif en cours.
            </p>
          ) : (
            <div className="space-y-3.5">
              {activeGoals.slice(0, 3).map((goal) => (
                <div key={goal.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-200 font-medium truncate">
                      {goal.title}
                    </span>
                    <span className="text-zinc-400">{goal.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-emerald-400"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <h2 className="text-sm font-semibold text-white">
                Cap de la semaine (dernier bilan)
              </h2>
            </div>
            <Link
              to="/reviews"
              className="text-xs font-medium text-indigo-400 hover:underline"
            >
              Ouvrir
            </Link>
          </div>

          {latestReview?.nextPriorities ? (
            <p className="text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
              {latestReview.nextPriorities}
            </p>
          ) : (
            <p className="text-xs text-zinc-500 py-4">
              Rédige ton bilan hebdomadaire pour afficher ici tes priorités de la
              semaine.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}