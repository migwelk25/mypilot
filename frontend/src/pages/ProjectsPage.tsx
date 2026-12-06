import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  FolderKanban,
  ArrowUpRight,
  X,
  FileText,
  ListTodo,
  AlertCircle,
} from 'lucide-react';
import { api, DEFAULT_USER_ID } from '../api/client';
import type {
  Priority,
  Project,
  ProjectCategory,
  ProjectStatus,
} from '../types/mypilot';

const statusMeta: Record<ProjectStatus, { label: string; dot: string }> = {
  TO_PLAN: { label: 'À planifier', dot: 'bg-zinc-400' },
  ON_HOLD: { label: 'En attente', dot: 'bg-amber-400' },
  IN_PROGRESS: { label: 'En cours', dot: 'bg-indigo-400' },
  PAUSED: { label: 'En pause', dot: 'bg-orange-400' },
  COMPLETED: { label: 'Terminé', dot: 'bg-emerald-400' },
  ARCHIVED: { label: 'Archivé', dot: 'bg-zinc-600' },
};

const categoryLabels: Record<ProjectCategory, string> = {
  PERSONAL: 'Personnel',
  ACADEMIC: 'Académique',
  PROFESSIONAL: 'Professionnel',
  COLLABORATION: 'Collaboration',
  OTHER: 'Autre',
};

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

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('PERSONAL');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [submitting, setSubmitting] = useState(false);

  async function loadProjects() {
    try {
      setLoading(true);
      const query = DEFAULT_USER_ID ? `?userId=${DEFAULT_USER_ID}` : '';
      const data = await api<Project[]>(`/projects${query}`);
      setProjects(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setSubmitting(true);
      setError(null);
      await api<Project>('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          category,
          priority,
          ...(DEFAULT_USER_ID ? { userId: DEFAULT_USER_ID } : {}),
        }),
      });
      setTitle('');
      setDescription('');
      setCategory('PERSONAL');
      setPriority('MEDIUM');
      setIsModalOpen(false);
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de création');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de suppression');
    }
  }

  const filteredProjects =
    filterCategory === 'ALL'
      ? projects
      : projects.filter((p) => p.category === filterCategory);

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Projets
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Centralise tes idées, fiches techniques et journaux de développement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nouveau projet
        </button>
      </div>

      {/* Filtres par catégorie */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.07] pb-4">
        {[
          { key: 'ALL', label: `Tous (${projects.length})` },
          { key: 'PERSONAL', label: 'Personnel' },
          { key: 'ACADEMIC', label: 'Académique' },
          { key: 'PROFESSIONAL', label: 'Professionnel' },
          { key: 'COLLABORATION', label: 'Collaboration' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterCategory(tab.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filterCategory === tab.key
                ? 'bg-white/10 text-white'
                : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alerte erreur */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Liste des projets */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.02]"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.01] p-14 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-zinc-400">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-medium text-zinc-200">
            Aucun projet dans cette vue
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Clique sur « Nouveau projet » pour lancer ton prochain chantier.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project) => {
            const status = statusMeta[project.status];
            const prio = priorityMeta[project.priority];
            return (
              <div
                key={project.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#111115] p-6 transition-all hover:border-indigo-500/40 hover:bg-[#141419]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                      <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                      <span className="text-zinc-600">•</span>
                      <span>{categoryLabels[project.category]}</span>
                    </span>

                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 inset-ring ${prio.badge}`}
                    >
                      {prio.label}
                    </span>
                  </div>

                  <div>
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors"
                    >
                      {project.title}
                    </Link>
                    {project.description && (
                      <p className="mt-1.5 text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500">Avancement</span>
                      <span className="font-medium text-zinc-300">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-3.5">
                    <div className="flex items-center gap-4 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <ListTodo className="h-3.5 w-3.5" />
                        {project._count?.tasks ?? 0} tâches
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        {project._count?.devLogs ?? 0} logs
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(project.id)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <Link
                        to={`/projects/${project.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        Ouvrir <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de création */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121216] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <h2 className="text-base font-semibold text-white">
                Créer un nouveau projet
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Nom du projet *
                </label>
                <input
                  type="text"
                  placeholder="Ex: Budgeter"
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
                  rows={3}
                  placeholder="Objectif principal, stack technique, contexte..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Catégorie
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ProjectCategory)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="PERSONAL">Personnel</option>
                    <option value="ACADEMIC">Académique</option>
                    <option value="PROFESSIONAL">Professionnel</option>
                    <option value="COLLABORATION">Collaboration</option>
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
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="LOW">Basse</option>
                    <option value="MEDIUM">Moyenne</option>
                    <option value="HIGH">Haute</option>
                    <option value="URGENT">Urgente</option>
                  </select>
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
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Création...' : 'Créer le projet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}