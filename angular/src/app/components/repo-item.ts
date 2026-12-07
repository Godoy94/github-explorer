import { Component, input, output } from '@angular/core';
import { Repo, formatCount, formatDate, languageColor } from '../github/github';

@Component({
  selector: 'li[appRepoItem]',
  host: {
    'data-testid': 'repo',
    class: 'rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:ring-indigo-300',
  },
  template: `
    <button
      type="button"
      (click)="toggle.emit()"
      [attr.aria-expanded]="expanded()"
      [attr.aria-controls]="'repo-detalhes-' + repo().id"
      class="flex w-full flex-col gap-2 rounded-2xl p-4 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
    >
      <span class="flex items-start justify-between gap-3">
        <span class="font-semibold text-indigo-700" data-testid="repo-name">{{ repo().name }}@if (repo().isFork) {<span class="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">fork</span>}</span>
        <span class="text-slate-400" aria-hidden="true">{{ expanded() ? '▴' : '▾' }}</span>
      </span>
      @if (repo().description) {
        <span class="text-sm text-slate-600">{{ repo().description }}</span>
      }
      <span class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        @if (repo().language) {
          <span class="inline-flex items-center gap-1.5">
            <span class="h-3 w-3 rounded-full" [style.background-color]="languageColor(repo().language)" aria-hidden="true"></span>
            {{ repo().language }}
          </span>
        }
        <span [attr.aria-label]="repo().stars + ' estrelas'">★ {{ formatCount(repo().stars) }}</span>
        <span>Atualizado em {{ formatDate(repo().updatedAt) }}</span>
      </span>
    </button>

    @if (expanded()) {
      <div [id]="'repo-detalhes-' + repo().id" data-testid="repo-details" class="flex flex-col gap-3 border-t border-slate-100 px-4 pb-4 pt-3 text-sm">
        <dl class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          @for (info of infos(); track info.label) {
            <div class="rounded-lg bg-slate-50 px-3 py-2">
              <dt class="text-xs text-slate-500">{{ info.label }}</dt>
              <dd class="font-semibold text-slate-900">{{ info.value }}</dd>
            </div>
          }
        </dl>
        @if (repo().topics.length > 0) {
          <ul class="flex flex-wrap gap-1.5" aria-label="Tópicos">
            @for (topic of repo().topics; track topic) {
              <li class="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">{{ topic }}</li>
            }
          </ul>
        }
        <p class="text-slate-600">
          Criado em {{ formatDate(repo().createdAt) }} · {{ repo().license ? 'Licença ' + repo().license : 'Sem licença' }}
        </p>
        <div class="flex flex-wrap gap-2">
          <a [href]="repo().url" target="_blank" rel="noreferrer" class="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300">Abrir no GitHub</a>
          @if (repo().homepage; as homepage) {
            <a [href]="homepage" target="_blank" rel="noreferrer" class="rounded-lg bg-indigo-100 px-3 py-1.5 font-semibold text-indigo-800 hover:bg-indigo-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300">Ver site</a>
          }
        </div>
      </div>
    }
  `,
})
export class RepoItem {
  readonly repo = input.required<Repo>();
  readonly expanded = input(false);
  readonly toggle = output<void>();

  protected readonly formatCount = formatCount;
  protected readonly formatDate = formatDate;
  protected readonly languageColor = languageColor;

  protected infos() {
    const r = this.repo();
    return [
      { label: 'Estrelas', value: formatCount(r.stars) },
      { label: 'Forks', value: formatCount(r.forks) },
      { label: 'Observadores', value: formatCount(r.watchers) },
      { label: 'Issues abertas', value: formatCount(r.openIssues) },
    ];
  }
}
