# Explorador do GitHub 🔭

[![CI](https://github.com/Godoy94/github-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/github-explorer/actions/workflows/ci.yml)

Busca perfis do GitHub e lista os repositórios públicos de cada pessoa. Fiz o app **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual, para comparar os dois jeitos de resolver.

## O que o app faz

- Busca um usuário pelo login e valida o nome antes de chamar a API (o GitHub só aceita letras, números e hífens).
- Mostra o perfil: foto, nome, bio, seguidores, seguindo, localização, empresa, site e desde quando a pessoa está no GitHub.
- Lista os repositórios ordenados por **estrelas**, por **atualização mais recente** ou por **nome**.
- Filtro por **linguagem**, com a quantidade de repositórios de cada uma.
- Clicando num repositório, abre os detalhes: estrelas, forks, observadores, issues abertas, tópicos, licença, data de criação e links para o GitHub e para o site do projeto.
- Trata usuário inexistente, **limite de requisições** (a API sem login permite 60 por hora, e o app mostra a hora em que libera de novo) e falha de rede.
- Se você fizer uma busca nova antes da anterior terminar, a resposta antiga é descartada.
- Responsivo, com labels nos campos, `aria-expanded` nos repositórios e mensagens em `role="alert"`/`role="status"`.

## API utilizada

[API REST do GitHub](https://docs.github.com/rest), sem token:

- `GET https://api.github.com/users/{login}`
- `GET https://api.github.com/users/{login}/repos?per_page=100&sort=updated`

Como não uso paginação, o app mostra no máximo os 100 repositórios atualizados mais recentemente.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `computed`, novo control flow), HttpClient + RxJS (`forkJoin`), Tailwind CSS 4, testes com Vitest e `HttpTestingController` |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, `fetch`, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Precisa do [Node.js](https://nodejs.org/) 22 ou 24 (o CI usa o 24).

### Angular

```bash
cd angular
npm install
npm start        # http://localhost:4200
npm test         # roda os testes uma vez
npm run build    # gera dist/angular/browser
```

### React

```bash
cd react
npm install
npm run dev      # http://localhost:5173
npm test
npm run lint
npm run build    # gera dist/
```

## Estrutura

```
github-explorer/
├── angular/src/app/
│   ├── app.ts / app.html         # busca e estados da tela
│   ├── components/               # profile-card, repo-list, repo-item
│   └── github/
│       ├── github.ts             # conversão, ordenação, filtros, erros e formatação
│       └── github.service.ts     # chamadas HTTP
├── react/src/
│   ├── App.tsx
│   ├── api/github.ts             # chamadas fetch
│   ├── components/               # ProfileCard, RepoList, RepoItem
│   └── lib/github.ts             # mesmo código de regras do Angular
└── .github/workflows/ci.yml
```

## Testes

Nenhum teste acessa a internet.

- **Regras** (`github.ts`, igual nas duas versões): validação do login, conversão da resposta, ordenação com desempate, contagem e filtro de linguagens, classificação de erros (404, 403 com limite estourado, 429, 500) e formatação em pt-BR.
- **Angular**: serviço com `HttpTestingController` (URLs, cabeçalhos, erros, cancelamento da segunda requisição quando a primeira falha) e tela com o serviço falso.
- **React**: camada de API com `fetch` mockado e tela com React Testing Library e `user-event`.

As telas são testadas com os mesmos cenários: estado inicial, nome inválido, perfil e repositórios, ordenação, filtro, detalhes, usuário inexistente, limite de requisições com nova tentativa, usuário sem repositórios, sugestões e busca antiga descartada.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
