import { formatCount, formatDate, languageColor, type Repo } from '../lib/github'

interface Props {
  repo: Repo
  expanded: boolean
  onToggle: () => void
}

export function RepoItem({ repo, expanded, onToggle }: Props) {
  const detailsId = `repo-detalhes-${repo.id}`
  return (
    <li data-testid="repo" className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex w-full flex-col gap-2 rounded-2xl p-4 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="font-semibold text-indigo-700" data-testid="repo-name">
            {repo.name}
            {repo.isFork && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">fork</span>}
          </span>
          <span className="text-slate-400" aria-hidden="true">{expanded ? '▴' : '▾'}</span>
        </span>
        {repo.description && <span className="text-sm text-slate-600">{repo.description}</span>}
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          {repo.language && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: languageColor(repo.language) }} aria-hidden="true" />
              {repo.language}
            </span>
          )}
          <span aria-label={`${repo.stars} estrelas`}>★ {formatCount(repo.stars)}</span>
          <span>Atualizado em {formatDate(repo.updatedAt)}</span>
        </span>
      </button>

      {expanded && (
        <div id={detailsId} data-testid="repo-details" className="flex flex-col gap-3 border-t border-slate-100 px-4 pb-4 pt-3 text-sm">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Info label="Estrelas" value={formatCount(repo.stars)} />
            <Info label="Forks" value={formatCount(repo.forks)} />
            <Info label="Observadores" value={formatCount(repo.watchers)} />
            <Info label="Issues abertas" value={formatCount(repo.openIssues)} />
          </dl>
          {repo.topics.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tópicos">
              {repo.topics.map((topic) => (
                <li key={topic} className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">{topic}</li>
              ))}
            </ul>
          )}
          <p className="text-slate-600">
            Criado em {formatDate(repo.createdAt)} · {repo.license ? `Licença ${repo.license}` : 'Sem licença'}
          </p>
          <div className="flex flex-wrap gap-2">
            <a href={repo.url} target="_blank" rel="noreferrer" className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300">
              Abrir no GitHub
            </a>
            {repo.homepage && (
              <a href={repo.homepage} target="_blank" rel="noreferrer" className="rounded-lg bg-indigo-100 px-3 py-1.5 font-semibold text-indigo-800 hover:bg-indigo-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300">
                Ver site
              </a>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900">{value}</dd>
    </div>
  )
}
