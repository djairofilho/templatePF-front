import React, { useCallback, useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const prioridades = { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta' };
const formularioInicial = { titulo: '', descricao: '', prioridade: 'MEDIA' };

export default function App() {
  const { isAuthenticated, isLoading, user, error: erroAuth0, loginWithRedirect, logout,
    getAccessTokenSilently } = useAuth0();
  const [tarefas, setTarefas] = useState([]);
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
    if (resposta.status === 400) throw new Error('Confira os campos da tarefa e tente novamente.');
    if (resposta.status === 404 && method === 'DELETE') throw new Error('Essa tarefa já foi removida.');
    throw new Error('Não foi possível concluir a operação. Tente novamente.');
  }, [getAccessTokenSilently]);

  const listar = useCallback(async (signal) => {
    setOperacao('listar');
    setErro('');
    try {
      setTarefas(await chamarApi({ signal }));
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
      const nova = await chamarApi({ method: 'POST', dados: formulario });
      setTarefas((atuais) => [nova, ...atuais]);
      setFormulario(formularioInicial);
      setMensagem('Tarefa criada.');
    } catch (e) {
      setErro(e.message);
    } finally {
      setOperacao('');
    }
  }

  async function excluir(tarefa) {
    if (!window.confirm(`Excluir a tarefa “${tarefa.titulo}”?`)) return;
    setOperacao('excluir');
    setErro('');
    setMensagem('');
    try {
      await chamarApi({ method: 'DELETE', id: tarefa.id });
      setTarefas((atuais) => atuais.filter(({ id }) => id !== tarefa.id));
      setMensagem('Tarefa excluída.');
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
        <h1>Tarefas do projeto</h1>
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
            <h2 id="titulo-cadastro">Nova tarefa</h2>
            <form onSubmit={cadastrar}>
              <label htmlFor="titulo">Título</label>
              <input id="titulo" name="titulo" maxLength={120} required
                value={formulario.titulo} onChange={atualizarCampo} />

              <label htmlFor="descricao">Descrição</label>
              <textarea id="descricao" name="descricao" rows={4} maxLength={2000} required
                value={formulario.descricao} onChange={atualizarCampo} />

              {/* <label htmlFor="prioridade">Prioridade</label> */}
              {/* <select id="prioridade" name="prioridade" value={formulario.prioridade} onChange={atualizarCampo}>
                {Object.entries(prioridades).map(([valor, rotulo]) => (
                  <option key={valor} value={valor}>{rotulo}</option>
                ))}
              </select> */}

              <label htmlFor="data">Data</label>
              <textarea id="data" name="data" rows={4} maxLength={2000} required
                value={formulario.data} onChange={atualizarCampo} />

              <label htmlFor="local">Local</label>
              <textarea id="local" name="local" rows={4} maxLength={2000} required
                value={formulario.local} onChange={atualizarCampo} />

              <button className="principal" disabled={ocupado}>
                {operacao === 'cadastrar' ? 'Criando…' : 'Criar tarefa'}
              </button>
            </form>
          </section>

          <section aria-labelledby="titulo-listagem" aria-busy={operacao === 'listar'}>
            <div className="barra-listagem">
              <h2 id="titulo-listagem">Tarefas</h2>
              <button type="button" disabled={ocupado} onClick={() => listar()}>Atualizar</button>
            </div>
            {operacao === 'listar' && <p role="status">Carregando tarefas…</p>}
            {tarefas.length === 0 && !ocupado && !erro && <p>Nenhuma tarefa cadastrada.</p>}
            <ul className="tarefas">
              {tarefas.map((tarefa) => (
                <li className="tarefa" key={tarefa.id}>
                  <div className="linha-tarefa">
                    <h3>{tarefa.titulo}</h3>
                    {/* <span className={`prioridade prioridade-${tarefa.prioridade}`}>
                      {prioridades[tarefa.prioridade]}
                    </span> */}
                  </div>
                  <p className="descricao">{tarefa.descricao}</p>
                  <div className="linha-tarefa">
                    <small>Criada por {tarefa.emailCriador}</small>
                    <button className="excluir" type="button" disabled={ocupado}
                      aria-label={`Excluir ${tarefa.titulo}`} onClick={() => excluir(tarefa)}>Excluir</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <section className="login">
          <p>Entre para criar, consultar e excluir tarefas.</p>
          <button className="principal" type="button"
            onClick={() => loginWithRedirect().catch((e) => setErro(e.message))}>Entrar com Auth0</button>
        </section>
      )}
    </main>
  );
}
