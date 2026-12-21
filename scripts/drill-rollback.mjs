// Drill de rollback exercitado (ESP-10): monta o artefato real do
// GitHub Pages com a mesma lista de arquivos do pages.yml, sobe num
// servidor local descartável, injeta uma versão defeituosa, confirma
// que o health-check (o mesmo critério do uptime.yml: título
// esperado e security.txt 200) reprova, executa o rollback
// republicando o artefato anterior por troca atômica de ponteiro e
// mede o RTO em segundos, da detecção até a página saudável de novo.
// Uso: node scripts/drill-rollback.mjs
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const MARCADOR = "Memória Sem Chave";
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain", ".svg": "image/svg+xml", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".xml": "application/xml" };

function log(mensagem) {
  console.log(`[${new Date().toISOString()}] ${mensagem}`);
}

function montarSite(destino) {
  // Mesma montagem do passo "Montar site" do pages.yml.
  mkdirSync(join(destino, "public/.well-known"), { recursive: true });
  mkdirSync(join(destino, "public/icons"), { recursive: true });
  mkdirSync(join(destino, "public/screenshots"), { recursive: true });
  mkdirSync(join(destino, ".well-known"), { recursive: true });
  for (const arquivo of ["index.html", "sw.js", "sitemap.xml"]) cpSync(arquivo, join(destino, arquivo));
  cpSync("src", join(destino, "src"), { recursive: true });
  cpSync("public/manifest.webmanifest", join(destino, "public/manifest.webmanifest"));
  cpSync("public/robots.txt", join(destino, "public/robots.txt"));
  cpSync("public/.well-known/security.txt", join(destino, "public/.well-known/security.txt"));
  cpSync("public/.well-known/security.txt", join(destino, "security.txt"));
  cpSync("public/.well-known/security.txt", join(destino, ".well-known/security.txt"));
  writeFileSync(join(destino, ".nojekyll"), "");
}

const raiz = mkdtempSync(join(tmpdir(), "drill-rollback-"));
const anterior = join(raiz, "versao-anterior");
const defeituosa = join(raiz, "versao-defeituosa");
const atual = join(raiz, "atual");
montarSite(anterior);
cpSync(anterior, defeituosa, { recursive: true });
// Falha injetada: deploy que publica a página sem o título esperado,
// o defeito que o health-check horário existe para pegar.
const indiceDefeituoso = join(defeituosa, "index.html");
writeFileSync(indiceDefeituoso, readFileSync(indiceDefeituoso, "utf8").replaceAll(MARCADOR, "VERSAO DEFEITUOSA DO DRILL"));

function publicar(destino) {
  const temporario = join(raiz, "atual-novo");
  rmSync(temporario, { force: true });
  symlinkSync(destino, temporario);
  renameSync(temporario, atual); // troca atômica, como republicar o artefato anterior
}

const servidor = createServer((req, res) => {
  const caminho = normalize(join(atual, req.url === "/" ? "index.html" : req.url.split("?")[0]));
  if (!caminho.startsWith(atual) || !existsSync(caminho)) {
    res.writeHead(404).end("nao encontrado");
    return;
  }
  res.writeHead(200, { "content-type": TIPOS[extname(caminho)] || "application/octet-stream" });
  res.end(readFileSync(caminho));
});
await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${servidor.address().port}`;

async function saude() {
  try {
    const pagina = await fetch(`${base}/`);
    const corpo = await pagina.text();
    const seguranca = await fetch(`${base}/.well-known/security.txt`);
    return pagina.status === 200 && corpo.includes(MARCADOR) && seguranca.status === 200;
  } catch {
    return false;
  }
}

let resultado = 0;
try {
  const inicio = performance.now();
  publicar(anterior);
  if (!(await saude())) throw new Error("versao anterior nao ficou saudavel no deploy inicial");
  log("deploy da versao anterior: saudavel (titulo esperado e security.txt 200)");

  publicar(defeituosa);
  const deteccao = performance.now();
  if (await saude()) throw new Error("health-check NAO reprovou a versao defeituosa");
  log("falha injetada detectada: health-check reprovou a versao defeituosa");

  publicar(anterior); // rollback: republicar o artefato anterior
  let saudavel = false;
  while (performance.now() - deteccao < 30000) {
    if (await saude()) { saudavel = true; break; }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  if (!saudavel) throw new Error("rollback nao restaurou a saude em 30s");
  const rto = (performance.now() - deteccao) / 1000;
  const total = (performance.now() - inicio) / 1000;
  log("rollback concluido: pagina saudavel de novo");
  console.log(`RTO_SEGUNDOS: ${rto.toFixed(3)}`);
  console.log(`TEMPO_TOTAL_SEGUNDOS: ${total.toFixed(3)}`);
  console.log("RESULTADO: PASSA");
} catch (erro) {
  console.error(`RESULTADO: FALHA - ${erro.message}`);
  resultado = 1;
} finally {
  servidor.close();
  rmSync(raiz, { recursive: true, force: true });
}
process.exit(resultado);
