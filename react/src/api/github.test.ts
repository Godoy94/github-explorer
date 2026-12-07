import { GithubError } from '../lib/github'
import { rawRepo, rawUser } from '../lib/fixtures'
import { fetchUser } from './github'

const fetchMock = vi.fn()

function reply(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(headers),
    json: () => Promise.resolve(body),
  })
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => vi.unstubAllGlobals())

describe('fetchUser', () => {
  it('busca perfil e repositórios em paralelo e converte os dados', async () => {
    fetchMock.mockImplementation((url: string) =>
      url.includes('/repos') ? reply([rawRepo(), rawRepo({ id: 2, name: 'pokedex' })]) : reply(rawUser),
    )
    const data = await fetchUser(' Godoy94 ')

    const urls = fetchMock.mock.calls.map((call) => call[0])
    expect(urls).toEqual([
      'https://api.github.com/users/Godoy94',
      'https://api.github.com/users/Godoy94/repos?per_page=100&sort=updated',
    ])
    expect(data.profile.name).toBe('Gustavo Godoy')
    expect(data.repos.map((r) => r.name)).toEqual(['clima-app', 'pokedex'])
  })

  it('transforma 404 em erro de usuário não encontrado', async () => {
    fetchMock.mockImplementation(() => reply({ message: 'Not Found' }, 404))
    const error = await fetchUser('nao-existe').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(GithubError)
    expect((error as GithubError).kind).toBe('not-found')
  })

  it('lê os cabeçalhos de limite de requisições', async () => {
    fetchMock.mockImplementation(() =>
      reply({ message: 'API rate limit exceeded' }, 403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1796659200' }),
    )
    const error = (await fetchUser('Godoy94').catch((e: unknown) => e)) as GithubError
    expect(error.kind).toBe('rate-limit')
    expect(error.resetAt?.getTime()).toBe(1796659200 * 1000)
  })

  it('deixa passar a falha de rede', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(fetchUser('Godoy94')).rejects.toThrow('Failed to fetch')
  })
})
