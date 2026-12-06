import { useEffect, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Trash2,
  FolderKanban,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { api, DEFAULT_USER_ID } from '../api/client';
import type { Priority, Project, Task, TaskStatus } from '../types/mypilot';

const priorityMeta: Record<Priority, { label: string; badge: string }> = {
  LOW: {
    label: 'Basse',
    badge: 'bg-zinc-800/80 text-zinc-300 ring-zinc-700/60',
  },
  MEDIUM: {
    label: 'Moyenne',
    badge: 'bg-sky-500/10 text-sky-300 ring-sky-500/20',
  },
  HIGH: {
    label: 'Haute',
    badge: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  },
  URGENT: {
    label: 'Urgente',
    badge: 'bg-rose-500/10 text-rose-300 ring-rose-500/20',
  },
};

const statusOrder: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtres
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [projectFilter, setProjectFilter] = useState<string>('ALL');

  // Formulaire ajout rapide
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [projectId, setProjectId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const query = DEFAULT_USER_ID ? `?userId=${DEFAULT_USER_ID}` : '';
      const [tasksData, projectsData] = await Promise.all([
        api<Task[]>(`/tasks${query}`),
        api<Project[]>(`/projects${query}`),
      ]);
      setTasks(tasksData);
      setProjects(projectsData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      const created = await api<Task>('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          priority,
          projectId: projectId || undefined,
          dueDate: dueDate || undefined,
          ...(DEFAULT_USER_ID ? { userId: DEFAULT_USER_ID } : {}),
        }),
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setDueDate('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de création');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCycleStatus(task: Task) {
    const nextIndex = (statusOrder.indexOf(task.status) + 1) % statusOrder.length;
    const nextStatus = statusOrder[nextIndex];

    try {
      const updated = await api<Task>(`/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur mise à jour statut');
    }
  }

  async function handleDelete(id: string) {
    try {
      await api(`/tasks/${id}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de suppression');
    }
  }

  const filteredTasks = tasks.filter((t) => {
    const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchProject =
      projectFilter === 'ALL' ||
      (projectFilter === 'NONE' ? !t.projectId : t.projectId === projectFilter);
    return matchStatus && matchProject;
  });

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Tâches
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Gère tes actions du jour, liées à tes projets ou en solo.
        </p>
      </div>

      {/* Barre d'ajout rapide */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-white/[0.07] bg-[#111115] p-4 flex flex-col lg:flex-row gap-3"
      >
        <input
          type="text"
          placeholder="Ajouter une tâche (ex: Concevoir le schéma DB de Budgeter)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="flex-1 rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Sans projet</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="LOW">Basse</option>
            <option value="MEDIUM">Moyenne</option>
            <option value="HIGH">Haute</option>
            <option value="URGENT">Urgente</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-zinc-300 focus:border-indigo-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </div>
      </form>

      {/* Barre de filtres */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'ALL', label: `Toutes (${tasks.length})` },
            {
              key: 'TODO',
              label: `À faire (${tasks.filter((t) => t.status === 'TODO').length})`,
            },
            {
              key: 'IN_PROGRESS',
              label: `En cours (${tasks.filter((t) => t.status === 'IN_PROGRESS').length})`,
            },
            {
              key: 'DONE',
              label: `Terminées (${tasks.filter((t) => t.status === 'DONE').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as 'ALL' | TaskStatus)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-white/10 text-white'
                  : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#111115] px-3 py-1.5 text-xs text-zinc-300 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">Tous les projets</option>
          <option value="NONE">Tâches indépendantes</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              Projet : {p.title}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Liste des tâches */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl bg-white/[0.03]"
            />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center text-zinc-500 text-sm">
          Aucune tâche correspondant à ces filtres.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => {
            const prio = priorityMeta[task.priority];
            const isDone = task.status === 'DONE';

            return (
              <div
                key={task.id}
                className="group flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#111115] px-4 py-3.5 hover:border-white/15 transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleCycleStatus(task)}
                    title="Cliquer pour changer le statut"
                    className="shrink-0 text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {task.status === 'DONE' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : task.status === 'IN_PROGRESS' ? (
                      <Clock className="h-5 w-5 text-amber-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isDone ? 'line-through text-zinc-500' : 'text-zinc-100'
                      }`}
                    >
                      {task.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-zinc-500">
                      {task.project && (
                        <span className="inline-flex items-center gap-1 text-indigo-400">
                          <FolderKanban className="h-3 w-3" />
                          {task.project.title}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 inset-ring ${prio.badge}`}
                  >
                    {prio.label}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    className="rounded-lg p-1.5 text-zinc-600 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}