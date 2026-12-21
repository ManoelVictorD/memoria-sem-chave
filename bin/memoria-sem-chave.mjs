#!/usr/bin/env node
// CLI local: le configuração MCP ou inventário de portas de arquivo ou da
// entrada padrão. Nenhuma rede, nenhuma exploração, segredo nunca impresso.
// Codigos de saída: 0 sem achado crítico/alto, 1 achado alto, 2 crítico,
// 3 erro de uso ou de entrada.
import { readFileSync } from "node:fs";
import { analisar, relatorioMarkdown } from "../src/lib/auditor.js";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log([
    "Uso: memória-sem-chave [arquivo] [--json] [--md] [--nota-mínima N]",
    "",
    "Sem arquivo, le da entrada padrão. Aceita JSON com mcpServers/servers",
    "e linhas de ss, netstat ou docker ps.",
    "Saida: 0 ok, 1 achado alto, 2 achado crítico, 3 erro de entrada.",
  ].join("\n"));
  process.exit(0);
}
const formatoJson = args.includes("--json");
const formatoMd = args.includes("--md");
const idxNota = args.indexOf("--nota-mínima");
const notaMinima = idxNota >= 0 ? Number(args[idxNota + 1]) : null;
const arquivo = args.find((a) => !a.startsWith("--") && a !== String(notaMinima));

let entrada = "";
try {
  entrada = arquivo ? readFileSync(arquivo, "utf8") : readFileSync(0, "utf8");
} catch (erro) {
  console.error(`Erro ao ler a entrada: ${erro.message}`);
  process.exit(3);
}
if (entrada.length > 1024 * 1024) {
  console.error("Entrada maior que 1 MB recusada por segurança.");
  process.exit(3);
}
const r = analisar(entrada);
if (r.erro) {
  console.error(r.erro);
  process.exit(3);
}
if (formatoJson) {
  console.log(JSON.stringify({
    nota: r.nota, classificacao: r.classificacao, formato: r.formato,
    servidores: r.servidores.map((s) => ({
      nome: s.nome, transporte: s.transporte, url: s.url, comando: s.comandoBase,
      autenticação: s.temAuth, versao: s.versao,
    })),
    endpoints: r.endpoints, achados: r.achados, roteiro: r.roteiro,
  }, null, 2));
} else if (formatoMd) {
  process.stdout.write(relatorioMarkdown(r, new Date().toISOString().slice(0, 10)));
} else {
  console.log(`Nota ${r.nota}/100 (${r.classificacao})`);
  console.log(`Inventário: ${r.servidores.length} servidor(es), ${r.endpoints.length} endpoint(s), ${r.achados.length} achado(s).`);
  for (const a of r.achados) console.log(`[${a.severidade}] ${a.codigo} ${a.titulo} (${a.servidor})`);
  console.log("\nRoteiro:");
  r.roteiro.forEach((p, i) => console.log(`${i + 1}. ${p}`));
}
if (notaMinima !== null && Number.isFinite(notaMinima) && r.nota < notaMinima) process.exit(2);
if (r.achados.some((a) => a.severidade === "critico")) process.exit(2);
if (r.achados.some((a) => a.severidade === "alto")) process.exit(1);
process.exit(0);
