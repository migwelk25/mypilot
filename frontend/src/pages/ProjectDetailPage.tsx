import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Plus,
  ExternalLink,
  BookOpen,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api/client';
import type {
  DevLogEntry,
  Project,
  ProjectDoc,
  ProjectStatus,
} from '../types/mypilot';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // État statut & avancement
  const [status, setStatus] = useState<ProjectStatus>('TO_PLAN');
  const [progress, setProgress] = useState<number>(0);

  // État fiche technique (ProjectDoc)
  const [overview, setOverview] = useState('');
  const [architecture, setArchitecture] = useState('');
  const [readme, setReadme] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [figmaUrl, setFigmaUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [savingDoc, setSavingDoc] = useState(false);

  // État nouveau DevLog
  const [logTitle, setLogTitle] = useState('');
  const [logType, setLogType] = useState('NOTE');
  const [logContent, setLogContent] = useState('');
  const [addingLog, setAddingLog] = useState(false);

  function notify(msg: string) {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2500);
  }

  async function loadProject() {
    if (!id) return;
    try {
      setLoading(true);
      const data = await api<Project>(`/projects/${id}`);
      setProject(data);
      setStatus(data.status);
      setProgress(data.progress ?? 0);

      setOverview(data.doc?.overview ?? '');
      setArchitecture(data.doc?.architecture ?? '');
      setReadme(data.doc?.readme ?? '');
      setGithubUrl(data.doc?.githubUrl ?? '');
      setFigmaUrl(data.doc?.figmaUrl ?? '');
      setLiveDemoUrl(data.doc?.liveDemoUrl ?? '');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProject();
  }, [id]);

  async function handleSaveProjectMeta() {
    if (!id) return;
    try {
      const updated = await api<Project>(`/projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, progress: Number(progress) }),
      });
      setProject((prev) => (prev ? { ...prev, ...updated } : updated));
      notify('Statut et avancement mis à jour');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de mise à jour');
    }
  }

  async function handleSaveDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    try {
      setSavingDoc(true);
      const doc = await api<ProjectDoc>(`/projects/${id}/doc`, {
        method: 'PATCH',
        body: JSON.stringify({
          overview: overview.trim() || undefined,
          architecture: architecture.trim() || undefined,
          readme: readme.trim() || undefined,
          githubUrl: githubUrl.trim() || undefined,
          figmaUrl: figmaUrl.trim() || undefined,
          liveDemoUrl: liveDemoUrl.trim() || undefined,
        }),
      });
      setProject((prev) => (prev ? { ...prev, doc } : prev));
      notify('Fiche technique enregistrée');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur sauvegarde documentation',
      );
    } finally {
      setSavingDoc(false);
    }
  }

  async function handleAddLog(e: React.FormEvent) {
    e.preventDefault();
    if (!id || !logTitle.trim() || !logContent.trim()) return;
    try {
      setAddingLog(true);
      const created = await api<DevLogEntry>(`/projects/${id}/logs`, {
        method: 'POST',
        body: JSON.stringify({
          title: logTitle.trim(),
          entryType: logType,
          content: logContent.trim(),
        }),
      });
      setProject((prev) =>
        prev
          ? { ...prev, devLogs: [created, ...(prev.devLogs ?? [])] }
          : prev,
      );
      setLogTitle('');
      setLogContent('');
      notify('Entrée ajoutée au journal');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur ajout journal');
    } finally {
      setAddingLog(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-white/[0.04]" />
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.03]" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#111115] p-8 text-center">
        <p className="text-sm text-zinc-400">Projet introuvable.</p>
        <Link
          to="/projects"
          className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-400 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Retour aux projets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Barre supérieure */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Tous les projets
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {project.title}
          </h1>
          {project.description && (
            <p className="text-sm text-zinc-400">{project.description}</p>
          )}
        </div>

        {savedNotice && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {savedNotice}
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Pilotage rapide : statut & avancement */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111115] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1">
              Statut
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="TO_PLAN">À planifier</option>
              <option value="ON_HOLD">En attente</option>
              <option value="IN_PROGRESS">En cours</option>
              <option value="PAUSED">En pause</option>
              <option value="COMPLETED">Terminé</option>
              <option value="ARCHIVED">Archivé</option>
            </select>
          </div>

          <div className="w-48">
            <div className="flex justify-between text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1">
              <span>Avancement</span>
              <span className="text-zinc-200">{progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveProjectMeta}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-600 transition-colors cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" /> Mettre à jour
        </button>
      </div>

      {/* Grille 2 colonnes : Fiche technique + Journal de dev */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fiche technique (7 colonnes) */}
        <form
          onSubmit={handleSaveDoc}
          className="lg:col-span-7 rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-indigo-400" />
              <h2 className="text-base font-semibold text-white">
                Fiche technique & Liens
              </h2>
            </div>

            <button
              type="submit"
              disabled={savingDoc}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {savingDoc ? 'Enregistrement...' : 'Sauvegarder'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Vue d&apos;ensemble & fonctionnalités clés
            </label>
            <textarea
              rows={3}
              placeholder="À quoi sert l'app, écrans principaux, règles métier..."
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Architecture & Stack technique
            </label>
            <textarea
              rows={3}
              placeholder="Ex: Flutter / Dart, backend NestJS ou local storage, modèle des dépenses..."
              value={architecture}
              onChange={(e) => setArchitecture(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Notes / Setup / Commandes utiles
            </label>
            <textarea
              rows={3}
              placeholder="Commandes de lancement, variables d'env, points d'attention..."
              value={readme}
              onChange={(e) => setReadme(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                GitHub URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/..."
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Figma / Maquette
              </label>
              <input
                type="url"
                placeholder="https://figma.com/..."
                value={figmaUrl}
                onChange={(e) => setFigmaUrl(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">
                Lien démo / store
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={liveDemoUrl}
                onChange={(e) => setLiveDemoUrl(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {(githubUrl || figmaUrl || liveDemoUrl) && (
            <div className="flex flex-wrap gap-2 pt-2">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {figmaUrl && (
                <a
                  href={figmaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
                >
                  Figma <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {liveDemoUrl && (
                <a
                  href={liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
                >
                  Démo <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </form>

        {/* Journal de dev (5 colonnes) */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.07] bg-[#111115] p-6 space-y-5 flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-4">
            <Terminal className="h-4 w-4 text-violet-400" />
            <h2 className="text-base font-semibold text-white">
              Journal de dev
            </h2>
          </div>

          <form onSubmit={handleAddLog} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Titre de la note / avancée..."
                value={logTitle}
                onChange={(e) => setLogTitle(e.target.value)}
                required
                className="flex-1 rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
              <select
                value={logType}
                onChange={(e) => setLogType(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#09090b] px-2.5 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="NOTE">Note</option>
                <option value="FEATURE">Feature</option>
                <option value="FIX">Fix</option>
                <option value="DECISION">Décision</option>
              </select>
            </div>

            <textarea
              rows={2}
              placeholder="Ce que tu as fait ou décidé aujourd'hui..."
              value={logContent}
              onChange={(e) => setLogContent(e.target.value)}
              required
              className="w-full rounded-xl border border-white/10 bg-[#09090b] px-3 py-2 text-xs text-white placeholder-zinc-600 focus:border-indigo-500 focus:outline-none resize-none"
            />

            <button
              type="submit"
              disabled={addingLog}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.07] py-2 text-xs font-medium text-white hover:bg-indigo-600 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {addingLog ? 'Ajout...' : 'Ajouter au journal'}
            </button>
          </form>

          <div className="space-y-3 pt-2 overflow-y-auto max-h-96 pr-1">
            {(project.devLogs ?? []).length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">
                Aucune entrée dans le journal pour l&apos;instant.
              </p>
            ) : (
              (project.devLogs ?? []).map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-white/[0.05] bg-[#09090b]/70 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      {entry.title}
                    </span>
                    <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                      {entry.entryType}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 whitespace-pre-line leading-relaxed">
                    {entry.content}
                  </p>
                  <span className="block text-[10px] text-zinc-600">
                    {new Date(entry.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}