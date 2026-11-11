# templatePF-front

Uma tela React com JavaScript, Vite e Auth0. A lógica está em `src/App.jsx`;
`src/main.jsx` configura a autenticação e `src/style.css` contém o CSS básico.

## Executar localmente

Requisito: Node.js 22.12 ou superior da linha 22 (ou versão LTS mais recente).

```powershell
npm install
Copy-Item .env.example .env
```

Preencha `.env` com os valores do Auth0:

```dotenv
VITE_AUTH0_DOMAIN=seu-tenant.auth0.com
VITE_AUTH0_CLIENT_ID=seu-client-id
VITE_AUTH0_AUDIENCE=https://templatepf-api
VITE_API_URL=http://localhost:8080
```

Use o domínio sem `https://` nem `/` no final. A audiência deve ser igual ao
Identifier da API no Auth0 e ao `AUTH0_AUDIENCE` configurado no back.
Esses valores são públicos. Nunca coloque client secret no front.

```powershell
npm run dev
```

Abra `http://localhost:5173` e inicie o back em `http://localhost:8080`.
Reinicie o Vite se alterar `.env`. Sem configuração, a tela exibe uma orientação
para preencher os valores, sem simular login.

No Linux/macOS, use `cp .env.example .env` para copiar o exemplo.

## Configurar Auth0

1. Crie uma aplicação do tipo **Single Page Application**.
2. Configure **Allowed Callback URLs**, **Allowed Logout URLs** e
   **Allowed Web Origins** com `http://localhost:5173`.
3. Preencha domínio e client ID dessa aplicação no `.env`.
4. Crie a API, os papéis `ADMIN` e `USER` e a Action descritos no README do back.
   A Action adiciona `https://templatepf.local/roles` ao ID token e ao access token
   e `https://templatepf.local/email` ao access token.
5. Atribua um papel a cada usuário. Saia e entre novamente após qualquer mudança.
   Se entrar pelo Google, confira o cadastro da conexão `google-oauth2`.
6. Na API do Auth0, autorize **User-Delegated Access** para a aplicação do front
   em **Application Access**. O README do back explica a configuração e a opção
   de incluir `USER` automaticamente no token.

O SDK cuida do login e do access token. O front envia esse token à API.
A API sempre verifica a permissão, mesmo que alguém altere o JavaScript da tela.
Referência: [SDK React do Auth0](https://auth0.com/docs/quickstart/spa/react).

## Conferir o funcionamento

1. Sem login, a tela mostra **Entrar**.
2. Com USER, a tela lista as avaliações e não mostra o formulário.
3. Com ADMIN, preencha e-mail, comentários e nota inteira entre 0 e 10.
4. Ao cadastrar, a tela mostra sucesso, limpa o formulário e atualiza a lista.
5. Pare a API e clique em **Atualizar lista** para conferir a mensagem de erro.
6. Use **Sair** para encerrar a sessão.

Se receber `403`, confira os papéis e a Action no Auth0. Se receber `401`,
confira domínio e audiência e faça login novamente.

## Verificar o build

```powershell
npm run build
npm run preview
```

O preview também usa `http://localhost:5173`. Pare o servidor de desenvolvimento
antes de iniciá-lo. Deploy e Vercel serão tratados depois.
