import {
  GithubError,
  classifyError,
  errorMessage,
  filterByLanguage,
  formatCount,
  isValidLogin,
  languageColor,
  languagesOf,
  reposLabel,
  sortRepos,
  toProfile,
  toRepo,
  visibleRepos,
  type Repo,
} from './github';
import { rawRepo, rawUser } from './fixtures';

function repo(id: number, name: string, stars: number, updatedAt: string, language: string | null): Repo {
  return toRepo(rawRepo({ id, name, stargazers_count: stars, pushed_at: updatedAt, language }));
}

const repos = [
  repo(1, 'alpha', 2, '2026-01-10T00:00:00Z', 'TypeScript'),
  repo(2, 'Beta', 10, '2025-06-01T00:00:00Z', 'Python'),
  repo(3, 'gamma', 2, '2026-03-01T00:00:00Z', 'TypeScript'),
  repo(4, 'delta', 0, '2026-12-01T00:00:00Z', null),
];

describe('validação do usuário', () => {
  it('aceita nomes válidos do GitHub', () => {
    expect(isValidLogin('Godoy94')).toBe(true);
    expect(isValidLogin('a')).toBe(true);
    expect(isValidLogin('meu-nome')).toBe(true);
    expect(isValidLogin('  torvalds ')).toBe(true);
  });

  it('recusa nomes que o GitHub não permite', () => {
    expect(isValidLogin('')).toBe(false);
    expect(isValidLogin('-comeca-com-hifen')).toBe(false);
    expect(isValidLogin('termina-')).toBe(false);
    expect(isValidLogin('hifen--duplo')).toBe(false);
    expect(isValidLogin('com espaço')).toBe(false);
    expect(isValidLogin('a'.repeat(40))).toBe(false);
  });
});

describe('conversão da resposta', () => {
  it('monta o perfil, usando o login quando não há nome e corrigindo o link do blog', () => {
    const profile = toProfile(rawUser);
    expect(profile.name).toBe('Gustavo Godoy');
    expect(profile.bio).toBe('Dev front-end');
    expect(profile.blog).toBe('https://gustavo.dev');
    expect(toProfile({ ...rawUser, name: null, blog: '' })).toMatchObject({ name: 'Godoy94', blog: null });
  });

  it('monta o repositório com licença, tópicos e data do último push', () => {
    const converted = toRepo(rawRepo());
    expect(converted).toMatchObject({ stars: 5, license: 'MIT License', topics: ['angular', 'react'], homepage: null });
    expect(converted.updatedAt).toBe('2026-12-04T09:00:00Z');
    expect(toRepo(rawRepo({ topics: undefined, license: null, pushed_at: null })).updatedAt).toBe('2026-12-04T10:00:00Z');
  });
});

describe('ordenação e filtro', () => {
  it('ordena por estrelas e desempata pelo mais recente', () => {
    expect(sortRepos(repos, 'stars').map((r) => r.id)).toEqual([2, 3, 1, 4]);
  });

  it('ordena pela atualização mais recente', () => {
    expect(sortRepos(repos, 'updated').map((r) => r.id)).toEqual([4, 3, 1, 2]);
  });

  it('ordena por nome sem diferenciar maiúsculas', () => {
    expect(sortRepos(repos, 'name').map((r) => r.name)).toEqual(['alpha', 'Beta', 'delta', 'gamma']);
  });

  it('não altera a lista original', () => {
    const before = repos.map((r) => r.id);
    sortRepos(repos, 'name');
    expect(repos.map((r) => r.id)).toEqual(before);
  });

  it('conta as linguagens, da mais usada para a menos usada', () => {
    expect(languagesOf(repos)).toEqual([
      { name: 'TypeScript', count: 2 },
      { name: 'Python', count: 1 },
    ]);
    expect(languagesOf([])).toEqual([]);
  });

  it('filtra pela linguagem e junta com a ordenação', () => {
    expect(filterByLanguage(repos, '')).toHaveLength(4);
    expect(visibleRepos(repos, 'updated', 'TypeScript').map((r) => r.id)).toEqual([3, 1]);
  });
});

describe('erros da API', () => {
  it('identifica usuário inexistente', () => {
    expect(classifyError(404, null, null).kind).toBe('not-found');
  });

  it('identifica limite de requisições pelo 403 com remaining 0 ou pelo 429', () => {
    const reset = Math.floor(new Date(2026, 11, 7, 14, 5).getTime() / 1000);
    const error = classifyError(403, '0', String(reset));
    expect(error.kind).toBe('rate-limit');
    expect(error.resetAt?.getHours()).toBe(14);
    expect(errorMessage(error)).toContain('depois das 14:05');
    expect(classifyError(429, null, null).resetAt).toBeNull();
  });

  it('trata 403 sem limite estourado e 500 como erro genérico', () => {
    expect(classifyError(403, '12', null).kind).toBe('unknown');
    expect(classifyError(500, null, null).kind).toBe('unknown');
  });

  it('gera mensagens em português para cada caso', () => {
    expect(errorMessage(new GithubError('not-found'))).toContain('Não encontramos');
    expect(errorMessage(new GithubError('rate-limit'))).toContain('daqui a pouco');
    expect(errorMessage(new TypeError('Failed to fetch'))).toContain('Verifique sua conexão');
  });
});

describe('formatação', () => {
  it('abrevia números grandes no padrão brasileiro', () => {
    expect(formatCount(950)).toBe('950');
    expect(formatCount(1250)).toMatch(/^1,3\smil$/);
  });

  it('usa singular e plural', () => {
    expect(reposLabel(1)).toBe('1 repositório');
    expect(reposLabel(7)).toBe('7 repositórios');
  });

  it('tem cor padrão para linguagem desconhecida', () => {
    expect(languageColor('TypeScript')).toBe('#3178c6');
    expect(languageColor(null)).toBe('#94a3b8');
    expect(languageColor('Elm')).toBe('#94a3b8');
  });
});
