// Lint local sem dependencia: sintaxe de todo JavaScript versionado
// (node --check) e regras da casa que reprovam de verdade.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

function listar(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (["node_modules", ".git", "_site"].includes(e.name)) return [];
    const caminho = join(dir, e.name);
    return e.isDirectory() ? listar(caminho) : [caminho];
  });
}

let falhas = 0;
const arquivos = listar(".").filter((f) => /\.(js|mjs)$/.test(f));
for (const f of arquivos) {
  try {
    execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
  } catch (erro) {
    falhas += 1;
    console.log(`FALHA - sintaxe em ${f}: ${String(erro.stderr || erro).slice(0, 300)}`);
  }
  const conteudo = readFileSync(f, "utf8");
  const ehTeste = f.startsWith("tests/");
  if (!ehTeste && /\.innerHTML\s*[+]?=/.test(conteudo)) {
    falhas += 1;
    console.log(`FALHA - innerHTML com atribuicao em ${f}, renderizar com textContent`);
  }
  if (!ehTeste && f !== "scripts/lint.mjs" && /\bTODO\b|\bFIXME\b/.test(conteudo)) {
    falhas += 1;
    console.log(`FALHA - TODO ou FIXME sem dono e prazo em ${f}`);
  }
  if (conteudo.split("\n").length > 800) {
    falhas += 1;
    console.log(`FALHA - arquivo acima de 800 linhas: ${f}`);
  }
}
console.log(falhas
  ? `lint: ${falhas} falha(s) em ${arquivos.length} arquivos`
  : `lint: ${arquivos.length} arquivos JavaScript com sintaxe e regras da casa verdes`);
process.exit(falhas ? 1 : 0);
