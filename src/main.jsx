import React from 'react';
import { createRoot } from 'react-dom/client';
import { Auth0Provider } from '@auth0/auth0-react';
import App from './App.jsx';
import './style.css';

const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
const configurado = domain && clientId && audience
  && domain !== 'seu-tenant.auth0.com' && clientId !== 'seu-client-id';

createRoot(document.getElementById('root')).render(
  configurado ? (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience,
        scope: 'openid profile email',
      }}
    >
      <App />
    </Auth0Provider>
  ) : (
    <main>
      <h1>Sistema de avaliações</h1>
      <p>Configure o Auth0 para começar.</p>
      <p>Copie <code>.env.example</code> para <code>.env</code>, preencha os dados
        da aplicação e reinicie <code>npm run dev</code>. Veja o README.</p>
    </main>
  ),
);
