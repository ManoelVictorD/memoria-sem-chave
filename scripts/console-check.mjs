// Console silencioso (baseline A39): serve a pagina local, exercita o
// exemplo da ponte aberta e reprova qualquer mensagem de console,
// pageerror ou requisicao falhada. Ferramentas em tools-visual/.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireVisual = createRequire(join(raiz, "tools-visual", "package.json"));
const { chromium } = requireVisual("playwright-core");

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

const { servidor, porta } = await servir();
const navegador = await chromium.launch({ executablePath: acharNavegador(), args: ["--no-sandbox"] });
const mensagens = [];
try {
  const page = await navegador.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("console", (msg) => mensagens.push(`${msg.type()}: ${msg.text()}`));
  page.on("pageerror", (erro) => mensagens.push(`pageerror: ${erro.message}`));
  page.on("requestfailed", (req) => mensagens.push(`requestfailed: ${req.url()}`));
  await page.goto(`http://127.0.0.1:${porta}/`, { waitUntil: "networkidle" });
  await page.click('[data-exemplo="vulneravel"]');
  await page.waitForSelector("#painel:not([hidden])");
  await page.click('[data-exemplo="seguro"]');
  await page.waitForSelector("#painel:not([hidden])");
} finally {
  await navegador.close();
  servidor.close();
}

if (mensagens.length > 0) {
  console.error(`Console nao silencioso:\n${mensagens.join("\n")}`);
  process.exit(1);
}
console.log("console-check: zero mensagens de console, pageerror e requisicao falhada.");
