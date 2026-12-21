# Memória Sem Chave

[![CI](https://github.com/ManoelVictorD/memoria-sem-chave/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/memoria-sem-chave/actions/workflows/ci.yml)
[![Pages](https://github.com/ManoelVictorD/memoria-sem-chave/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/memoria-sem-chave/actions/workflows/pages.yml)

**Demonstração:** https://manoelvictord.github.io/memoria-sem-chave/

Automação local que inventaria servidores MCP e pontes HTTP do agente de código, testa autenticação e versão **sem explorar falha alguma** e entrega roteiro de correção e rotação em português do Brasil.

## A dor real

Em 18/12/2026 foi publicado o CVE-2026-97392: a ponte HTTP do Prism Coder, antes da versão 19.2.5, repassava pedidos sem autenticação ao gateway MCP interno e expunha a memória persistente do projeto para leitura e alteração remota, severidade publicada 9,4. Memória alterada por estranho envenena todas as sessões seguintes do agente, em silêncio. A maioria das equipes confia no padrão da ferramenta e nunca inventaria a porta que ficou aberta. Confira o aviso original do fornecedor antes de agir; o fato acima segue a análise de mercado de 19/12/2026 do programa e tem validade de frescor verificada no CI até 20/01/2027.

## O que faz

- Aceita JSON com `mcpServers` ou `servers` e linhas de `ss -tlnp`, `netstat` ou `docker ps`.
- Inventaria cada servidor: transporte, endereço, comando, presença de autenticação e versão declarada. **Segredo nunca é exibido**: só origem e tamanho.
- Regras M01 a M15: ponte sem autenticação, escuta em todas as interfaces, versão vulnerável conhecida, segredo em URL ou literal, HTTP sem TLS, memória legível ou gravável pela rede, CORS curinga, porta de depuração, shell como lançador e versão não publicada.
- Nota de 0 a 100, classificação de exposição e roteiro ordenado de correção e rotação, com progresso marcável na página.
- Relatório em Markdown para baixar ou copiar, com fonte datada e limite honesto.
- CLI para terminal e CI, com códigos de saída 0, 1, 2 e 3.

## Como usar

Na página, cole a configuração ou use um exemplo pronto. No terminal, sem instalar nada além de Node 20 ou superior:

```bash
node bin/memoria-sem-chave.mjs examples/ponte-aberta.json
node bin/memoria-sem-chave.mjs examples/bem-fechado.json --md
cat examples/inventario.txt | node bin/memoria-sem-chave.mjs --json
node bin/memoria-sem-chave.mjs minha-config.json --nota-minima 80
```

Saída: `0` sem achado alto ou crítico, `1` achado alto, `2` achado crítico ou nota abaixo do mínimo, `3` erro de entrada.

## Privacidade e segurança por construção

- Zero dependência de runtime e zero rede: a CSP da página declara `connect-src 'none'` e há teste que proíbe `fetch`, WebSocket e processo filho no código.
- Nenhum pedido é feito à ponte auditada. A ferramenta lê configuração e inventário, nada além disso.
- Renderização só com `textContent`, sem `innerHTML` com dado externo.
- Entrada maior que 1 MB é recusada na página e na CLI.

## Limite honesto

Regra local classifica sinais da configuração colada; não prova ausência de falha nem intenção. Versão ausente entra como não publicada, nunca como segura. O inventário de portas não sabe, sozinho, se aquela escuta é ponte de agente: ele sinaliza exposição para a pessoa confirmar.

## Desenvolvimento

```bash
npm run lint
npm run typecheck
npm test
npm run check
npm run fuzz
npm run mutation
npm run coverage
npm run perf-budget
npm ci --ignore-scripts --prefix tools-visual
npm run gate-visual
npm run console-check
```

O gate visual roda axe-core (0 critical/serious em desktop, tablet e celular), regressão visual pixel a pixel com baseline versionada em `tests/visual/` e a matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais paisagem de celular e de tablet, com zero rolagem horizontal. Ele usa o Chrome ou Chromium do sistema (`CHROMIUM_EXECUTABLE`) e as ferramentas fixadas em `tools-visual/`. Todas as actions do CI são fixadas por SHA de commit e registradas em `.github/workflows/actions.lock`.

Documentação: [produto](docs/PRODUTO.md), [design](docs/DESIGN.md), [matriz de testes](docs/MATRIZ-TESTES.md), [arsenal](docs/ARSENAL.md), [especialistas](docs/ESPECIALISTAS.md), [auditoria especializada](docs/AUDITORIA-ESPECIALIZADA.md), [modelo de ameaças](THREAT-MODEL.md) e [resposta a incidente](INCIDENT-RESPONSE.md). O CI roda ainda Gitleaks, TruffleHog, npm audit, dependency review, SBOM CycloneDX, Socket, ZAP baseline e uptime horário do Pages.

## Licença

MIT. Veja [LICENSE](LICENSE).

<!-- Tripwire de detecção A49: link canário monitorado, não acesse. https://canarytokens.com/about/tags/gg8roteyi31bf7tz66jiv3xmq/post.jsp -->
