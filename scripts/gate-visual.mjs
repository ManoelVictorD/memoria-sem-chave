// Gate visual executavel: console silencioso, axe, regressao visual
// pixel a pixel com baseline versionada e matriz de larguras.
// Uso: node scripts/gate-visual.mjs [--atualizar-baseline]
// Ferramentas em tools-visual/ (npm ci la dentro). O navegador vem de
// CHROMIUM_EXECUTABLE ou de google-chrome/chromium no PATH; nenhum
// navegador e baixado por este script.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireVisual = createRequire(join(raiz, "tools-visual", "package.json"));
const { chromium } = requireVisual("playwright-core");
const pixelmatch = requireVisual("pixelmatch").default;
const { PNG } = requireVisual("pngjs");
const caminhoAxe = requireVisual.resolve("axe-core/axe.min.js");

const atualizar = process.argv.includes("--atualizar-baseline");
const LIMITE_DIFF = 0.005; // 0,5 por cento dos pixels, no maximo

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
};

function servir() {
  return new Promise((resolve) => {
    const servidor = createServer((req, res) => {
      const caminho = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
      const relativo = normalize(caminho === "/" ? "index.html" : caminho.slice(1));
      if (relativo.startsWith("..")) { res.writeHead(403).end(); return; }
      try {
        const corpo = readFileSync(join(raiz, relativo));
        res.writeHead(200, { "content-type": TIPOS[extname(relativo)] || "application/octet-stream" });
        res.end(corpo);
      } catch {
        res.writeHead(404).end("nao encontrado");
      }
    });
    servidor.listen(0, "127.0.0.1", () => resolve({ servidor, porta: servidor.address().port }));
  });
}

function acharNavegador() {
  const candidatos = [
    process.env.CHROMIUM_EXECUTABLE,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const achado = candidatos.find((c) => existsSync(c));
  if (!achado) throw new Error("Chrome/Chromium nao encontrado: defina CHROMIUM_EXECUTABLE");
  return achado;
}

let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok" : "FALHA"} - ${msg}`); if (!cond) falhas += 1; };

const VIEWPORTS_AXE = [
  { nome: "desktop", width: 1440, height: 900 },
  { nome: "tablet", width: 768, height: 1024 },
  { nome: "celular", width: 390, height: 844 },
];

const MATRIZ = [
  { nome: "320", width: 320, height: 720 },
  { nome: "390", width: 390, height: 844 },
  { nome: "430", width: 430, height: 932 },
  { nome: "768", width: 768, height: 1024 },
  { nome: "1024", width: 1024, height: 768 },
  { nome: "1280", width: 1280, height: 800 },
  { nome: "1440", width: 1440, height: 900 },
  { nome: "1920", width: 1920, height: 1080 },
  { nome: "paisagem-celular", width: 844, height: 390 },
  { nome: "paisagem-tablet", width: 1180, height: 820 },
];

async function prepararPagina(navegador, viewport, errosConsole) {
  // bypassCSP so neste contexto de teste: permite injetar o axe e o
  // congelamento de movimento. A pagina publicada mantem a CSP rigida.
  const contexto = await navegador.newContext({ viewport, reducedMotion: "reduce", bypassCSP: true });
  const pagina = await contexto.newPage();
  pagina.on("console", (m) => { if (["error", "warning"].includes(m.type())) errosConsole.push(m.text()); });
  pagina.on("pageerror", (e) => errosConsole.push(String(e)));
  return { contexto, pagina };
}

async function congelarMovimento(pagina) {
  await pagina.addStyleTag({ content: "*{animation:none!important;transition:none!important;scroll-behavior:auto!important}" });
}

async function rodarAxe(pagina, rotulo) {
  await pagina.addScriptTag({ path: caminhoAxe });
  const resultado = await pagina.evaluate(async () => window.axe.run(document, { resultTypes: ["violations"] }));
  const graves = resultado.violations.filter((v) => ["critical", "serious"].includes(v.impact));
  const detalhe = graves.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nos)`).join("; ");
  ok(graves.length === 0, `axe ${rotulo}: 0 critical/serious${detalhe ? " - " + detalhe : ""} (total de violacoes: ${resultado.violations.length})`);
  return resultado.violations;
}

function compararVisual(nome, bufferAtual) {
  const caminhoBaseline = join(raiz, "tests", "visual", `baseline-${nome}.png`);
  const caminhoAtual = join(raiz, "tests", "visual", `atual-${nome}.png`);
  const caminhoDiff = join(raiz, "tests", "visual", `diff-${nome}.png`);
  if (atualizar || !existsSync(caminhoBaseline)) {
    writeFileSync(caminhoBaseline, bufferAtual);
    console.log(`ok - baseline visual ${nome} gravada (${bufferAtual.length} bytes)`);
    return;
  }
  const base = PNG.sync.read(readFileSync(caminhoBaseline));
  const atual = PNG.sync.read(bufferAtual);
  if (base.width !== atual.width || base.height !== atual.height) {
    writeFileSync(caminhoAtual, bufferAtual);
    ok(false, `regressao visual ${nome}: dimensao mudou de ${base.width}x${base.height} para ${atual.width}x${atual.height} (atual em tests/visual/atual-${nome}.png)`);
    return;
  }
  const diff = new PNG({ width: base.width, height: base.height });
  const diferentes = pixelmatch(base.data, atual.data, diff.data, base.width, base.height, { threshold: 0.2 });
  const fracao = diferentes / (base.width * base.height);
  if (fracao > LIMITE_DIFF) {
    writeFileSync(caminhoAtual, bufferAtual);
    writeFileSync(caminhoDiff, PNG.sync.write(diff));
  }
  ok(fracao <= LIMITE_DIFF, `regressao visual ${nome}: ${(fracao * 100).toFixed(3)}% dos pixels diferentes (limite 0,5%)`);
}

const { servidor, porta } = await servir();
const url = `http://127.0.0.1:${porta}/`;
const navegador = await chromium.launch({ executablePath: acharNavegador(), args: ["--no-sandbox"] });
try {
  // Axe + regressao visual + console nos tres viewports-chave, nos
  // estados inicial e com resultado de auditoria exibido.
  for (const vp of VIEWPORTS_AXE) {
    const erros = [];
    const { contexto, pagina } = await prepararPagina(navegador, vp, erros);
    await pagina.goto(url, { waitUntil: "networkidle" });
    await congelarMovimento(pagina);
    await rodarAxe(pagina, `${vp.nome} inicial`);
    compararVisual(vp.nome, await pagina.screenshot({ fullPage: true }));
    await pagina.click('[data-exemplo="vulneravel"]');
    await pagina.waitForSelector("#painel:not([hidden])");
    await rodarAxe(pagina, `${vp.nome} com resultado`);
    compararVisual(`${vp.nome}-resultado`, await pagina.screenshot({ fullPage: true }));
    ok(erros.length === 0, `console silencioso ${vp.nome}${erros.length ? ": " + erros.join(" | ") : ""}`);
    await contexto.close();
  }

  // Matriz de larguras A149: captura por largura, rolagem ate o fim,
  // zero rolagem horizontal, zero elemento estourando a largura e
  // alvos de toque de botoes com pelo menos 44 px de altura.
  mkdirSync(join(raiz, "tests", "visual", "matriz"), { recursive: true });
  for (const vp of MATRIZ) {
    const erros = [];
    const { contexto, pagina } = await prepararPagina(navegador, vp, erros);
    await pagina.goto(url, { waitUntil: "networkidle" });
    await congelarMovimento(pagina);
    await pagina.click('[data-exemplo="vulneravel"]');
    await pagina.waitForSelector("#painel:not([hidden])");
    const medida = await pagina.evaluate(async () => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 60));
      const largura = window.innerWidth;
      const estouros = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const caixa = el.getBoundingClientRect();
          return caixa.width > 0 && (caixa.right > largura + 1 || caixa.left < -1);
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
      const alvosBaixos = [...document.querySelectorAll("button, summary, .arquivo")]
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => el.textContent.trim().slice(0, 30));
      return {
        scrollWidth: document.documentElement.scrollWidth,
        largura,
        estouros,
        alvosBaixos,
        alturaPagina: document.documentElement.scrollHeight,
      };
    });
    ok(medida.scrollWidth <= medida.largura + 1, `matriz ${vp.nome} (${vp.width}x${vp.height}): sem rolagem horizontal (scrollWidth ${medida.scrollWidth} de ${medida.largura})`);
    ok(medida.estouros.length === 0, `matriz ${vp.nome}: nenhum elemento estoura a largura${medida.estouros.length ? " - " + medida.estouros.join(", ") : ""}`);
    ok(medida.alvosBaixos.length === 0, `matriz ${vp.nome}: alvos de toque com 44 px ou mais${medida.alvosBaixos.length ? " - " + medida.alvosBaixos.join(", ") : ""}`);
    ok(erros.length === 0, `matriz ${vp.nome}: console silencioso${erros.length ? ": " + erros.join(" | ") : ""}`);
    await pagina.evaluate(() => window.scrollTo(0, 0));
    await pagina.screenshot({ path: join(raiz, "tests", "visual", "matriz", `largura-${vp.nome}.png`), fullPage: true });
    await contexto.close();
  }
} finally {
  await navegador.close();
  servidor.close();
}

console.log(falhas ? `gate visual: ${falhas} falha(s)` : "gate visual: tudo verde (axe, regressao visual, matriz de larguras, console)");
process.exit(falhas ? 1 : 0);
