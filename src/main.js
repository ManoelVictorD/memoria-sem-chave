import { analisar, relatorioMarkdown } from "./lib/auditor.js";

const EXEMPLOS = {
  vulneravel: JSON.stringify({
    mcpServers: {
      "ponte-memoria": {
        url: "http://0.0.0.0:8765/mcp", transport: "http", version: "19.2.4",
        command: "prism-coder-bridge", cors: "*",
        tools: ["memory_read", "memory_write", "memory_delete"],
      },
      "arquivos": { command: "bash", args: ["-c", "mcp-arquivos --port=9229"] },
    },
  }, null, 2),
  seguro: JSON.stringify({
    mcpServers: {
      "memoria": {
        url: "https://127.0.0.1:8765/mcp", transport: "http", version: "19.2.5",
        headers: { Authorization: "Bearer ${MEMORIA_TOKEN}" },
        tools: ["memory_read"],
      },
      "arquivos": { command: "mcp-arquivos", args: ["--somente-leitura", "/projeto"] },
    },
  }, null, 2),
  inventario: [
    "tcp LISTEN 0 4096 0.0.0.0:8765 0.0.0.0:* users:((\"ponte-agente\",pid=4210,fd=9))",
    "tcp LISTEN 0 4096 127.0.0.1:9229 0.0.0.0:* users:((\"node\",pid=4301,fd=12))",
    "a1b2c3d4e5f6  agente/memoria:latest  \"/ponte\"  2 hours ago  Up 2 hours  0.0.0.0:9000->9000/tcp  ponte-memoria",
    "tcp LISTEN 0 4096 127.0.0.1:5432 0.0.0.0:* users:((\"postgres\",pid=900,fd=5))",
  ].join("\n"),
};

const $ = (id) => document.getElementById(id);
const entrada = $("entrada"), estado = $("estado"), resultado = $("resultado");
let ultimoRelatorio = "";

function definirEstado(classe, textoEstado) {
  estado.className = `estado ${classe}`.trim();
  estado.textContent = textoEstado;
}

function elemento(tag, classe, textoConteudo) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (textoConteudo !== undefined) el.textContent = textoConteudo;
  return el;
}

function renderizar(r) {
  $("vazio").hidden = true;
  $("painel").hidden = false;
  $("nota-numero").textContent = String(r.nota);
  $("classificacao").textContent = r.classificacao;
  $("resumo").textContent = `${r.servidores.length} servidor(es) e ${r.endpoints.length} endpoint(s) inventariados, ${r.achados.length} achado(s). Segredos detectados nunca são exibidos.`;
  const barra = $("barra-preenchida");
  barra.style.width = `${r.nota}%`;
  barra.className = r.nota < 40 ? "baixa" : "";

  const inventario = $("inventario");
  inventario.replaceChildren();
  for (const s of r.servidores) {
    inventario.append(elemento("li", "", `${s.nome} · ${s.transporte}${s.url ? ` · ${s.url}` : ""}${s.comandoBase ? ` · comando ${s.comandoBase}` : ""} · autenticação ${s.temAuth ? "presente" : "ausente"} · versão ${s.versao || "não publicada"}`));
  }
  for (const e of r.endpoints) {
    inventario.append(elemento("li", "", `${e.processo || "processo não nomeado"} · ${e.bind}:${e.porta} · ${e.origem}`));
  }
  if (!inventario.children.length) inventario.append(elemento("li", "", "Nenhum item inventariado."));

  const achados = $("achados");
  achados.replaceChildren();
  if (!r.achados.length) {
    const li = elemento("li", "baixo");
    li.append(elemento("p", "etiqueta", "Sem achados pelas regras M01 a M15"),
      elemento("p", "", "Isso não prova ausência de falha: prova que a configuração colada não exibiu os sinais auditados. Mantenha versao e inventário atualizados."));
    achados.append(li);
  }
  for (const a of r.achados) {
    const li = elemento("li", a.severidade);
    li.append(
      elemento("p", "etiqueta", `${a.codigo} · ${{ critico: "crítico", alto: "alto", medio: "médio", baixo: "baixo" }[a.severidade]} · ${a.servidor}`),
      elemento("p", "", a.titulo),
      elemento("p", "", a.detalhe),
      elemento("p", "", `Correção: ${a.correcao}`),
    );
    li.children[1].style.fontWeight = "700";
    achados.append(li);
  }

  const roteiro = $("roteiro");
  roteiro.replaceChildren();
  const atualizarProgresso = () => {
    const caixas = [...roteiro.querySelectorAll("input")];
    const feitos = caixas.filter((c) => c.checked).length;
    $("progresso").textContent = `Progresso do roteiro: ${feitos} de ${caixas.length} passos concluídos.`;
  };
  r.roteiro.forEach((passo, i) => {
    const li = elemento("li");
    const rotulo = elemento("label");
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.setAttribute("aria-label", `Passo ${i + 1}: ${passo}`);
    caixa.addEventListener("change", () => { li.className = caixa.checked ? "feito" : ""; atualizarProgresso(); });
    rotulo.append(caixa, elemento("span", "", passo));
    li.append(rotulo);
    roteiro.append(li);
  });
  atualizarProgresso();
  ultimoRelatorio = relatorioMarkdown(r, new Date().toISOString().slice(0, 10));
}

function auditar() {
  resultado.setAttribute("aria-busy", "true");
  definirEstado("", "Estado: auditando localmente, sem rede e sem tocar na ponte.");
  $("analisar").disabled = true;
  setTimeout(() => {
    try {
      const r = analisar(entrada.value);
      if (r.erro) {
        definirEstado("erro", `Estado: erro de entrada. ${r.erro}`);
        $("painel").hidden = true;
        $("vazio").hidden = false;
      } else {
        renderizar(r);
        definirEstado("sucesso", `Estado: auditoria concluída com nota ${r.nota}/100 (${r.classificacao}). Relatório pronto para baixar ou copiar.`);
      }
    } finally {
      resultado.setAttribute("aria-busy", "false");
      $("analisar").disabled = false;
    }
  }, 30);
}

$("analisar").addEventListener("click", auditar);
$("limpar").addEventListener("click", () => {
  entrada.value = "";
  $("painel").hidden = true;
  $("vazio").hidden = false;
  ultimoRelatorio = "";
  definirEstado("", "Estado: aguardando entrada. Nenhum dado foi enviado a lugar algum.");
  entrada.focus();
});
document.querySelectorAll("[data-exemplo]").forEach((botao) => {
  botao.addEventListener("click", () => {
    entrada.value = EXEMPLOS[botao.dataset.exemplo] || "";
    auditar();
  });
});
$("arquivo").addEventListener("change", async (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;
  if (arquivo.size > 1024 * 1024) { definirEstado("erro", "Estado: arquivo maior que 1 MB recusado por segurança."); return; }
  entrada.value = await arquivo.text();
  auditar();
});
$("baixar").addEventListener("click", () => {
  if (!ultimoRelatorio) return;
  const url = URL.createObjectURL(new Blob([ultimoRelatorio], { type: "text/markdown" }));
  const a = document.createElement("a");
  a.href = url; a.download = "memoria-sem-chave-relatorio.md"; a.click();
  URL.revokeObjectURL(url);
});
$("copiar").addEventListener("click", async () => {
  if (!ultimoRelatorio) return;
  try {
    await navigator.clipboard.writeText(ultimoRelatorio);
    definirEstado("sucesso", "Estado: relatório copiado. Confira antes de compartilhar: ele não contém segredos, mas descreve a sua exposição.");
  } catch {
    definirEstado("erro", "Estado: o navegador recusou a cópia. Use o botão de baixar o relatório.");
  }
});

const exemploInicial = new URLSearchParams(location.search).get("exemplo");
if (exemploInicial && EXEMPLOS[exemploInicial]) {
  entrada.value = EXEMPLOS[exemploInicial];
  auditar();
}

// PWA instalável: registra o service worker da casca. Sem suporte ou
// fora de contexto seguro, a ferramenta abre igual, sem rede.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js")
    .catch(() => undefined); // sem service worker a auditoria abre igual, só sem a casca offline
}
