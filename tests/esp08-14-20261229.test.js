// ESP-14 de 29/12/2026: caso de uso da auditoria e adivinhacao de erro.
// Ator: pessoa dona do agente de codigo. Objetivo: saber se a memoria do
// projeto esta exposta sem autenticacao, sem explorar falha alguma.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, compararVersao, relatorioMarkdown } from "../src/lib/auditor.js";

test("principal: ponte aberta reprova, alternativo fechado passa, excecao vazia nao inventa", () => {
  const aberta = analisar(JSON.stringify({
    mcpServers: { memoria: { url: "http://0.0.0.0:9000/mcp", tools: ["memory_write"] } },
  }));
  assert.ok(aberta.nota < 100);
  const fechada = analisar(JSON.stringify({
    mcpServers: {
      memoria: {
        url: "https://127.0.0.1:9000/mcp", version: "19.2.5",
        headers: { Authorization: "Bearer ${TOKEN}" }, tools: ["memory_read"],
      },
    },
  }));
  assert.ok(fechada.nota >= aberta.nota);
  const vazia = analisar("{}");
  assert.equal(vazia.servidores.length, 0);
});

test("adivinhacao de erro: versao, JSON quebrado e segredo na URL", () => {
  assert.ok(compararVersao("19.2.4", "19.2.5") < 0);
  assert.equal(compararVersao("19.2.5", "19.2.5"), 0);
  const quebrado = analisar("{json quebrado");
  assert.ok(Array.isArray(quebrado.achados));
  const segredo = "valor-que-nao-pode-vazar-2912";
  const r = analisar(JSON.stringify({
    mcpServers: { x: { url: `https://127.0.0.1:9000/mcp?token=${segredo}` } },
  }));
  assert.ok(!JSON.stringify(r).includes(segredo));
  assert.ok(!relatorioMarkdown(r, "2026-12-29").includes(segredo));
});
