import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, throwError } from 'rxjs';
import { API_BASE, Profile, RawRepo, RawUser, Repo, classifyError, toProfile, toRepo } from './github';

export interface UserData {
  profile: Profile;
  repos: Repo[];
}

@Injectable({ providedIn: 'root' })
export class GithubService {
  private readonly http = inject(HttpClient);

  private get<T>(path: string): Observable<T> {
    return this.http.get<T>(API_BASE + path, { headers: { Accept: 'application/vnd.github+json' } }).pipe(
      catchError((error: HttpErrorResponse) =>
        throwError(() =>
          // status 0 é falha de rede: deixa passar como está
          error.status
            ? classifyError(error.status, error.headers.get('x-ratelimit-remaining'), error.headers.get('x-ratelimit-reset'))
            : error,
        ),
      ),
    );
  }

  /** Busca o perfil e os repositórios em paralelo (até 100 repositórios, o máximo de uma página). */
  fetchUser(login: string): Observable<UserData> {
    const name = encodeURIComponent(login.trim());
    return forkJoin([
      this.get<RawUser>(`users/${name}`),
      this.get<RawRepo[]>(`users/${name}/repos?per_page=100&sort=updated`),
    ]).pipe(map(([user, repos]) => ({ profile: toProfile(user), repos: repos.map(toRepo) })));
  }
}
