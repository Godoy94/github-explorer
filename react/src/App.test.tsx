import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import * as api from './api/github'
import { rawRepo, rawUser } from './lib/fixtures'
import { GithubError, toProfile, toRepo } from './lib/github'

vi.mock('./api/github')
const fetchUser = vi.mocked(api.fetchUser)

const data: api.UserData = {
  profile: toProfile(rawUser),
  repos: [
    toRepo(rawRepo({ id: 1, name: 'clima-app', stargazers_count: 5, language: 'TypeScript', pushed_at: '2026-12-04T00:00:00Z' })),
    toRepo(rawRepo({ id: 2, name: 'pokedex', stargazers_count: 12, language: 'TypeScript', pushed_at: '2026-11-01T00:00:00Z' })),
    toRepo(rawRepo({ id: 3, name: 'scripts', stargazers_count: 1, language: 'Python', pushed_at: '2026-12-06T00:00:00Z', topics: [], license: null, homepage: 'https://scripts.dev' })),
  ],
}

function repoNames() {
  return screen.getAllByTestId('repo').map((item) => within(item).getByTestId('repo-name').textContent)
}

async function searchFor(login: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Usuário do GitHub'), login)
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  return user
}

beforeEach(() => fetchUser.mockReset())

describe('App', () => {
  it('começa com sugestões e o botão desabilitado', () => {
    render(<App />)
    expect(screen.getByTestId('empty-state')).toHaveTextContent('Quem você quer conhecer?')
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeDisabled()
  })

  it('não chama a API com um nome inválido', async () => {
    render(<App />)
    await searchFor('nome inválido')
    expect(screen.getByLabelText('Usuário do GitHub')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText(/Use só letras, números e hífens/)).toBeInTheDocument()
    expect(fetchUser).not.toHaveBeenCalled()
  })

  it('mostra o perfil e os repositórios ordenados por estrelas', async () => {
    fetchUser.mockResolvedValue(data)
    render(<App />)
    await searchFor('Godoy94')

    expect(await screen.findByRole('heading', { name: 'Gustavo Godoy' })).toBeInTheDocument()
    expect(screen.getByText(/^1,3\smil$/)).toBeInTheDocument()
    expect(screen.getByText('Cotia, SP')).toBeInTheDocument()
    expect(repoNames()).toEqual(['pokedex', 'clima-app', 'scripts'])
    expect(screen.getByText('(3 repositórios)')).toBeInTheDocument()
  })

  it('reordena pela atualização e filtra pela linguagem', async () => {
    fetchUser.mockResolvedValue(data)
    render(<App />)
    const user = await searchFor('Godoy94')
    await screen.findByRole('heading', { name: 'Gustavo Godoy' })

    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'updated')
    expect(repoNames()).toEqual(['scripts', 'clima-app', 'pokedex'])

    expect(screen.getByRole('option', { name: 'TypeScript (2)' })).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Linguagem'), 'Python')
    expect(repoNames()).toEqual(['scripts'])
    expect(screen.getByText('(1 repositório)')).toBeInTheDocument()
  })

  it('abre e fecha os detalhes de um repositório', async () => {
    fetchUser.mockResolvedValue(data)
    render(<App />)
    const user = await searchFor('Godoy94')
    const toggle = await screen.findByRole('button', { name: /^scripts/ })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const details = screen.getByTestId('repo-details')
    expect(details).toHaveTextContent('Sem licença')
    expect(within(details).getByRole('link', { name: 'Ver site' })).toHaveAttribute('href', 'https://scripts.dev')

    await user.click(toggle)
    expect(screen.queryByTestId('repo-details')).not.toBeInTheDocument()
  })

  it('avisa quando o usuário não existe', async () => {
    fetchUser.mockRejectedValueOnce(new GithubError('not-found'))
    render(<App />)
    await searchFor('ninguem-aqui-123')
    expect(await screen.findByRole('alert')).toHaveTextContent('Não encontramos nenhum usuário com esse nome.')
  })

  it('explica o limite de requisições e deixa tentar de novo', async () => {
    fetchUser.mockRejectedValueOnce(new GithubError('rate-limit', new Date(2026, 11, 7, 15, 30))).mockResolvedValueOnce(data)
    render(<App />)
    const user = await searchFor('Godoy94')

    expect(await screen.findByRole('alert')).toHaveTextContent('depois das 15:30')
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('heading', { name: 'Gustavo Godoy' })).toBeInTheDocument()
    expect(fetchUser).toHaveBeenLastCalledWith('Godoy94')
  })

  it('mostra aviso quando o usuário não tem repositórios', async () => {
    fetchUser.mockResolvedValue({ ...data, repos: [] })
    render(<App />)
    await searchFor('Godoy94')
    expect(await screen.findByText('Esse usuário ainda não tem repositórios públicos.')).toBeInTheDocument()
  })

  it('busca direto pela sugestão', async () => {
    fetchUser.mockResolvedValue(data)
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'torvalds' }))
    expect(fetchUser).toHaveBeenCalledWith('torvalds')
    expect(screen.getByLabelText('Usuário do GitHub')).toHaveValue('torvalds')
  })

  it('ignora a resposta antiga quando outra busca termina antes', async () => {
    let resolveFirst: (value: api.UserData) => void = () => {}
    fetchUser
      .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve }))
      .mockResolvedValueOnce({ ...data, profile: { ...data.profile, name: 'Segunda Pessoa' } })
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'torvalds' }))
    await user.click(screen.getByRole('button', { name: /Buscar/ }))
    expect(await screen.findByRole('heading', { name: 'Segunda Pessoa' })).toBeInTheDocument()

    resolveFirst(data)
    await Promise.resolve()
    expect(screen.queryByRole('heading', { name: 'Gustavo Godoy' })).not.toBeInTheDocument()
  })
})
