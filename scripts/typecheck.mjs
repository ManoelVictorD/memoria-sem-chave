// Contrato de tipos do nucleo, executavel e sem dependencia: importa
// o auditor real e confere o tipo de cada campo da saida nos casos
// conhecidos, incluindo entrada hostil. Campo fora do tipo reprova.
import { analisar, compararVersao, FONTE_CASO, relatorioMarkdown } from "../src/lib/auditor.js";

let falhas = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "ok" : "FALHA"} - ${msg}`);
  if (!cond) falhas += 1;
};
const ehTexto = (v) => typeof v === "string";
const ehNumero = (v) => typeof v === "number" && Number.isFinite(v);

ok(ehTexto(FONTE_CASO.cve) && ehTexto(FONTE_CASO.versaoCorrigida)
  && ehNumero(FONTE_CASO.severidadePublicada), "FONTE_CASO com tipos declarados");
ok(compararVersao("19.2.4", "19.2.5") < 0 && compararVersao("19.2.5", "19.2.5") === 0,
  "compararVersao devolve numero com sinal correto");

const casos = [
  JSON.stringify({ mcpServers: { ponte: { url: "http://0.0.0.0:8765/mcp", version: "19.2.4" } } }),
  JSON.stringify({ mcpServers: { local: { command: "servidor-memoria", args: ["--stdio"] } } }),
  "tcp LISTEN 0 4096 0.0.0.0:8765 0.0.0.0:* users:((\"ponte\",pid=1,fd=2))",
  "",
  "{json quebrado",
  JSON.stringify({ mcpServers: { x: { url: 42, version: null, headers: "nao" } } }),
];

for (const [indice, entrada] of casos.entries()) {
  const r = analisar(entrada);
  ok(r !== null && typeof r === "object", `caso ${indice}: resultado e objeto`);
  ok(Array.isArray(r.achados) && Array.isArray(r.servidores),
    `caso ${indice}: achados e servidores sao listas`);
  ok((ehNumero(r.nota) && r.nota >= 0 && r.nota <= 100)
    || (r.nota === null && ehTexto(r.erro)),
  `caso ${indice}: nota numerica entre 0 e 100 ou nula com erro textual (${r.nota})`);
  ok(r.achados.every((a) => ehTexto(a.codigo) && ehTexto(a.severidade)
    && ehTexto(a.titulo) && ehTexto(a.detalhe)),
  `caso ${indice}: cada achado tem codigo, severidade, titulo e detalhe textuais`);
  ok(r.servidores.every((s) => ehTexto(s.nome)),
    `caso ${indice}: cada servidor inventariado tem nome textual`);
  const md = relatorioMarkdown(r, "2026-12-21");
  ok(ehTexto(md) && md.length > 0, `caso ${indice}: relatorio Markdown textual`);
}

console.log(falhas ? `typecheck: ${falhas} falha(s) de contrato` : "typecheck: contrato de tipos do nucleo verde");
process.exit(falhas ? 1 : 0);
