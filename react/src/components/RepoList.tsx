import { useMemo, useState } from 'react'
import { languagesOf, reposLabel, visibleRepos, type Repo, type RepoSort } from '../lib/github'
import { RepoItem } from './RepoItem'
import { StatusMessage } from './StatusMessage'

const selectClass =
  'rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-200'

export function RepoList({ repos }: { repos: Repo[] }) {
  const [sort, setSort] = useState<RepoSort>('stars')
  const [language, setLanguage] = useState('')
  const [openId, setOpenId] = useState<number | null>(null)

  const languages = useMemo(() => languagesOf(repos), [repos])
  const list = useMemo(() => visibleRepos(repos, sort, language), [repos, sort, language])

  if (repos.length === 0) {
    return <StatusMessage icon="📭" title="Esse usuário ainda não tem repositórios públicos." />
  }

  return (
    <section aria-labelledby="titulo-repos" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="titulo-repos" className="text-lg font-bold text-slate-900">
          Repositórios <span className="text-sm font-medium text-slate-500" role="status">({reposLabel(list.length)})</span>
        </h2>
        <div className="flex flex-wrap gap-3">
          <div className="flex flex-col">
            <label htmlFor="ordem" className="mb-1 text-xs font-medium text-slate-600">Ordenar por</label>
            <select id="ordem" className={selectClass} value={sort} onChange={(e) => setSort(e.target.value as RepoSort)}>
              <option value="stars">Mais estrelas</option>
              <option value="updated">Atualizados recentemente</option>
              <option value="name">Nome (A-Z)</option>
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="linguagem" className="mb-1 text-xs font-medium text-slate-600">Linguagem</label>
            <select id="linguagem" className={selectClass} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="">Todas</option>
              {languages.map((lang) => (
                <option key={lang.name} value={lang.name}>{lang.name} ({lang.count})</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {list.map((repo) => (
          <RepoItem key={repo.id} repo={repo} expanded={openId === repo.id} onToggle={() => setOpenId(openId === repo.id ? null : repo.id)} />
        ))}
      </ul>
    </section>
  )
}
