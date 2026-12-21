// Memória Sem Chave: núcleo de auditoria local de pontes e servidores MCP.
// Nenhuma rede, nenhum processo filho, nenhuma exploração: só leitura da
// configuração e do inventário que a pessoa cola ou aponta. Segredos sao
// detectados pela presenca e pelo tamanho, nunca copiados para a saída.

export const FONTE_CASO = {
  cve: "CVE-2026-97392",
  produto: "Prism Coder, ponte HTTP antes da versao 19.2.5",
  publicadoEm: "2026-12-18",
  severidadePublicada: 9.4,
  versaoCorrigida: "19.2.5",
  verificadoEm: "2026-12-21",
  validadeDias: 30,
  nota: "Fato conforme análise de mercado de 19/12/2026 do programa; confira o aviso original do fornecedor antes de agir.",
};

const PESOS = { critico: 25, alto: 12, medio: 6, baixo: 2 };
const CHAVE_SEGREDO = /(token|secret|senha|password|api[-_]?key|authorization|auth)/i;
const FERRAMENTA_MEMORIA_GRAVA = /(memory|memória).*(write|update|delete|store|save|grava|atualiza|apaga)|(write|update|delete).*(memory|memória)/i;
const FERRAMENTA_MEMORIA = /(memory|memória)/i;

export function compararVersao(a, b) {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

function texto(v) { return typeof v === "string" ? v : ""; }
function lista(v) { return Array.isArray(v) ? v : []; }
function objeto(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }

function valorLiteral(v) {
  const s = texto(v).trim();
  if (!s) return false;
  if (/^\$\{[^}]+\}$/.test(s) || /^\$[A-Z_][A-Z0-9_]*$/.test(s)) return false;
  if (/^(env|vault|keychain|secret):/i.test(s)) return false;
  return true;
}

function analisarUrl(bruta) {
  try {
    const u = new URL(bruta);
    const paramsSegredo = [...u.searchParams.keys()].filter((k) => CHAVE_SEGREDO.test(k));
    return {
      valida: true, protocolo: u.protocol.replace(":", ""), host: u.hostname,
      porta: u.port ? Number(u.port) : (u.protocol === "https:" ? 443 : 80),
      paramsSegredo, temCredencialEmbutida: Boolean(u.username || u.password),
    };
  } catch { return { valida: false, protocolo: "", host: "", porta: null, paramsSegredo: [], temCredencialEmbutida: false }; }
}

export function hostLocal(host) {
  const h = texto(host).toLowerCase().replace(/^\[|\]$/g, "");
  return h === "localhost" || h === "127.0.0.1" || h === "::1" || h.endsWith(".localhost");
}
export function hostTodasInterfaces(host) {
  const h = texto(host).toLowerCase().replace(/^\[|\]$/g, "");
  return h === "0.0.0.0" || h === "::" || h === "*";
}

function extrairServidoresJson(raiz) {
  const r = objeto(raiz);
  const candidatos = [r.mcpServers, r.servers, objeto(r.mcp).servers, objeto(r.mcpServers).servers];
  for (const c of candidatos) {
    if (c && typeof c === "object" && !Array.isArray(c)) {
      return Object.entries(c).map(([nome, cfg]) => ({ nome, cfg: objeto(cfg) }));
    }
    if (Array.isArray(c)) return c.map((cfg, i) => ({ nome: texto(objeto(cfg).name) || `servidor-${i + 1}`, cfg: objeto(cfg) }));
  }
  if (Array.isArray(raiz)) return raiz.map((cfg, i) => ({ nome: texto(objeto(cfg).name) || `servidor-${i + 1}`, cfg: objeto(cfg) }));
  if (r.command || r.url || r.transport) return [{ nome: texto(r.name) || "servidor", cfg: r }];
  return [];
}

export function normalizarServidor(nome, cfgBruto) {
  const cfg = objeto(cfgBruto);
  const urlBruta = texto(cfg.url) || texto(cfg.endpoint) || texto(cfg.href);
  const url = urlBruta ? analisarUrl(urlBruta) : null;
  const comando = texto(cfg.command) || texto(cfg.cmd);
  const args = lista(cfg.args).map(texto);
  const env = objeto(cfg.env);
  const headers = objeto(cfg.headers);
  const transporteBruto = texto(cfg.transport) || texto(cfg.type);
  const transporte = transporteBruto
    ? transporteBruto.toLowerCase()
    : (url ? (url.protocolo === "ws" || url.protocolo === "wss" ? "websocket" : "http") : "stdio");
  const bind = texto(cfg.host) || texto(cfg.bind) || texto(cfg.listen) ||
    (args.find((a) => /^(--host|--bind)=/.test(a)) || "").split("=")[1] || "";
  const portaArg = (args.find((a) => /^--port=/.test(a)) || "").split("=")[1];
  const chavesEnv = Object.keys(env);
  const chavesHeader = Object.keys(headers);
  const segredosLiterais = [
    ...Object.entries(env).filter(([k, v]) => CHAVE_SEGREDO.test(k) && valorLiteral(v)).map(([k, v]) => ({ origem: `env ${k}`, tamanho: texto(v).length })),
    ...Object.entries(headers).filter(([k, v]) => CHAVE_SEGREDO.test(k) && valorLiteral(texto(v).replace(/^Bearer\s+/i, ""))).map(([k, v]) => ({ origem: `header ${k}`, tamanho: texto(v).replace(/^Bearer\s+/i, "").length })),
  ];
  const temAuth = Boolean(
    chavesHeader.some((k) => CHAVE_SEGREDO.test(k)) ||
    chavesEnv.some((k) => CHAVE_SEGREDO.test(k)) ||
    cfg.auth || cfg.token || cfg.apiKey || cfg.authorization ||
    args.some((a) => /--(token|auth|api-key)/.test(a)) ||
    (url && (url.paramsSegredo.length > 0 || url.temCredencialEmbutida)),
  );
  const ferramentas = [...lista(cfg.tools), ...lista(cfg.ferramentas)].map((t) => texto(objeto(t).name) || texto(t)).filter(Boolean);
  const versao = texto(cfg.version) || texto(cfg.versao) ||
    (args.join(" ").match(/\b(\d+\.\d+\.\d+)\b/) || [])[1] || "";
  const cors = texto(cfg.cors) || texto(objeto(cfg.cors).origin) || texto(headers["Access-Control-Allow-Origin"]);
  return {
    nome: texto(nome) || "servidor", transporte,
    url: url && url.valida ? `${url.protocolo}://${url.host}${url.porta ? `:${url.porta}` : ""}` : "",
    protocolo: url ? url.protocolo : "", host: url ? url.host : bind,
    porta: url ? url.porta : (portaArg ? Number(portaArg) : (Number(cfg.port) || null)),
    bind, comandoBase: comando ? comando.split(/[\\/]/).pop() : "",
    argsSemSegredo: args.filter((a) => !CHAVE_SEGREDO.test(a)),
    chavesEnv, temAuth, segredosLiterais,
    paramsSegredoUrl: url ? url.paramsSegredo : [],
    credencialEmbutidaUrl: url ? url.temCredencialEmbutida : false,
    ferramentas, versao: versao || null, cors,
    depuracao: args.some((a) => /--inspect|--debug/.test(a)) || [9229, 9230].includes(Number(cfg.port)),
    shell: /^(sh|bash|zsh|cmd|powershell|pwsh)(\.exe)?$/i.test(comando.split(/[\\/]/).pop() || ""),
    rede: transporte !== "stdio",
  };
}

export function parseInventarioTexto(textoBruto) {
  const endpoints = [];
  for (const linha of texto(textoBruto).split(/\r?\n/)) {
    const docker = linha.match(/(0\.0\.0\.0|\[::\]|127\.0\.0\.1):(\d{2,5})->(\d{2,5})\/(tcp|udp)/);
    if (docker) {
      endpoints.push({ origem: "docker", bind: docker[1].replace(/^\[|\]$/g, ""), porta: Number(docker[2]), portaInterna: Number(docker[3]), processo: (linha.trim().split(/\s{2,}/).pop() || "").slice(0, 40) });
      continue;
    }
    const ss = linha.match(/\b(0\.0\.0\.0|\[::\]|127\.0\.0\.1|\[::1\]):(\d{2,5})\b/);
    if (ss && /(LISTEN|tcp)/i.test(linha)) {
      const proc = (linha.match(/users:\(\("([^"]+)"/) || [])[1] || "";
      endpoints.push({ origem: "escuta local", bind: ss[1].replace(/^\[|\]$/g, ""), porta: Number(ss[2]), portaInterna: null, processo: proc.slice(0, 40) });
    }
  }
  return endpoints;
}

function achado(codigo, severidade, servidor, titulo, detalhe, correcao) {
  return { codigo, severidade, servidor, titulo, detalhe, correcao };
}

export function auditarServidor(s) {
  const out = [];
  const nome = s.nome;
  const produtoPrism = /prism/i.test(`${s.nome} ${s.comandoBase} ${s.argsSemSegredo.join(" ")}`);
  if (produtoPrism && s.versao && compararVersao(s.versao, FONTE_CASO.versaoCorrigida) < 0) {
    out.push(achado("M03", "critico", nome, "Versão vulnerável conhecida da ponte",
      `Versão declarada ${s.versao}, anterior a ${FONTE_CASO.versaoCorrigida} (${FONTE_CASO.cve}, publicado em ${FONTE_CASO.publicadoEm}).`,
      `Atualize para ${FONTE_CASO.versaoCorrigida} ou superior e rotacione qualquer token que a ponte conhecia.`));
  }
  if (s.rede && !s.temAuth) {
    const local = hostLocal(s.host) || hostLocal(s.bind);
    out.push(achado(local ? "M15" : "M01", local ? "medio" : "critico", nome,
      local ? "Ponte local sem autenticação" : "Ponte de rede sem autenticação",
      local
        ? "Mesmo em localhost, outro processo ou uma pagina com rebind de DNS pode alcançar a ponte se ela não pede credencial."
        : "Quem alcança a porta alcança o servidor: não há credencial configurada na ponte.",
      "Exija token ou OAuth na ponte, com credencial fora do arquivo de configuração, e recuse pedido sem credencial."));
  }
  if (hostTodasInterfaces(s.bind) || hostTodasInterfaces(s.host)) {
    out.push(achado("M02", s.temAuth ? "alto" : "critico", nome, "Escuta em todas as interfaces",
      "O bind 0.0.0.0 ou :: expõe a ponte na rede local e, com redirecionamento de porta, na internet.",
      "Amarre a escuta em 127.0.0.1 quando o uso for local; se precisar de rede, ponha autenticação e TLS na frente."));
  }
  if (s.paramsSegredoUrl.length || s.credencialEmbutidaUrl) {
    out.push(achado("M04", "alto", nome, "Segredo dentro da URL",
      "Credencial em parametro ou embutida na URL vaza em log, histórico e captura de tela.",
      "Mova a credencial para header ou variável de ambiente referenciada e rotacione a exposta."));
  }
  for (const seg of s.segredosLiterais) {
    out.push(achado("M05", "alto", nome, "Segredo literal na configuração",
      `Ha valor literal em ${seg.origem} (tamanho ${seg.tamanho}, valor não exibido). Arquivo de configuração costuma ir para backup e repositório.`,
      "Troque o literal por referência a variável de ambiente ou cofre e rotacione o valor."));
    if (seg.tamanho < 16) {
      out.push(achado("M13", "alto", nome, "Credencial curta demais",
        `A credencial em ${seg.origem} tem menos de 16 caracteres e pode ser adivinhada por força bruta local.`,
        "Gere token aleatório de pelo menos 32 caracteres e rotacione o atual."));
    }
  }
  if (s.rede && s.protocolo === "http" && !hostLocal(s.host)) {
    out.push(achado("M06", "alto", nome, "HTTP sem TLS fora da máquina local",
      "Sem TLS, credencial e memória trafegam legíveis na rede.",
      "Use HTTPS com certificado válido ou túnel autenticado; nunca HTTP puro fora de localhost."));
  }
  const gravaMemoria = s.ferramentas.some((f) => FERRAMENTA_MEMORIA_GRAVA.test(f));
  const leMemoria = s.ferramentas.some((f) => FERRAMENTA_MEMORIA.test(f));
  if (s.rede && gravaMemoria) {
    out.push(achado("M07", s.temAuth ? "medio" : "critico", nome, "Memória gravável alcançável pela rede",
      "Ferramenta de escrita de memória exposta por transporte de rede: memória alterada envenena as próximas sessões do agente.",
      "Separe leitura de escrita, exija credencial distinta para gravar e registre cada alteração com diff revisável."));
  } else if (s.rede && leMemoria && !s.temAuth) {
    out.push(achado("M07", "alto", nome, "Memória legível sem autenticação",
      "Ferramenta de leitura de memória exposta sem credencial: contexto do projeto vira leitura publica para quem alcança a porta.",
      "Exija credencial para leitura e revise o que a memória guarda de sensivel."));
  }
  if (s.cors === "*") {
    out.push(achado("M08", "medio", nome, "CORS liberado para qualquer origem",
      "Access-Control-Allow-Origin curinga deixa pagina de terceiros chamar a ponte pelo navegador.",
      "Liste origens exatas permitidas e nunca combine curinga com credencial."));
  }
  if (s.depuracao) {
    out.push(achado("M09", "alto", nome, "Porta de depuracao ativa",
      "Inspector aberto costuma equivaler a execução de código para quem alcança a porta.",
      "Desligue o inspector fora da sessão de depuracao e nunca o exponha em rede."));
  }
  if (s.shell) {
    out.push(achado("M11", "medio", nome, "Servidor iniciado por shell",
      "Comando via shell amplia injeção por argumento e esconde o processo real no inventário.",
      "Chame o executavel direto, com argumentos em lista, sem interpretador de shell."));
  }
  if (s.rede && !s.versao) {
    out.push(achado("M12", "baixo", nome, "Versão não declarada na ponte de rede",
      "Sem versão declarada não da para cruzar com aviso de vulnerabilidade; o dado entra como não publicado, nunca como seguro.",
      "Declare a versao no inventário e confira avisos do fornecedor a cada atualização."));
  }
  return out;
}

export function auditarInventario(endpoints) {
  const out = [];
  for (const e of endpoints) {
    if (hostTodasInterfaces(e.bind)) {
      out.push(achado("M10", "alto", e.processo || `porta ${e.porta}`, "Porta publicada em todas as interfaces",
        `Inventário mostra ${e.bind}:${e.porta} (${e.origem}). Se for ponte de agente ou MCP, ela esta alcançável pela rede local.`,
        "Publique em 127.0.0.1 quando o uso for local e confirme autenticação antes de abrir para a rede."));
    }
    if ([9229, 9230].includes(e.porta)) {
      out.push(achado("M09", "alto", e.processo || `porta ${e.porta}`, "Porta de depuracao escutando",
        `Inventário mostra escuta na porta ${e.porta}, padrão de inspector.`,
        "Encerre o inspector ou amarre em 127.0.0.1 com sessão curta."));
    }
  }
  return out;
}

export function roteiroCorrecao(achados) {
  const passos = [];
  const tem = (c) => achados.some((a) => a.codigo === c);
  if (tem("M03")) passos.push("Atualize a ponte vulnerável para a versao corrigida ou superior antes de qualquer outro ajuste.");
  if (tem("M01") || tem("M15")) passos.push("Ligue autenticação na ponte e teste pedido sem credencial: a resposta tem que ser recusa, não dado.");
  if (tem("M02") || tem("M10")) passos.push("Feche a escuta para 127.0.0.1 ou para a interface mínima necessária e confira o inventário de novo.");
  if (tem("M04") || tem("M05") || tem("M13")) passos.push("Rotacione toda credencial que esteve em URL ou arquivo, depois troque por referência a cofre ou variável de ambiente.");
  if (tem("M06")) passos.push("Ponha TLS válido ou túnel autenticado entre cliente e ponte; aposente HTTP puro fora de localhost.");
  if (tem("M07")) passos.push("Revise a memória persistente contra um backup conhecido: alteração sem autor vira incidente, não edição.");
  if (tem("M08")) passos.push("Troque CORS curinga por lista exata de origens.");
  if (tem("M09")) passos.push("Desligue inspector e porta de depuracao fora da sessão de trabalho.");
  if (tem("M11")) passos.push("Troque a chamada via shell por executavel direto com argumentos em lista.");
  if (tem("M12")) passos.push("Registre versao de cada ponte no inventário e assine os avisos do fornecedor.");
  passos.push("Rode esta auditoria de novo com a configuração corrigida e guarde o relatório com data.");
  passos.push("Revise logs da ponte no período exposto e trate leitura ou escrita desconhecida como incidente.");
  return passos;
}

export function analisar(entrada) {
  const bruto = texto(entrada).trim();
  if (!bruto) return { erro: "Entrada vazia: cole a configuração MCP ou o inventário de portas.", servidores: [], endpoints: [], achados: [], nota: null, classificacao: "sem dados", roteiro: [] };
  let servidores = [];
  let endpoints = [];
  let formato = "inventário";
  try {
    const json = JSON.parse(bruto);
    servidores = extrairServidoresJson(json).map(({ nome, cfg }) => normalizarServidor(nome, cfg));
    formato = "json";
    if (!servidores.length) return { erro: "JSON válido, mas nenhum servidor MCP reconhecido (procurei mcpServers, servers ou command/url).", servidores: [], endpoints: [], achados: [], nota: null, classificacao: "sem dados", roteiro: [] };
  } catch {
    endpoints = parseInventarioTexto(bruto);
    if (!endpoints.length) return { erro: "Não reconheci JSON de configuração nem linhas de inventário (ss, netstat ou docker ps). Confira o texto colado.", servidores: [], endpoints: [], achados: [], nota: null, classificacao: "sem dados", roteiro: [] };
  }
  const achados = [
    ...servidores.flatMap(auditarServidor),
    ...auditarInventario(endpoints),
  ].sort((a, b) => PESOS[b.severidade] - PESOS[a.severidade] || a.codigo.localeCompare(b.código));
  const desconto = achados.reduce((soma, a) => soma + PESOS[a.severidade], 0);
  const nota = Math.max(0, 100 - desconto);
  const classificacao = achados.some((a) => a.severidade === "critico") ? "exposição crítica"
    : nota >= 90 ? "bem fechado" : nota >= 70 ? "ajustes necessários" : nota >= 40 ? "exposição relevante" : "exposição crítica";
  return { erro: "", formato, servidores, endpoints, achados, nota, classificacao, roteiro: roteiroCorrecao(achados) };
}

export function relatorioMarkdown(resultado, dataIso) {
  const linhas = [
    "# Memória Sem Chave: relatório de auditoria local",
    "",
    `Data: ${dataIso}`,
    `Nota: ${resultado.nota === null ? "não calculada" : `${resultado.nota}/100`} (${resultado.classificacao})`,
    `Servidores inventariados: ${resultado.servidores.length}. Endpoints de inventário: ${resultado.endpoints.length}. Achados: ${resultado.achados.length}.`,
    "",
    "## Inventário (sem segredos)",
    "",
  ];
  if (!resultado.servidores.length && !resultado.endpoints.length) linhas.push("Nenhum item inventariado.");
  for (const s of resultado.servidores) {
    linhas.push(`- ${s.nome}: transporte ${s.transporte}${s.url ? `, ${s.url}` : ""}${s.comandoBase ? `, comando ${s.comandoBase}` : ""}, autenticação ${s.temAuth ? "presente" : "ausente"}, versão ${s.versao || "não publicada"}.`);
  }
  for (const e of resultado.endpoints) linhas.push(`- ${e.processo || "processo não nomeado"}: ${e.bind}:${e.porta} (${e.origem}).`);
  linhas.push("", "## Achados", "");
  if (!resultado.achados.length) linhas.push("Nenhum achado pelas regras M01 a M15. Isso não prova ausencia de falha: prova que a configuração colada não exibiu os sinais auditados.");
  for (const a of resultado.achados) {
    linhas.push(`### ${a.codigo} [${a.severidade}] ${a.titulo} - ${a.servidor}`, "", a.detalhe, "", `Correção: ${a.correcao}`, "");
  }
  linhas.push("## Roteiro de correção e rotação", "");
  resultado.roteiro.forEach((p, i) => linhas.push(`${i + 1}. ${p}`));
  linhas.push("", "## Fonte do caso que motiva a ferramenta", "",
    `${FONTE_CASO.cve}: ${FONTE_CASO.produto}, publicado em ${FONTE_CASO.publicadoEm}, severidade publicada ${FONTE_CASO.severidadePublicada}. ${FONTE_CASO.nota}`,
    "", "Auditoria local e sem exploração: nenhum pedido foi feito a ponte alguma. Segredos nunca sao copiados para este relatório.");
  return linhas.join("\n") + "\n";
}
