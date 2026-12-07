import { Component, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { ProfileCard } from './components/profile-card';
import { RepoList } from './components/repo-list';
import { errorMessage, isValidLogin } from './github/github';
import { GithubService, UserData } from './github/github.service';

type State =
  | { status: 'idle' }
  | { status: 'loading'; login: string }
  | { status: 'ready'; data: UserData }
  | { status: 'error'; login: string; message: string };

@Component({
  selector: 'app-root',
  imports: [ProfileCard, RepoList],
  templateUrl: './app.html',
})
export class App {
  private readonly github = inject(GithubService);
  private request?: Subscription;

  protected readonly query = signal('');
  protected readonly invalid = signal(false);
  protected readonly state = signal<State>({ status: 'idle' });
  protected readonly suggestions = ['Godoy94', 'torvalds', 'gaearon', 'sindresorhus'];

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected search(event: Event): void {
    event.preventDefault();
    this.load(this.query());
  }

  protected trySuggestion(login: string): void {
    this.query.set(login);
    this.load(login);
  }

  protected load(login: string): void {
    const name = login.trim();
    if (!isValidLogin(name)) {
      this.invalid.set(true);
      return;
    }
    this.invalid.set(false);
    // Cancela a busca anterior, assim uma resposta atrasada não sobrescreve a nova.
    this.request?.unsubscribe();
    this.state.set({ status: 'loading', login: name });
    this.request = this.github.fetchUser(name).subscribe({
      next: (data) => this.state.set({ status: 'ready', data }),
      error: (error: unknown) => this.state.set({ status: 'error', login: name, message: errorMessage(error) }),
    });
  }
}
