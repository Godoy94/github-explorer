import { Component, computed, effect, input, signal, untracked } from '@angular/core';
import { Repo, RepoSort, languagesOf, reposLabel, visibleRepos } from '../github/github';
import { RepoItem } from './repo-item';

@Component({
  selector: 'app-repo-list',
  imports: [RepoItem],
  template: `
    @if (repos().length === 0) {
      <div role="status" class="rounded-2xl bg-white p-8 text-center text-slate-700 ring-1 ring-slate-200">
        <p class="text-5xl" aria-hidden="true">📭</p>
        <p class="mt-3 text-lg font-semibold">Esse usuário ainda não tem repositórios públicos.</p>
      </div>
    } @else {
      <section aria-labelledby="titulo-repos" class="flex flex-col gap-4">
        <div class="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="titulo-repos" class="text-lg font-bold text-slate-900">
            Repositórios <span class="text-sm font-medium text-slate-500" role="status">({{ reposLabel(list().length) }})</span>
          </h2>
          <div class="flex flex-wrap gap-3">
            <div class="flex flex-col">
              <label for="ordem" class="mb-1 text-xs font-medium text-slate-600">Ordenar por</label>
              <select id="ordem" class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-200" (change)="setSort($event)">
                <option value="stars" [selected]="sort() === 'stars'">Mais estrelas</option>
                <option value="updated" [selected]="sort() === 'updated'">Atualizados recentemente</option>
                <option value="name" [selected]="sort() === 'name'">Nome (A-Z)</option>
              </select>
            </div>
            <div class="flex flex-col">
              <label for="linguagem" class="mb-1 text-xs font-medium text-slate-600">Linguagem</label>
              <select id="linguagem" class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-200" (change)="setLanguage($event)">
                <option value="" [selected]="language() === ''">Todas</option>
                @for (lang of languages(); track lang.name) {
                  <option [value]="lang.name" [selected]="language() === lang.name">{{ lang.name }} ({{ lang.count }})</option>
                }
              </select>
            </div>
          </div>
        </div>
        <ul class="flex flex-col gap-3">
          @for (repo of list(); track repo.id) {
            <li appRepoItem [repo]="repo" [expanded]="openId() === repo.id" (toggle)="toggle(repo.id)"></li>
          }
        </ul>
      </section>
    }
  `,
})
export class RepoList {
  readonly repos = input.required<Repo[]>();

  protected readonly sort = signal<RepoSort>('stars');
  protected readonly language = signal('');
  protected readonly openId = signal<number | null>(null);

  protected readonly languages = computed(() => languagesOf(this.repos()));
  protected readonly list = computed(() => visibleRepos(this.repos(), this.sort(), this.language()));
  protected readonly reposLabel = reposLabel;

  constructor() {
    // Quando chega outro usuário, volta a ordenação e os filtros para o padrão.
    effect(() => {
      this.repos();
      untracked(() => {
        this.sort.set('stars');
        this.language.set('');
        this.openId.set(null);
      });
    });
  }

  protected setSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as RepoSort);
  }

  protected setLanguage(event: Event): void {
    this.language.set((event.target as HTMLSelectElement).value);
  }

  protected toggle(id: number): void {
    this.openId.update((current) => (current === id ? null : id));
  }
}
