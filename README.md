# https://templatepf-front.vercel.app/


# Eventos do projeto

Front-end React para criar, consultar e excluir eventos. O login usa a aplicação SPA do Auth0. O back registra o e-mail do organizador a partir do token de acesso.

## Rodar localmente

Use Node.js 22.12 ou superior, instale as dependências e copie `.env.example` para `.env`. Preencha os três valores `VITE_AUTH0_*` com o domínio, o ID público da SPA e a audiência da API do Auth0.

```sh
npm ci
npm run dev
```

Abra `http://localhost:5173` e inicie a API na porta 8080. Cadastre essa origem nas URLs de callback, logout e Web Origins da SPA. O Vite direciona `/api/evento` ao back local.

## Vercel

Configure `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID` e `VITE_AUTH0_AUDIENCE` no projeto Vercel. Em `API_UPSTREAM_URL`, informe a origem HTTP ou HTTPS da API. A função `/api/evento` encaminha o token e as requisições de criação, listagem e exclusão para `/evento` no back-end.

Adicione a URL pública da Vercel às listas de callback, logout e Web Origins da SPA no Auth0.

```sh
npm run build
vercel deploy --prod
```
