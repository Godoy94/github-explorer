import { useRef, useState, type FormEvent } from 'react'
import { fetchUser, type UserData } from './api/github'
import { ProfileCard } from './components/ProfileCard'
import { RepoList } from './components/RepoList'
import { StatusMessage } from './components/StatusMessage'
import { errorMessage, isValidLogin } from './lib/github'

type State =
  | { status: 'idle' }
  | { status: 'loading'; login: string }
  | { status: 'ready'; data: UserData }
  | { status: 'error'; login: string; message: string }

const suggestions = ['Godoy94', 'torvalds', 'gaearon', 'sindresorhus']

export default function App() {
  const [query, setQuery] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [state, setState] = useState<State>({ status: 'idle' })
  const lastRequest = useRef(0)

  async function load(login: string) {
    const name = login.trim()
    if (!isValidLogin(name)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    const id = ++lastRequest.current
    setState({ status: 'loading', login: name })
    try {
      const data = await fetchUser(name)
      // Se o usuário buscou outra pessoa enquanto esperava, descarta a resposta antiga.
      if (id === lastRequest.current) setState({ status: 'ready', data })
    } catch (error) {
      if (id === lastRequest.current) setState({ status: 'error', login: name, message: errorMessage(error) })
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    load(query)
  }

  function trySuggestion(login: string) {
    setQuery(login)
    load(login)
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <header className="bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-800 px-4 pb-20 pt-10 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-200">Versão React</p>
          <h1 className="mt-1 text-4xl font-bold sm:text-5xl">Explorador do GitHub 🔭</h1>
          <p className="mt-2 max-w-2xl text-indigo-100">Digite um usuário para ver o perfil e os repositórios públicos, com filtro por linguagem.</p>
        </div>
      </header>

      <main className="mx-auto -mt-12 flex max-w-5xl flex-col gap-6 px-4 pb-16">
        <form role="search" onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="usuario" className="mb-1 block text-sm font-medium text-slate-700">Usuário do GitHub</label>
            <input
              id="usuario"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Ex.: Godoy94"
              aria-invalid={invalid}
              aria-describedby={invalid ? 'usuario-erro' : undefined}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-200 aria-[invalid=true]:border-red-400"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {invalid && (
              <p id="usuario-erro" className="mt-1 text-sm text-red-700">Use só letras, números e hífens (até 39 caracteres).</p>
            )}
          </div>
          <button
            type="submit"
            disabled={!query.trim()}
            className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buscar
          </button>
        </form>

        <div aria-live="polite">
          {state.status === 'idle' && (
            <StatusMessage icon="👋" title="Quem você quer conhecer?" testId="empty-state">
              <p>Experimente um destes:</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {suggestions.map((login) => (
                  <button key={login} type="button" onClick={() => trySuggestion(login)} className="rounded-full bg-indigo-50 px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300">
                    {login}
                  </button>
                ))}
              </div>
            </StatusMessage>
          )}
          {state.status === 'loading' && (
            <div role="status" className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-slate-600 ring-1 ring-slate-200">
              <span className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" aria-hidden="true" />
              <span>Buscando {state.login}...</span>
            </div>
          )}
          {state.status === 'error' && (
            <StatusMessage icon="⚠️" title={state.message} tone="error">
              <button type="button" onClick={() => load(state.login)} className="mt-2 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-red-300">
                Tentar novamente
              </button>
            </StatusMessage>
          )}
          {state.status === 'ready' && (
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
              <ProfileCard profile={state.data.profile} />
              <RepoList key={state.data.profile.login} repos={state.data.repos} />
            </div>
          )}
        </div>
      </main>

      <footer className="pb-8 text-center text-xs text-slate-500">
        Dados da <a className="underline hover:text-slate-700" href="https://docs.github.com/rest" target="_blank" rel="noreferrer">API REST do GitHub</a>, sem login (60 buscas por hora).
      </footer>
    </div>
  )
}
