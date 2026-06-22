# CineGuia

CineGuia é uma aplicação React para explorar filmes e séries usando a API do [TMDB](https://www.themoviedb.org/) como fonte de dados. A interface permite navegar por tendências, filtrar por filmes ou séries, pesquisar títulos, abrir detalhes com sinopse/elenco/metadados e montar listas pessoais de favoritos e títulos para assistir depois.

## Visão Geral

- Catálogo alimentado pela API TMDB, sem banco local de mock para filmes e séries.
- Busca em tempo real por filmes e séries.
- Abas para explorar tendências, filmes, séries, favoritos e lista pessoal.
- Modal de detalhes com informações adicionais do título, incluindo gêneros, avaliação, popularidade, lançamento e elenco quando disponível.
- Favoritos e lista pessoal persistidos no `localStorage` do navegador.
- Configuração de credenciais TMDB por variáveis de ambiente ou pela interface da aplicação.

## Tecnologias

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Motion

## Pré-requisitos

- Node.js instalado
- Uma credencial da API TMDB:
  - Token de acesso v4, recomendado; ou
  - Chave de API v3

As credenciais podem ser geradas em: https://www.themoviedb.org/settings/api

## Como Rodar

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env.local` na raiz do projeto.

Use uma das opções abaixo:

```env
VITE_TMDB_TOKEN="SEU_TOKEN_DE_ACESSO_V4"
```

ou:

```env
VITE_TMDB_API_KEY="SUA_CHAVE_API_V3"
```

Se as duas variáveis forem configuradas, a aplicação tenta usar o token v4 primeiro. Caso ele retorne `401`, usa a API key v3 como alternativa.

3. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Por padrão, o Vite tenta abrir em:

```text
http://localhost:3000/
```

Se a porta `3000` já estiver em uso, o Vite seleciona a próxima porta disponível e mostra a URL no terminal.

## Scripts Disponíveis

```bash
npm run dev
```

Inicia a aplicação em modo desenvolvimento.

```bash
npm run build
```

Gera a versão de produção em `dist/`.

```bash
npm run preview
```

Serve localmente a build de produção.

```bash
npm run lint
```

Executa a verificação de tipos com TypeScript.

## Persistência de Dados

Os dados vindos do catálogo são sempre carregados pela API TMDB. Já os dados pessoais do usuário são salvos apenas no navegador:

- Favoritos: chave `library_favorites` no `localStorage`
- Lista para assistir: chave `library_watchlist` no `localStorage`

Isso significa que favoritos e lista pessoal ficam disponíveis no mesmo navegador/dispositivo, mas não são sincronizados entre máquinas ou usuários.

## Observações

- A aplicação precisa de uma credencial TMDB válida para carregar o catálogo.
- A API TMDB é usada apenas como fonte de dados; este projeto não é afiliado ou endossado pelo TMDB.
