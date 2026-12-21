// A132 (21/12/2026): injecao de falha de rede executavel, no padrao dos
// repos irmaos (tests/a132-qualidade.test.*). A dependencia de rede deste
// repo e o fetch do service worker (sw.js, cache-first da casca). Aqui a
// falha e injetada de verdade, de dois jeitos: (1) servidor HTTP local
// com latencia, corte de socket e timeout via AbortSignal, com retry
// limitado e degradacao visivel; (2) o handler real do service worker
// carregado em vm com fetch injetado falhando, provando que a casca em
// cache abre sem rede e que, sem cache e sem rede, o erro aparece em vez
// de virar resposta inventada. Roda no comando de teste do CI.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

async function buscarComRetry(url, tentativas = 3, timeoutMs = 120) {
  let ultimoErro;
  for (let i = 0; i < tentativas; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } catch (e) {
      ultimoErro = e;
    }
  }
  throw new Error(
    "degradacao visivel apos " + tentativas + " tentativas: " +
      (ultimoErro && ultimoErro.name),
  );
}

test("A132 injecao de falha de rede: simula latencia e timeout com retry limitado", async () => {
  let cortes = 0;
  const servidor = createServer((req, res) => {
    if (req.url === "/lento") {
      setTimeout(() => {
        res.setHeader("content-type", "application/json");
        res.end('{"ok":true}');
      }, 600);
    } else if (req.url === "/corte") {
      cortes++;
      if (cortes < 3) {
        req.socket.destroy();
        return;
      }
      res.setHeader("content-type", "application/json");
      res.end('{"ok":true,"apos_corte":true}');
    } else {
      res.setHeader("content-type", "application/json");
      res.end('{"ok":true}');
    }
  });
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + servidor.address().port;
  try {
    // Latencia acima do timeout: aborta, tenta de novo com limite e
    // degrada de forma visivel, nunca espera para sempre.
    await assert.rejects(
      buscarComRetry(base + "/lento", 2, 100),
      /degradacao visivel/,
    );
    // Corte de conexao nas duas primeiras tentativas: o retry limitado
    // recupera quando a rede volta.
    const aposCorte = await buscarComRetry(base + "/corte", 3, 1000);
    assert.equal(aposCorte.apos_corte, true);
    const ok = await buscarComRetry(base + "/ok", 1, 1000);
    assert.equal(ok.ok, true);
  } finally {
    servidor.closeAllConnections();
    await new Promise((r) => servidor.close(r));
  }
});

test("A132 corte de rede no service worker: casca em cache abre sem rede", async () => {
  const codigo = readFileSync("sw.js", "utf8");
  const respostaCache = { origem: "cache" };
  const ouvintes = new Map();
  let guardado = respostaCache;
  let chamadasRede = 0;
  let fetchInjetado = () => {
    chamadasRede++;
    return Promise.reject(new TypeError("rede cortada (injecao de falha)"));
  };
  const selfMock = {
    addEventListener: (nome, fn) => ouvintes.set(nome, fn),
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
    location: { origin: "https://exemplo.test" },
  };
  const contexto = createContext({
    self: selfMock,
    caches: {
      open: () =>
        Promise.resolve({
          addAll: () => Promise.resolve(),
          put: () => Promise.resolve(),
        }),
      keys: () => Promise.resolve([]),
      delete: () => Promise.resolve(true),
      match: () => Promise.resolve(guardado),
    },
    fetch: () => fetchInjetado(),
    URL,
    console,
  });
  runInContext(codigo, contexto);
  const aoBuscar = ouvintes.get("fetch");
  assert.ok(aoBuscar, "service worker sem handler de fetch");

  function dispararFetch() {
    let promessa = null;
    aoBuscar({
      request: { method: "GET", url: "https://exemplo.test/index.html" },
      respondWith: (p) => {
        promessa = p;
      },
    });
    return promessa;
  }

  // Corte total com casca em cache: abre do cache, sem tocar a rede.
  assert.equal(await dispararFetch(), respostaCache);
  assert.equal(chamadasRede, 0);

  // Sem cache e com corte: o erro de rede aparece (degradacao visivel),
  // nenhuma resposta e inventada.
  guardado = undefined;
  await assert.rejects(dispararFetch(), /rede cortada/);
  assert.equal(chamadasRede, 1);

  // Sem cache e com timeout simulado: mesmo erro visivel.
  fetchInjetado = () =>
    new Promise((_, rejeitar) =>
      setTimeout(
        () => rejeitar(new DOMException("timeout", "TimeoutError")),
        30,
      ),
    );
  await assert.rejects(dispararFetch(), /timeout/);

  // Rede de volta e sem cache: busca na rede normalmente.
  const respostaRede = { origem: "rede" };
  fetchInjetado = () => Promise.resolve(respostaRede);
  assert.equal(await dispararFetch(), respostaRede);
});
