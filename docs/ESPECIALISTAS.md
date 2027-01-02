# Especialistas por disciplina: memoria-sem-chave (ESP-01 a ESP-21)

Nascimento em 21/12/2026. Numeração conferida contra o ROSTER
oficial na passada ESP-01 a ESP-07 de 21/12/2026: cada código abaixo
é o departamento do ROSTER, sem disciplina inventada. Veredito por
especialista: PASSA com evidência ou N/A por superfície inexistente
com motivo, amarrado ao HEAD publicado e ao CI ao vivo.

| Especialista | Disciplina | Veredito | Evidência ou motivo |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | dor da ponte sem autenticação, JTBD, North Star e métrica de guarda em `docs/PRODUTO.md` |
| ESP-02 | Arquitetura de software | PASSA | núcleo puro em `src/lib/auditor.js`, página e CLI finas no mesmo contrato, `docs/architecture.md` e ADR 0001 |
| ESP-03 | UX, UI e design system | PASSA | livro-caixa de portas com identidade própria e tokens versionados, `docs/DESIGN.md` com referências adotadas e rejeitadas |
| ESP-04 | Front-end | PASSA | renderização só com `textContent`, CSP `connect-src 'none'`, schema.org, Open Graph, sitemap e `lighthouserc.json` |
| ESP-05 | Back-end e API | N/A | sem servidor, API pública, banco ou fila: superfície inexistente, página estática e CLI local |
| ESP-06 | Dados e BI | PASSA | contrato do objeto de análise em `docs/DICIONARIO-DE-DADOS.md`, fonte do caso com validade e gate de frescor |
| ESP-07 | Mobile e PWA | PASSA | instalável com shortcuts, screenshots wide e narrow, maskable distinto e service worker versionado, `docs/MOBILE.md` |
| ESP-08 | Desktop | N/A | sem aplicativo desktop empacotado: superfície inexistente, CLI local cobre o terminal |
| ESP-09 | IoT e embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud, DevOps e SRE | PASSA | workflows por SHA com `actions.lock`, Pages, uptime horário com issue de alerta, SLO com alvo numérico e orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md` (21/12/2026, 13:30) e drill de rollback exercitado em 21/12/2026 15:40 com falha injetada, detecção pelo health-check e RTO medido de 0,008 segundos dentro do alvo de 60 segundos; script `scripts/drill-rollback.mjs` no CI (job `drill-rollback`) e saída real em `docs/DRILL-ROLLBACK.md` |
| ESP-11 | Segurança ofensiva | PASSA | fuzz de 3000 entradas sobre o parser, canário A49 plantado sem acesso à URL |
| ESP-12 | Segurança defensiva e AppSec | PASSA | CSP fechada, segredo nunca exibido, `THREAT-MODEL.md`, ZAP baseline com `fail_action: true` e regras justificadas, CodeQL e Semgrep como segunda SAST que reprova em ERROR no CI (21/12/2026, 13:30) |
| ESP-13 | Privacidade, LGPD e governança de IA Aplicada | PASSA | sem coleta e sem rede, configuração colada nunca sai da máquina, `PRIVACY.md` |
| ESP-14 | QA e testes | PASSA | unidade e interface, fuzz, mutação dirigida com break 100, cobertura com threshold, regressão visual pixel a pixel |
| ESP-15 | Performance | PASSA | orçamento de peso medido em `scripts/perf-budget.mjs` e no gate, bem abaixo do teto |
| ESP-16 | Acessibilidade | PASSA | axe sem critical nem serious nos três tamanhos, pular para a ferramenta, foco visível, `aria-live`, alvo de 44 px e movimento reduzido |
| ESP-17 | Código limpo e higiene | PASSA | lint e contrato de tipos locais que reprovam no CI, sem travessão e sem TODO órfão |
| ESP-18 | Documentação e DX | PASSA | produto, arquitetura, ADR, design, dicionário de dados, mobile, ameaças, arsenal e incidente |
| ESP-19 | Release e supply chain | PASSA | tag SemVer com SBOM SPDX e atestação de proveniência no workflow de release, actions por SHA e SBOM CycloneDX no CI |
| ESP-20 | Observabilidade e incidente | PASSA | uptime horário do Pages, `security.txt`, issue de alerta, rollback em `docs/ROLLBACK.md` e SLO numérico em `docs/SLO.md`: disponibilidade de 99,5% das verificações horárias do mês (orçamento de erro de no máximo 3 verificações), peso no celular dentro do teto gzip e RTO de rollback de até 60 segundos com drill exercitado |
| ESP-21 | Dados, ML e IA Aplicada | N/A | sem modelo nem inferência: regras determinísticas sobre a configuração declarada, superfície de ML inexistente |

## ESP-01 Produto: passada de 26/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `df7c0c075b7bf2bda0ff088a3f28250a90cfc196` e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo G da passada de 26/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`: feature toggles com ciclo de vida ou N/A nomeado, árvore de oportunidade e solução com North Star sem telemetria afirmada, Kano com 10 itens nas classes obrigatória, desempenho, atrativa, indiferente e reversa, CD3 com 5 candidatos ordenados, pré-mortem com 5 causas com mitigação, sinal ou decisão e dono, mapeamento de suposições em desejabilidade, viabilidade e factibilidade e mapa de impacto de Gojko Adzic com ator, impacto, entregável e suposição testável. Nenhum número, usuário, métrica ou amostra inventado; hipótese registrada como hipótese. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-01 Produto: passada de 29/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `045706f06e5ce4dafe763d4bd5de280aa7a1c8dc` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 29/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, as duas práticas que completam as nove do catálogo ESP-01 neste repo: teste de porta falsa com candidata específica do produto, ponto de entrada honesto, hipótese e limiar de decisão definidos antes da exposição, registro do resultado declarado como não executado até a janela rodar e retirada do artefato ao fim da janela; e sensibilidade de preço de Van Westendorp com conceito precificado e unidade de cobrança declarados antes da coleta, quatro perguntas abertas, respostas fora da ordem crescente contadas e tratadas por critério declarado, curvas acumuladas e faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal, com ponto de indiferença e ponto ótimo só como referência de percepção e decisão final cruzada com custo, margem e teste real de compra. Nenhum número, usuário, métrica, amostra ou preço inventado como fato; hipótese e estimativa registradas como tais. Vereditos existentes das demais disciplinas preservados sem alteração.

## Memória auditada, ESP-08 a ESP-14 em 29/12/2026

HEAD base `aaad0af96fdd74d7d42c860b2099680a82c8b736`, relido antes da
edição. Ferramenta local que inventaria pontes MCP sem explorar falha
alguma: a passada cobrou exatamente essa promessa.

Quatro N/A nomeados e buscados, não presumidos. ESP-08: sem Electron ou
janela desktop, página estática e CLI. ESP-09: sem firmware ou dispositivo.
ESP-10: sem serviço de demanda variável nem Kubernetes, decisão com os
números próprios da página em `docs/SLO.md`. ESP-11: sem limite de uso
único e sem servidor HTTP próprio, logo sem corrida de registro e sem
parâmetro de requisição para poluir; a configuração auditada é dado lido,
nunca requisição executada. ESP-12 PASSA pela verificação de integridade
da release em `SECURITY.md`, porque auditor de exposição alheia precisa de
origem provada; autorização por objeto é N/A sem contas nem objetos
guardados. ESP-13 PASSA com configuração colada só em memória, segredo
redigido e impacto fundamentado em `PRIVACY.md`. ESP-14 PASSA com caso de
uso da pessoa dona do agente, ponte aberta reprovando, configuração fechada
passando, entrada vazia sem invenção e segredo na URL fora do relatório, em
`tests/esp08-14-20261229.test.js`, agora incluído nos scripts de teste e
cobertura do `package.json`.

## ESP-15 a ESP-21 (2026-12-30)

Resultado por disciplina: ESP-15 N/A, ESP-16 PASSA, ESP-17 PASSA, ESP-18 PASSA, ESP-19 PASSA, ESP-20 PASSA, ESP-21 N/A.

A ferramenta audita a ponte do agente a partir de configuração colada; o dano é relatório dizendo que está bem fechado quando a ponte segue aberta, ou segredo colado vazando no próprio relatório. ESP-16 já passava e foi conferido, título único e descritivo na página de auditoria. ESP-15 é N/A nomeado com busca feita por `img`, `picture`, fundo raster e `new Image`: nenhuma imagem de conteúdo na interface; os PNG são ícones e capturas de manifesto de instalação, fora do conteúdo exibido. ESP-17 justificou no lugar a falha de registro do service worker, porque a auditoria abre igual sem a casca offline, e declarou o arquivo ilegível pulado pelo `check-links.py`. ESP-18 criou o `.env.example` das ferramentas, `CHROMIUM_EXECUTABLE` e `CI`, sem segredo algum, coerente com um produto que roda sem chave, e fechou o `.gitignore` para `.env` e variantes preservando o exemplo. ESP-19 já estava conforme e foi relido no workflow: revisão de dependência só em `pull_request`, `fail-on-severity: high` e action fixada por SHA completo. ESP-21 é N/A nomeado após busca por treino, inferência, embedding e biblioteca de modelo: nenhuma superfície; o inventário e os achados saem de regra determinística sobre o texto colado, sem modelo servindo resposta para validar.

## ESP-01 Produto: passada de 02/01/2027

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `bcae3fa66b4e07c442c76679fd61a2bf3667ac8b` relido no remoto antes da edição e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo A da passada de 02/01/2027 às 06:15. Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia, o que faltava neste repo para fechar as catorze práticas ESP-01: análise conjunta de escolha com atributos, níveis e tarefas declarados antes de qualquer coleta, priorização MoSCoW amarrada ao prazo fixo do produto, pontuação RICE de iniciativas reais com Reach, Impact, Confidence e Effort declarados como estimativa de planejamento, fórmula, ordenação resultante e limiar de corte, OKR com objetivo qualitativo e resultados-chave mensuráveis com linha de base honesta do estado atual verificável e meta, e mapeamento de histórias do usuário com espinha dorsal, esqueleto andante e fatias seguintes na ordem da jornada. Nenhum cliente, demanda, usuário ou métrica inventado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.
