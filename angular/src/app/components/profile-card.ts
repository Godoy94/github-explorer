import { Component, input } from '@angular/core';
import { Profile, formatCount, formatDate } from '../github/github';

@Component({
  selector: 'app-profile-card',
  template: `
    <aside aria-labelledby="perfil-nome" class="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:sticky lg:top-6">
      <div class="flex items-center gap-4 lg:flex-col lg:items-start">
        <img [src]="profile().avatarUrl" [alt]="'Foto de ' + profile().name" class="h-20 w-20 rounded-full ring-4 ring-indigo-100 lg:h-32 lg:w-32" />
        <div>
          <h2 id="perfil-nome" class="text-2xl font-bold text-slate-900">{{ profile().name }}</h2>
          <a [href]="profile().url" target="_blank" rel="noreferrer" class="text-indigo-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400">&#64;{{ profile().login }}</a>
        </div>
      </div>
      @if (profile().bio) {
        <p class="text-slate-700">{{ profile().bio }}</p>
      }
      <dl class="grid grid-cols-3 gap-2 text-center">
        @for (stat of stats(); track stat.label) {
          <div class="rounded-xl bg-slate-50 p-2">
            <dt class="text-xs text-slate-500">{{ stat.label }}</dt>
            <dd class="text-lg font-bold text-slate-900">{{ stat.value }}</dd>
          </div>
        }
      </dl>
      <ul class="flex flex-col gap-1.5 text-sm text-slate-600">
        @if (profile().location) {
          <li><span aria-hidden="true">📍 </span>{{ profile().location }}</li>
        }
        @if (profile().company) {
          <li><span aria-hidden="true">🏢 </span>{{ profile().company }}</li>
        }
        @if (profile().blog; as blog) {
          <li>
            <span aria-hidden="true">🔗 </span>
            <a [href]="blog" target="_blank" rel="noreferrer" class="text-indigo-600 hover:underline">{{ stripProtocol(blog) }}</a>
          </li>
        }
        <li><span aria-hidden="true">📅 </span>No GitHub desde {{ formatDate(profile().createdAt) }}</li>
      </ul>
    </aside>
  `,
})
export class ProfileCard {
  readonly profile = input.required<Profile>();
  protected readonly formatDate = formatDate;

  protected stats() {
    const p = this.profile();
    return [
      { label: 'Seguidores', value: formatCount(p.followers) },
      { label: 'Seguindo', value: formatCount(p.following) },
      { label: 'Repositórios', value: formatCount(p.publicRepos) },
    ];
  }

  protected stripProtocol(url: string): string {
    return url.replace(/^https?:\/\//, '');
  }
}
