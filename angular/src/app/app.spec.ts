import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { App } from './app';
import { rawRepo, rawUser } from './github/fixtures';
import { GithubError, toProfile, toRepo } from './github/github';
import { GithubService, UserData } from './github/github.service';

const data: UserData = {
  profile: toProfile(rawUser),
  repos: [
    toRepo(rawRepo({ id: 1, name: 'clima-app', stargazers_count: 5, language: 'TypeScript', pushed_at: '2026-12-04T00:00:00Z' })),
    toRepo(rawRepo({ id: 2, name: 'pokedex', stargazers_count: 12, language: 'TypeScript', pushed_at: '2026-11-01T00:00:00Z' })),
    toRepo(rawRepo({ id: 3, name: 'scripts', stargazers_count: 1, language: 'Python', pushed_at: '2026-12-06T00:00:00Z', topics: [], license: null, homepage: 'https://scripts.dev' })),
  ],
};

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  const github = { fetchUser: vi.fn() };

  const text = () => element.textContent ?? '';
  const repoNames = () => Array.from(element.querySelectorAll('[data-testid=repo-name]')).map((e) => e.textContent?.trim());
  const button = (label: string) =>
    Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent?.trim() === label)!;

  async function searchFor(login: string) {
    const input = element.querySelector<HTMLInputElement>('#usuario')!;
    input.value = login;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    button('Buscar').click();
    await fixture.whenStable();
  }

  async function choose(selectId: string, value: string) {
    const select = element.querySelector<HTMLSelectElement>(selectId)!;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    github.fetchUser.mockReset();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: GithubService, useValue: github }],
    }).compileComponents();
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('começa com sugestões e o botão desabilitado', () => {
    expect(element.querySelector('[data-testid=empty-state]')?.textContent).toContain('Quem você quer conhecer?');
    expect(button('Buscar').disabled).toBe(true);
  });

  it('não chama a API com um nome inválido', async () => {
    await searchFor('nome inválido');
    expect(element.querySelector('#usuario')?.getAttribute('aria-invalid')).toBe('true');
    expect(text()).toContain('Use só letras, números e hífens');
    expect(github.fetchUser).not.toHaveBeenCalled();
  });

  it('mostra o perfil e os repositórios ordenados por estrelas', async () => {
    github.fetchUser.mockReturnValue(of(data));
    await searchFor('Godoy94');

    expect(element.querySelector('h2')?.textContent).toContain('Gustavo Godoy');
    expect(text()).toMatch(/1,3\smil/);
    expect(text()).toContain('Cotia, SP');
    expect(repoNames()).toEqual(['pokedex', 'clima-app', 'scripts']);
    expect(text()).toContain('(3 repositórios)');
  });

  it('reordena pela atualização e filtra pela linguagem', async () => {
    github.fetchUser.mockReturnValue(of(data));
    await searchFor('Godoy94');

    await choose('#ordem', 'updated');
    expect(repoNames()).toEqual(['scripts', 'clima-app', 'pokedex']);

    const options = Array.from(element.querySelectorAll('#linguagem option')).map((o) => o.textContent?.trim());
    expect(options).toEqual(['Todas', 'TypeScript (2)', 'Python (1)']);
    await choose('#linguagem', 'Python');
    expect(repoNames()).toEqual(['scripts']);
    expect(text()).toContain('(1 repositório)');
  });

  it('abre e fecha os detalhes de um repositório', async () => {
    github.fetchUser.mockReturnValue(of(data));
    await searchFor('Godoy94');
    const toggle = element.querySelectorAll<HTMLButtonElement>('[data-testid=repo] > button')[2];

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const details = element.querySelector('[data-testid=repo-details]')!;
    expect(details.textContent).toContain('Sem licença');
    expect(details.querySelector('a[href="https://scripts.dev"]')?.textContent).toContain('Ver site');

    toggle.click();
    await fixture.whenStable();
    expect(element.querySelector('[data-testid=repo-details]')).toBeNull();
  });

  it('avisa quando o usuário não existe', async () => {
    github.fetchUser.mockReturnValue(throwError(() => new GithubError('not-found')));
    await searchFor('ninguem-aqui-123');
    expect(element.querySelector('[role=alert]')?.textContent).toContain('Não encontramos nenhum usuário com esse nome.');
  });

  it('explica o limite de requisições e deixa tentar de novo', async () => {
    github.fetchUser
      .mockReturnValueOnce(throwError(() => new GithubError('rate-limit', new Date(2026, 11, 7, 15, 30))))
      .mockReturnValueOnce(of(data));
    await searchFor('Godoy94');

    expect(element.querySelector('[role=alert]')?.textContent).toContain('depois das 15:30');
    button('Tentar novamente').click();
    await fixture.whenStable();
    expect(text()).toContain('Gustavo Godoy');
    expect(github.fetchUser).toHaveBeenLastCalledWith('Godoy94');
  });

  it('mostra aviso quando o usuário não tem repositórios', async () => {
    github.fetchUser.mockReturnValue(of({ ...data, repos: [] }));
    await searchFor('Godoy94');
    expect(text()).toContain('Esse usuário ainda não tem repositórios públicos.');
  });

  it('busca direto pela sugestão', async () => {
    github.fetchUser.mockReturnValue(of(data));
    button('torvalds').click();
    await fixture.whenStable();
    expect(github.fetchUser).toHaveBeenCalledWith('torvalds');
    expect(element.querySelector<HTMLInputElement>('#usuario')?.value).toBe('torvalds');
  });

  it('cancela a busca anterior quando outra começa', async () => {
    const first = new Subject<UserData>();
    github.fetchUser.mockReturnValueOnce(first).mockReturnValueOnce(of({ ...data, profile: { ...data.profile, name: 'Segunda Pessoa' } }));

    button('torvalds').click();
    await fixture.whenStable();
    button('Buscar').click();
    await fixture.whenStable();
    expect(text()).toContain('Segunda Pessoa');

    expect(first.observed).toBe(false);
    first.next(data);
    await fixture.whenStable();
    expect(text()).not.toContain('Gustavo Godoy');
  });
});
