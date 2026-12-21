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
