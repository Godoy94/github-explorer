import { API_BASE, classifyError, toProfile, toRepo, type Profile, type RawRepo, type RawUser, type Repo } from '../lib/github'

async function get<T>(path: string): Promise<T> {
  const response = await fetch(API_BASE + path, { headers: { Accept: 'application/vnd.github+json' } })
  if (!response.ok) {
    throw classifyError(
      response.status,
      response.headers.get('x-ratelimit-remaining'),
      response.headers.get('x-ratelimit-reset'),
    )
  }
  return (await response.json()) as T
}

export interface UserData {
  profile: Profile
  repos: Repo[]
}

/** Busca o perfil e os repositórios em paralelo (até 100 repositórios, o máximo de uma página). */
export async function fetchUser(login: string): Promise<UserData> {
  const name = encodeURIComponent(login.trim())
  const [user, repos] = await Promise.all([
    get<RawUser>(`users/${name}`),
    get<RawRepo[]>(`users/${name}/repos?per_page=100&sort=updated`),
  ])
  return { profile: toProfile(user), repos: repos.map(toRepo) }
}
