import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export default function App() {
  const { isAuthenticated, isLoading, user, error, loginWithRedirect, logout,
    getAccessTokenSilently } = useAuth0();
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [emailAvaliado, setEmailAvaliado] = useState('');
  const [comentarios, setComentarios] = useState('');
  const [nota, setNota] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const admin = user?.['https://templatepf.local/roles']?.includes('ADMIN');

  async function chamarApi(opcoes = {}) {
    const token = await getAccessTokenSilently();
    const resposta = await fetch(`${apiUrl}/avaliacoes`, {
      ...opcoes,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    });
    if (!resposta.ok) {
      if (resposta.status === 401) throw new Error('A API recusou o token. Confira o Auth0 no back e faça login novamente.');
      if (resposta.status === 403) throw new Error('Acesso negado. Confira seu papel e a Action no Auth0.');
      if (resposta.status === 400) throw new Error('Confira o e-mail, os comentários e a nota inteira de 0 a 10.');
      throw new Error('Não foi possível concluir a operação. Tente novamente.');
    }
    return resposta.json();
  }

  async function carregarAvaliacoes() {
    setCarregando(true);
    setErro('');
    try {
      setAvaliacoes(await chamarApi());
    } catch (e) {
      setErro(e instanceof TypeError ? 'Não foi possível conectar à API. Confira se o back está rodando.' : e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    if (isAuthenticated) carregarAvaliacoes();
  }, [isAuthenticated]);

  async function cadastrar(event) {
    event.preventDefault();
    setSalvando(true);
    setErro('');
    setMensagem('');
    try {
      await chamarApi({ method: 'POST', body: JSON.stringify({ emailAvaliado, comentarios, nota: Number(nota) }) });
      setEmailAvaliado('');
      setComentarios('');
      setNota('');
      setMensagem('Avaliação cadastrada.');
      await carregarAvaliacoes();
    } catch (e) {
      setErro(e instanceof TypeError ? 'Não foi possível conectar à API. Confira se o back está rodando.' : e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main>
      <h1>Sistema de avaliações</h1>
      {isLoading ? <p role="status">Carregando sessão...</p> : (
        <>
          {error && <p role="alert">Não foi possível entrar: {error.message}</p>}
          {!isAuthenticated ? (
            <>
              <p>Entre para consultar as avaliações.</p>
              <button onClick={() => loginWithRedirect().catch((e) => setErro(e.message))}>Entrar</button>
            </>
          ) : (
            <>
              <header>
                <p>{user.email || user.name} · {admin ? 'ADMIN' : 'Usuário'}</p>
                <button onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}>Sair</button>
              </header>

              {admin && (
                <section aria-labelledby="titulo-cadastro">
                  <h2 id="titulo-cadastro">Nova avaliação</h2>
                  <form onSubmit={cadastrar}>
                    <label htmlFor="email">E-mail do avaliado</label>
                    <input id="email" type="email" maxLength={254} required value={emailAvaliado}
                      onChange={(event) => setEmailAvaliado(event.target.value)} />

                    <label htmlFor="comentarios">Comentários</label>
                    <textarea id="comentarios" rows={3} maxLength={2000} required value={comentarios}
                      onChange={(event) => setComentarios(event.target.value)} />

                    <label htmlFor="nota">Nota (0 a 10)</label>
                    <input id="nota" type="number" min="0" max="10" step="1" required value={nota}
                      onChange={(event) => setNota(event.target.value)} />
                    <button disabled={salvando}>{salvando ? 'Salvando...' : 'Cadastrar avaliação'}</button>
                  </form>
                </section>
              )}

              <section aria-labelledby="titulo-listagem">
                <h2 id="titulo-listagem">Avaliações</h2>
                <button onClick={carregarAvaliacoes} disabled={carregando || salvando}>Atualizar lista</button>
                {carregando ? <p role="status">Carregando avaliações...</p> : (
                  avaliacoes.length === 0 ? (!erro && <p>Nenhuma avaliação encontrada.</p>) : (
                    <div className="tabela">
                      <table>
                        <thead>
                          <tr><th scope="col">Avaliador</th><th scope="col">Avaliado</th>
                            <th scope="col">Comentários</th><th scope="col">Nota</th><th scope="col">Data</th></tr>
                        </thead>
                        <tbody>
                          {avaliacoes.map((avaliacao) => (
                            <tr key={avaliacao.id}>
                              <td>{avaliacao.emailAvaliador}</td>
                              <td>{avaliacao.emailAvaliado}</td>
                              <td className="comentario">{avaliacao.comentarios}</td>
                              <td>{avaliacao.nota}</td>
                              <td>{new Date(avaliacao.dataAvaliacao).toLocaleString('pt-BR')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </section>
            </>
          )}
          {erro && <p role="alert">{erro}</p>}
          {mensagem && <p role="status">{mensagem}</p>}
        </>
      )}
    </main>
  );
}
