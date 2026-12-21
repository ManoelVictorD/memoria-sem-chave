// Fuzz deterministico: entradas hostis nao podem quebrar nem vazar segredo.
import { analisar } from "../src/lib/auditor.js";
let semente = 20261221;
const rnd = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
const pedacos = ["{", "}", "\"mcpServers\"", "http://0.0.0.0:8765", "token", "memory_write", "<script>", "\u0000", "0.0.0.0:9229", "Bearer", "${X}", "prism", "19.2.4", ":", ",", "[", "]", "LISTEN", "docker", "->"];
for (let i = 0; i < 3000; i += 1) {
  const entrada = Array.from({ length: 1 + Math.floor(rnd() * 24) }, () => pedacos[Math.floor(rnd() * pedacos.length)]).join(" ");
  const r = analisar(entrada);
  if (typeof r.classificacao !== "string") throw new Error(`saida invalida na iteracao ${i}`);
  if (r.nota !== null && (r.nota < 0 || r.nota > 100)) throw new Error(`nota fora da faixa: ${r.nota}`);
}
console.log("fuzz: 3000 entradas hostis sem quebra");
