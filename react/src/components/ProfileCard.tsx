import { formatCount, formatDate, type Profile } from '../lib/github'

export function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <aside aria-labelledby="perfil-nome" className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:sticky lg:top-6">
      <div className="flex items-center gap-4 lg:flex-col lg:items-start">
        <img src={profile.avatarUrl} alt={`Foto de ${profile.name}`} className="h-20 w-20 rounded-full ring-4 ring-indigo-100 lg:h-32 lg:w-32" />
        <div>
          <h2 id="perfil-nome" className="text-2xl font-bold text-slate-900">{profile.name}</h2>
          <a href={profile.url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">@{profile.login}</a>
        </div>
      </div>
      {profile.bio && <p className="text-slate-700">{profile.bio}</p>}
      <dl className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Seguidores" value={formatCount(profile.followers)} />
        <Stat label="Seguindo" value={formatCount(profile.following)} />
        <Stat label="Repositórios" value={formatCount(profile.publicRepos)} />
      </dl>
      <ul className="flex flex-col gap-1.5 text-sm text-slate-600">
        {profile.location && <li><span aria-hidden="true">📍 </span>{profile.location}</li>}
        {profile.company && <li><span aria-hidden="true">🏢 </span>{profile.company}</li>}
        {profile.blog && (
          <li>
            <span aria-hidden="true">🔗 </span>
            <a href={profile.blog} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">{profile.blog.replace(/^https?:\/\//, '')}</a>
          </li>
        )}
        <li><span aria-hidden="true">📅 </span>No GitHub desde {formatDate(profile.createdAt)}</li>
      </ul>
    </aside>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-2">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-lg font-bold text-slate-900">{value}</dd>
    </div>
  )
}
