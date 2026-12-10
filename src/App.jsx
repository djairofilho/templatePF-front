import React, { useCallback, useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const formularioInicial = { titulo: '', descricao: '', data: '', local: '' };

export default function App() {
  const { isAuthenticated, isLoading, user, error: erroAuth0, loginWithRedirect, logout,
    getAccessTokenSilently } = useAuth0();
  const [eventos, setEventos] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [operacao, setOperacao] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  const chamarApi = useCallback(async ({ method = 'GET', id, dados, signal } = {}) => {
    const token = await getAccessTokenSilently();
    const rota = id === undefined ? '/api/evento' : `/api/evento?id=${encodeURIComponent(id)}`;
    const headers = { Authorization: `Bearer ${token}` };
    if (dados !== undefined) headers['Content-Type'] = 'application/json';

    const resposta = await fetch(rota, { method, headers, body: JSON.stringify(dados), signal });
    if (resposta.status === 204) return;
    if (resposta.ok) return resposta.json();
    if (resposta.status === 401) throw new Error('Sua sessão expirou. Saia e entre novamente.');
    if (resposta.status === 403) throw new Error('O Auth0 não enviou o e-mail da sua conta para a API.');
    if (resposta.status === 400) throw new Error('Confira os campos do evento e tente novamente.');
    if (resposta.status === 404 && method === 'DELETE') throw new Error('Esse evento já foi removido.');
    throw new Error('Não foi possível concluir a operação. Tente novamente.');
  }, [getAccessTokenSilently]);

  const listar = useCallback(async (signal) => {
    setOperacao('listar');
    setErro('');
    try {
      setEventos(await chamarApi({ signal }));
    } catch (e) {
      if (!signal?.aborted) setErro(e.message);
    } finally {
      if (!signal?.aborted) setOperacao('');
    }
  }, [chamarApi]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    listar(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, listar]);

  async function cadastrar(event) {
    event.preventDefault();
    setOperacao('cadastrar');
    setErro('');
    setMensagem('');
    try {
      const novo = await chamarApi({ method: 'POST', dados: formulario });
      setEventos((atuais) => [novo, ...atuais]);
      setFormulario(formularioInicial);
      setMensagem('Evento criado.');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOperacao('');
    }
  }

  async function excluir(evento) {
    if (!window.confirm(`Excluir o evento “${evento.titulo}”?`)) return;
    setOperacao('excluir');
    setErro('');
    setMensagem('');
    try {
      await chamarApi({ method: 'DELETE', id: evento.id });
      setEventos((atuais) => atuais.filter(({ id }) => id !== evento.id));
      setMensagem('Evento excluído.');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOperacao('');
    }
  }

  function atualizarCampo(event) {
    const { name, value } = event.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  const ocupado = Boolean(operacao);

  return (
    <main>
      <header className="cabecalho">
        <h1>Eventos do projeto</h1>
        {/* Apenas verifico se está logado, mas não tem divisão de tenants ou acesso admin, qualquer usuário pode criar e ver eventos */}
        {isAuthenticated && (
          <div className="conta">
            <span>{user?.email || user?.name}</span>
            <button type="button" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>
              Sair
            </button>
          </div>
        )}
      </header>

      {(erroAuth0 || erro) && <p className="aviso erro" role="alert">{erro || erroAuth0.message}</p>}
      {mensagem && <p className="aviso sucesso" role="status">{mensagem}</p>}

      {isLoading ? <p role="status">Carregando sessão…</p> : isAuthenticated ? (
        <div className="painel">
          <section aria-labelledby="titulo-cadastro">
            <h2 id="titulo-cadastro">Novo evento</h2>
            <form onSubmit={cadastrar}>
              <label htmlFor="titulo">Título</label>
              <input id="titulo" name="titulo" maxLength={120} required
                value={formulario.titulo} onChange={atualizarCampo} />

              <label htmlFor="descricao">Descrição</label>
              <textarea id="descricao" name="descricao" rows={4} maxLength={2000} required
                value={formulario.descricao} onChange={atualizarCampo} />

              <label htmlFor="data">Data do evento</label>
              <input id="data" name="data" type="date" required
                value={formulario.data} onChange={atualizarCampo} />

              <label htmlFor="local">Local</label>
              <input id="local" name="local" maxLength={2000} required
                value={formulario.local} onChange={atualizarCampo} />

              <button className="principal" disabled={ocupado}>
                {operacao === 'cadastrar' ? 'Criando…' : 'Criar evento'}
              </button>
            </form>
          </section>

          <section aria-labelledby="titulo-listagem" aria-busy={operacao === 'listar'}>
            <div className="barra-listagem">
              <h2 id="titulo-listagem">Eventos</h2>
              <button type="button" disabled={ocupado} onClick={() => listar()}>Atualizar</button>
            </div>
            {operacao === 'listar' && <p role="status">Carregando eventos…</p>}
            {eventos.length === 0 && !ocupado && !erro && <p>Nenhum evento cadastrado.</p>}
            <ul className="eventos">
              {eventos.map((evento) => (
                <li className="evento" key={evento.id}>
                  <div className="linha-evento">
                    <h3>{evento.titulo}</h3>
                    <button className="excluir" type="button" disabled={ocupado}
                      aria-label={`Excluir ${evento.titulo}`} onClick={() => excluir(evento)}>Excluir</button>
                  </div>
                  <p className="descricao">{evento.descricao}</p>
                  <dl className="detalhes-evento">
                    <dt>Data</dt>
                    <dd>{evento.data?.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1') || 'Não informada'}</dd>
                    <dt>Local</dt>
                    <dd>{evento.local || 'Não informado'}</dd>
                    <dt>Organizador</dt>
                    <dd>{evento.emailCriador}</dd>
                  </dl>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <section className="login">
          <p>Entre para criar, consultar e excluir eventos.</p>
          <button className="principal" type="button"
            onClick={() => loginWithRedirect().catch((e) => setErro(e.message))}>Entrar com Auth0</button>
        </section>
      )}
    </main>
  );
}
