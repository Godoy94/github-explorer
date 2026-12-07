import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { rawRepo, rawUser } from './fixtures';
import { GithubError } from './github';
import { GithubService } from './github.service';

const USER_URL = 'https://api.github.com/users/Godoy94';
const REPOS_URL = 'https://api.github.com/users/Godoy94/repos?per_page=100&sort=updated';

describe('GithubService', () => {
  let service: GithubService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(GithubService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('busca perfil e repositórios em paralelo e converte os dados', async () => {
    const result = firstValueFrom(service.fetchUser(' Godoy94 '));
    const userReq = http.expectOne(USER_URL);
    expect(userReq.request.headers.get('Accept')).toBe('application/vnd.github+json');
    userReq.flush(rawUser);
    http.expectOne(REPOS_URL).flush([rawRepo(), rawRepo({ id: 2, name: 'pokedex' })]);

    const data = await result;
    expect(data.profile.name).toBe('Gustavo Godoy');
    expect(data.repos.map((r) => r.name)).toEqual(['clima-app', 'pokedex']);
  });

  it('transforma 404 em erro de usuário não encontrado', async () => {
    const result = firstValueFrom(service.fetchUser('Godoy94'));
    const reposReq = http.expectOne(REPOS_URL);
    http.expectOne(USER_URL).flush({ message: 'Not Found' }, { status: 404, statusText: 'Not Found' });
    const error = await result.catch((e: unknown) => e);
    expect(reposReq.cancelled).toBe(true);
    expect(error).toBeInstanceOf(GithubError);
    expect((error as GithubError).kind).toBe('not-found');
  });

  it('lê os cabeçalhos de limite de requisições', async () => {
    const result = firstValueFrom(service.fetchUser('Godoy94'));
    http.expectOne(REPOS_URL);
    http.expectOne(USER_URL).flush(
      { message: 'API rate limit exceeded' },
      { status: 403, statusText: 'Forbidden', headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1796659200' } },
    );
    const error = (await result.catch((e: unknown) => e)) as GithubError;
    expect(error.kind).toBe('rate-limit');
    expect(error.resetAt?.getTime()).toBe(1796659200 * 1000);
  });

  it('deixa passar a falha de rede sem classificar', async () => {
    const result = firstValueFrom(service.fetchUser('Godoy94'));
    http.expectOne(REPOS_URL);
    http.expectOne(USER_URL).error(new ProgressEvent('error'));
    const error = await result.catch((e: unknown) => e);
    expect(error).not.toBeInstanceOf(GithubError);
  });
});
