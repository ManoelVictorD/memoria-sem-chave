import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const css = readFileSync("src/styles.css", "utf8");
const main = readFileSync("src/main.js", "utf8");

test("estados completos: vazio, carregando, erro, sucesso e desabilitado", () => {
  assert.match(html, /id="vazio"/);
  assert.match(main, /aria-busy/);
  assert.match(main, /erro de entrada/);
  assert.match(main, /auditoria concluída/);
  assert.match(main, /disabled = true/);
  assert.match(css, /:hover/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /:active/);
});

test("responsivo e toque minimo de 44px", () => {
  assert.match(css, /min-height:44px/);
  assert.match(css, /max-width:900px/);
  assert.match(css, /max-width:430px/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(html, /name="viewport"/);
});

test("identidade propria sem paleta proibida e sem travessao", () => {
  assert.ok(!css.includes("#0A1628") && !css.includes("#00D4B8") && !css.includes("#FFB020"));
  for (const f of ["index.html", "src/styles.css", "src/main.js", "src/lib/auditor.js"]) {
    assert.ok(!readFileSync(f, "utf8").includes("\u2014"), f);
  }
});

test("acessibilidade basica: rotulos, live region e pular para conteudo", () => {
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /class="pular"/);
  assert.match(html, /for="entrada"/);
  assert.match(html, /lang="pt-BR"/);
});

test("ESP-16 cores forcadas e ESP-20 runbook (resolucao 23/12/2026)", () => {
  assert.match(css, /@media \(forced-colors: active\)/);
  const bloco = css.slice(css.indexOf("@media (forced-colors: active)"));
  assert.ok(bloco.length > 700);
  for (const trecho of ["background: Canvas", "color: CanvasText",
    "color: LinkText", "background: ButtonFace", "color: GrayText",
    ":focus-visible", "outline: 3px solid Highlight",
    "forced-color-adjust: auto"]) {
    assert.ok(bloco.includes(trecho), trecho);
  }
  assert.ok(!css.includes("forced-color-adjust: none"));
  const rb = readFileSync("RUNBOOK.md", "utf8");
  for (const secao of ["## Escopo", "## Subida local", "## Publicação",
    "## Saúde e verificação", "## Incidente", "## Rollback",
    "## Contatos e papéis"]) {
    assert.ok(rb.includes(secao), secao);
  }
  assert.ok(!rb.includes("\u2014"));
  assert.ok(!rb.toLowerCase().includes("canarytoken"));
});
