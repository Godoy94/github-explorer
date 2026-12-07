import type { RawRepo, RawUser } from './github';

export const rawUser: RawUser = {
  login: 'Godoy94',
  name: 'Gustavo Godoy',
  avatar_url: 'https://avatars.githubusercontent.com/u/44675847',
  html_url: 'https://github.com/Godoy94',
  bio: 'Dev front-end ',
  company: null,
  location: 'Cotia, SP',
  blog: 'gustavo.dev',
  public_repos: 3,
  followers: 1250,
  following: 10,
  created_at: '2018-10-31T12:00:00Z',
};

export function rawRepo(overrides: Partial<RawRepo> = {}): RawRepo {
  return {
    id: 1,
    name: 'clima-app',
    full_name: 'Godoy94/clima-app',
    html_url: 'https://github.com/Godoy94/clima-app',
    description: 'Previsão do tempo em Angular e React',
    language: 'TypeScript',
    stargazers_count: 5,
    forks_count: 1,
    watchers_count: 5,
    open_issues_count: 0,
    topics: ['angular', 'react'],
    license: { name: 'MIT License' },
    homepage: '',
    fork: false,
    created_at: '2026-12-01T10:00:00Z',
    updated_at: '2026-12-04T10:00:00Z',
    pushed_at: '2026-12-04T09:00:00Z',
    ...overrides,
  };
}
