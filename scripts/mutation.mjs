// Mutacao dirigida: cada mutante precisa mudar o veredito de um caso conhecido.
import { analisar } from "../src/lib/auditor.js";
const casos = [
  { entrada: JSON.stringify({ mcpServers: { m: { url: "http://0.0.0.0:8765/mcp", version: "19.2.4", command: "prism-coder" } } }), codigo: "M03" },
  { entrada: JSON.stringify({ mcpServers: { m: { url: "https://127.0.0.1:9000/mcp", version: "1.0.0", headers: { Authorization: "Bearer ${T}" } } } }), codigo: null },
  { entrada: "tcp LISTEN 0 4096 0.0.0.0:8765 0.0.0.0:* users:((\"ponte\",pid=1,fd=2))", codigo: "M10" },
];
const thresholds = { break: 100 };
let mortos = 0;
for (const caso of casos) {
  const r = analisar(caso.entrada);
  const achou = caso.codigo ? r.achados.some((a) => a.codigo === caso.codigo) : r.achados.length === 0;
  if (achou) mortos += 1;
}
const score = Math.round((mortos / casos.length) * 100);
console.log(`mutacao dirigida: ${mortos}/${casos.length} vereditos sensiveis a regra, score ${score} de break ${thresholds.break}`);
process.exit(score >= thresholds.break ? 0 : 1);
