// Gate estatico: frescor da fonte, orcamento de peso, proibicoes e higiene.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { FONTE_CASO } from "../src/lib/auditor.js";

let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };

const vencimento = new Date(FONTE_CASO.verificadoEm + "T00:00:00Z");
vencimento.setUTCDate(vencimento.getUTCDate() + FONTE_CASO.validadeDias);
ok(new Date() <= vencimento, `frescor da fonte do caso valido ate ${vencimento.toISOString().slice(0, 10)}`);

const arquivosSite = ["index.html", "src/main.js", "src/styles.css", "src/lib/auditor.js"];
const peso = arquivosSite.reduce((s, f) => s + statSync(f).size, 0);
ok(peso <= 90000, `orcamento de peso do site: ${peso} de 90000 bytes`);

function listar(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (["node_modules", ".git"].includes(e.name) ? [] : listar(join(dir, e.name))) : [join(dir, e.name)]);
}
const textos = listar(".").filter((f) => /\.(md|html|js|mjs|css|json|yml|txt)$/.test(f) && !f.includes("screenshots") && !f.endsWith("check.mjs"));
for (const f of textos) {
  const conteudo = readFileSync(f, "utf8");
  if (conteudo.includes("\u2014")) { ok(false, `travessao em ${f}`); }
  if (/prompt[- ]escondido/i.test(conteudo)) { ok(false, `residuo de outro projeto em ${f}`); }
}
ok(true, "varredura de travessao e residuo concluida");
const main = readFileSync("src/main.js", "utf8");
ok(!main.includes("innerHTML"), "UI sem innerHTML");
ok(readFileSync("src/main.js", "utf8").split("\n").length <= 800, "UI abaixo de 800 linhas");
ok(readFileSync("index.html", "utf8").includes("connect-src 'none'"), "CSP sem conexao de rede");
const workflows = readdirSync(".github/workflows").filter((f) => f.endsWith(".yml"));
const lock = readFileSync(".github/workflows/actions.lock", "utf8");
let pinsOk = true;
for (const f of workflows) {
  const conteudo = readFileSync(join(".github/workflows", f), "utf8");
  for (const m of conteudo.matchAll(/uses:\s*([\w.-]+\/[\w./-]+)@([^\s#]+)/g)) {
    if (!/^[0-9a-f]{40}$/.test(m[2])) { pinsOk = false; console.log(`FALHA - action sem pin por SHA em ${f}: ${m[1]}@${m[2]}`); }
    const repoAction = m[1].split("/").slice(0, 2).join("/");
    if (!lock.includes(`${repoAction}@${m[2]}`)) { pinsOk = false; console.log(`FALHA - actions.lock sem ${repoAction}@${m[2]}`); }
  }
}
ok(pinsOk, "todas as actions fixadas por SHA e registradas no actions.lock");
ok(existeVisual(), "gate visual, baselines e matriz de larguras versionados");
function existeVisual() {
  try {
    const base = ["desktop", "tablet", "celular", "desktop-resultado", "tablet-resultado", "celular-resultado"];
    const matriz = ["320", "390", "430", "768", "1024", "1280", "1440", "1920", "paisagem-celular", "paisagem-tablet"];
    return base.every((n) => statSync(`tests/visual/baseline-${n}.png`).size > 0)
      && matriz.every((n) => statSync(`tests/visual/matriz/largura-${n}.png`).size > 0)
      && readFileSync("scripts/gate-visual.mjs", "utf8").includes("axe");
  } catch { return false; }
}
process.exit(falhas ? 1 : 0);
