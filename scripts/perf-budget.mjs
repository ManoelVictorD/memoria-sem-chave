// Orcamento de performance (baseline A86 e A149): mede o peso gzip
// real da pagina publicada e reprova acima do budget declarado.
// Sem build: o que se mede e o arquivo que o Pages entrega.
import { readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";

const BUDGET = {
  htmlGzip: 30 * 1024,
  jsGzip: 60 * 1024,
  cssGzip: 30 * 1024,
  totalGzip: 100 * 1024,
};

const grupos = {
  htmlGzip: ["index.html"],
  jsGzip: ["src/main.js", "src/lib/auditor.js"],
  cssGzip: ["src/styles.css"],
};

let total = 0;
let falhou = false;
for (const [nome, arquivos] of Object.entries(grupos)) {
  const medido = arquivos.reduce(
    (soma, f) => soma + gzipSync(readFileSync(f)).length, 0);
  total += medido;
  const teto = BUDGET[nome];
  const ok = medido <= teto;
  falhou = falhou || !ok;
  console.log(`${ok ? "ok" : "FALHA"} - performance budget ${nome}: ${medido} de ${teto} bytes gzip`);
}
const okTotal = total <= BUDGET.totalGzip;
falhou = falhou || !okTotal;
console.log(`${okTotal ? "ok" : "FALHA"} - performance budget totalGzip: ${total} de ${BUDGET.totalGzip} bytes gzip`);
for (const f of ["index.html", "src/main.js", "src/lib/auditor.js", "src/styles.css"]) {
  console.log(`info - ${f}: ${statSync(f).size} bytes brutos`);
}
if (falhou) process.exit(1);
console.log("performance budget aprovado: pagina leve o bastante para celular em rede movel lenta.");
