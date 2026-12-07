export const API_BASE = 'https://api.github.com/';

export interface RawUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface RawRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  topics?: string[];
  license: { name: string } | null;
  homepage: string | null;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
}

export interface Profile {
  login: string;
  name: string;
  avatarUrl: string;
  url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: string;
}

export interface Repo {
  id: number;
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  topics: string[];
  license: string | null;
  homepage: string | null;
  isFork: boolean;
  createdAt: string;
  updatedAt: string;
}

export type RepoSort = 'stars' | 'updated' | 'name';

export interface LanguageCount {
  name: string;
  count: number;
}

export type GithubErrorKind = 'not-found' | 'rate-limit' | 'unknown';

export class GithubError extends Error {
  readonly kind: GithubErrorKind;
  readonly resetAt: Date | null;

  constructor(kind: GithubErrorKind, resetAt: Date | null = null) {
    super(`GitHub: ${kind}`);
    this.name = 'GithubError';
    this.kind = kind;
    this.resetAt = resetAt;
  }
}

/** Regras do GitHub: letras, números e hífens, sem hífen no começo/fim nem duplo, até 39 caracteres. */
export function isValidLogin(login: string): boolean {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(login.trim());
}

function normalizeBlog(blog: string | null): string | null {
  const value = (blog ?? '').trim();
  if (!value) return null;
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function toProfile(raw: RawUser): Profile {
  return {
    login: raw.login,
    name: raw.name?.trim() || raw.login,
    avatarUrl: raw.avatar_url,
    url: raw.html_url,
    bio: raw.bio?.trim() || null,
    company: raw.company?.trim() || null,
    location: raw.location?.trim() || null,
    blog: normalizeBlog(raw.blog),
    publicRepos: raw.public_repos,
    followers: raw.followers,
    following: raw.following,
    createdAt: raw.created_at,
  };
}

export function toRepo(raw: RawRepo): Repo {
  return {
    id: raw.id,
    name: raw.name,
    url: raw.html_url,
    description: raw.description?.trim() || null,
    language: raw.language,
    stars: raw.stargazers_count,
    forks: raw.forks_count,
    watchers: raw.watchers_count,
    openIssues: raw.open_issues_count,
    topics: raw.topics ?? [],
    license: raw.license?.name ?? null,
    homepage: raw.homepage?.trim() || null,
    isFork: raw.fork,
    createdAt: raw.created_at,
    updatedAt: raw.pushed_at ?? raw.updated_at,
  };
}

/** Classifica a resposta de erro da API. O limite sem token é 60 requisições por hora. */
export function classifyError(status: number, remaining: string | null, reset: string | null): GithubError {
  if (status === 404) return new GithubError('not-found');
  if (status === 429 || (status === 403 && remaining === '0')) {
    const seconds = Number(reset);
    return new GithubError('rate-limit', reset && Number.isFinite(seconds) ? new Date(seconds * 1000) : null);
  }
  return new GithubError('unknown');
}

export function sortRepos(repos: Repo[], sort: RepoSort): Repo[] {
  const byUpdated = (a: Repo, b: Repo) => b.updatedAt.localeCompare(a.updatedAt);
  const copy = [...repos];
  switch (sort) {
    case 'stars':
      return copy.sort((a, b) => b.stars - a.stars || byUpdated(a, b));
    case 'updated':
      return copy.sort(byUpdated);
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
  }
}

export function languagesOf(repos: Repo[]): LanguageCount[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function filterByLanguage(repos: Repo[], language: string): Repo[] {
  return language ? repos.filter((repo) => repo.language === language) : repos;
}

export function visibleRepos(repos: Repo[], sort: RepoSort, language: string): Repo[] {
  return sortRepos(filterByLanguage(repos, language), sort);
}

const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

export function formatCount(value: number): string {
  return compact.format(value);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function reposLabel(count: number): string {
  return count === 1 ? '1 repositório' : `${count} repositórios`;
}

export function errorMessage(error: unknown): string {
  if (error instanceof GithubError) {
    if (error.kind === 'not-found') return 'Não encontramos nenhum usuário com esse nome.';
    if (error.kind === 'rate-limit') {
      const when = error.resetAt
        ? ` Tente de novo depois das ${error.resetAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
        : ' Tente de novo daqui a pouco.';
      return `O limite de buscas da API do GitHub foi atingido (60 por hora sem login).${when}`;
    }
  }
  return 'Não foi possível falar com o GitHub agora. Verifique sua conexão e tente de novo.';
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Java: '#b07219',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Go: '#00ADD8',
  Rust: '#dea584',
  'C#': '#178600',
  'C++': '#f34b7d',
  C: '#555555',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Shell: '#89e051',
  Vue: '#41b883',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  Swift: '#F05138',
};

export function languageColor(language: string | null): string {
  return (language && LANGUAGE_COLORS[language]) || '#94a3b8';
}
