const methods = ['GET', 'POST', 'DELETE'];

export default {
  async fetch(request) {
    if (!methods.includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: methods.join(', ') } });
    }

    const origin = process.env.API_UPSTREAM_URL;
    if (!origin) {
      return Response.json({ detail: 'Endereço da API não configurado.' }, { status: 503 });
    }
    
    try {
      const target = new URL('/evento', origin);
      if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Protocolo da API inválido.');
      const id = new URL(request.url).searchParams.get('id');
      if (id !== null) target.searchParams.set('id', id);

      const headers = new Headers();
      for (const name of ['Authorization', 'Content-Type']) {
        const value = request.headers.get(name);
        if (value !== null) headers.set(name, value);
      }

      const response = await fetch(target, {
        method: request.method,
        headers,
        body: request.method === 'POST' ? await request.text() : undefined,
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      });
      const responseHeaders = new Headers({ 'Cache-Control': 'no-store' });
      for (const name of ['Content-Type', 'WWW-Authenticate']) {
        const value = response.headers.get(name);
        if (value !== null) responseHeaders.set(name, value);
      }
      return new Response(response.body, { status: response.status, headers: responseHeaders });
    } catch {
      return Response.json({ detail: 'API de eventos indisponível.' }, { status: 502 });
    }
  },
};
