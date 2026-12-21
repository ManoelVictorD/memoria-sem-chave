import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analisar, compararVersao, relatorioMarkdown, parseInventarioTexto, hostLocal } from "../src/lib/auditor.js";

const codigos = (r) => r.achados.map((a) => a.codigo);

test("ponte aberta do exemplo gera criticos M01 M02 M03 M07 e nota zero", () => {
  const r = analisar(readFileSync("examples/ponte-aberta.json", "utf8"));
  for (const c of ["M01", "M02", "M03", "M07", "M06", "M08"]) assert.ok(codigos(r).includes(c), c);
  assert.equal(r.nota, 0);
  assert.equal(r.classificacao, "exposição crítica");
});

test("exemplo bem fechado nao gera achado e nota 100", () => {
  const r = analisar(readFileSync("examples/bem-fechado.json", "utf8"));
  assert.deepEqual(r.achados, []);
  assert.equal(r.nota, 100);
});

test("inventario de portas detecta publicacao em todas as interfaces", () => {
  const r = analisar(readFileSync("examples/inventario.txt", "utf8"));
  assert.equal(r.endpoints.length, 3);
  assert.equal(codigos(r).filter((c) => c === "M10").length, 2);
});

test("segredo literal nunca aparece no relatorio nem nos achados", () => {
  const segredo = "segredo-super-longo-1234567890";
  const r = analisar(JSON.stringify({ mcpServers: { m: { url: "https://127.0.0.1:9000/mcp", version: "1.0.0", env: { API_TOKEN: segredo } } } }));
  assert.ok(codigos(r).includes("M05"));
  assert.ok(!JSON.stringify(r).includes(segredo));
  assert.ok(!relatorioMarkdown(r, "2026-12-21").includes(segredo));
});

test("referencia a variavel de ambiente nao e segredo literal", () => {
  const r = analisar(JSON.stringify({ mcpServers: { m: { url: "https://127.0.0.1:9000/mcp", version: "1.0.0", headers: { Authorization: "Bearer ${TOKEN}" } } } }));
  assert.ok(!codigos(r).includes("M05"));
  assert.equal(r.servidores[0].temAuth, true);
});

test("credencial curta gera M13 e segredo em URL gera M04", () => {
  const r = analisar(JSON.stringify({ mcpServers: { m: { url: "https://exemplo.invalid/mcp?token=abc", version: "2.0.0", env: { SENHA: "curta" } } } }));
  assert.ok(codigos(r).includes("M13"));
  assert.ok(codigos(r).includes("M04"));
  assert.ok(!JSON.stringify(r).includes("token=abc"));
});

test("ponte local sem autenticacao e medio, nao critico", () => {
  const r = analisar(JSON.stringify({ mcpServers: { m: { url: "http://127.0.0.1:8765/mcp", version: "19.2.5" } } }));
  const m15 = r.achados.find((a) => a.codigo === "M15");
  assert.equal(m15.severidade, "medio");
  assert.ok(!codigos(r).includes("M01"));
});

test("versao corrigida nao gera M03 e comparacao de versao e numerica", () => {
  assert.equal(compararVersao("19.2.10", "19.2.5"), 1);
  assert.equal(compararVersao("19.2.4", "19.2.5"), -1);
  assert.equal(compararVersao("19.2.5", "19.2.5"), 0);
  const r = analisar(JSON.stringify({ mcpServers: { prism: { command: "prism-coder", version: "19.2.5" } } }));
  assert.ok(!codigos(r).includes("M03"));
});

test("memoria somente leitura sem autenticacao gera M07 alto", () => {
  const r = analisar(JSON.stringify({ mcpServers: { m: { url: "https://192.168.0.10:9000/mcp", version: "1.0.0", tools: ["memory_read"] } } }));
  assert.equal(r.achados.find((a) => a.codigo === "M07").severidade, "alto");
});

test("shell, inspector e versao ausente geram M11 M09 M12", () => {
  const r = analisar(JSON.stringify({ mcpServers: {
    a: { command: "bash", args: ["-c", "mcp --inspect=9229"] },
    b: { url: "https://127.0.0.1:9001/mcp", headers: { Authorization: "Bearer ${T}" } },
  } }));
  for (const c of ["M11", "M09", "M12"]) assert.ok(codigos(r).includes(c), c);
});

test("entrada vazia, JSON sem servidor e texto estranho dao erro claro", () => {
  assert.match(analisar("").erro, /vazia/);
  assert.match(analisar("{}").erro, /nenhum servidor/);
  assert.match(analisar("ola mundo").erro, /Não reconheci/);
});

test("formato servers em lista e servidor unico sao aceitos", () => {
  assert.equal(analisar(JSON.stringify({ servers: [{ name: "x", command: "mcp-x" }] })).servidores[0].nome, "x");
  assert.equal(analisar(JSON.stringify({ command: "mcp-y" })).servidores[0].comandoBase, "mcp-y");
});

test("inventario ignora linha sem escuta e reconhece docker local", () => {
  const eps = parseInventarioTexto("linha qualquer\nabc img \"/x\" Up 127.0.0.1:8080->80/tcp nome");
  assert.equal(eps.length, 1);
  assert.equal(eps[0].bind, "127.0.0.1");
  assert.equal(hostLocal("localhost"), true);
  assert.equal(hostLocal("192.168.0.1"), false);
});

test("relatorio traz fonte datada, roteiro e limite honesto", () => {
  const r = analisar(readFileSync("examples/ponte-aberta.json", "utf8"));
  const md = relatorioMarkdown(r, "2026-12-21");
  assert.match(md, /CVE-2026-97392/);
  assert.match(md, /Roteiro de correção/);
  assert.match(md, /nenhum pedido foi feito/);
});

test("adversarial: nome com HTML nao quebra e nao vira marcacao no relatorio", () => {
  const r = analisar(JSON.stringify({ mcpServers: { "<script>alert(1)</script>": { command: "mcp-x" } } }));
  assert.equal(r.servidores[0].nome, "<script>alert(1)</script>");
  const main = readFileSync("src/main.js", "utf8");
  assert.ok(!main.includes("innerHTML"), "UI nao pode usar innerHTML");
  assert.ok(!main.includes("eval("));
});

test("codigo nao faz rede nem processo filho", () => {
  for (const f of ["src/lib/auditor.js", "src/main.js"]) {
    const codigo = readFileSync(f, "utf8");
    assert.ok(!/fetch\(|XMLHttpRequest|WebSocket|child_process|execSync|spawn\(/.test(codigo), f);
  }
  const html = readFileSync("index.html", "utf8");
  assert.match(html, /connect-src 'none'/);
});
