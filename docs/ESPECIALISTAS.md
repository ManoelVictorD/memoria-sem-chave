# Especialistas por disciplina

Vereditos da elevacao de 21/12/2026, referencia, decisao e evidencia
por item. Evidencia amarrada a arvore do HEAD publicado.

- ESP-01: PASSA. Evidencia: nucleo puro em src/lib/auditor.js, pagina e CLI finas consumindo o mesmo contrato.
- ESP-02: PASSA. Evidencia: CSP connect-src none, renderizacao so com textContent, segredo nunca exibido, THREAT-MODEL.md.
- ESP-03: PASSA. Evidencia: QA visual com screenshot desktop, tablet e celular e baselines versionadas em tests/visual/.
- ESP-04: PASSA. Evidencia: axe sem critical ou serious nos 3 tamanhos, rotulos, live region e pular para conteudo.
- ESP-05: PASSA. Evidencia: performance com budget medido em scripts/perf-budget.mjs, total gzip bem abaixo do teto.
- ESP-06: PASSA. Evidencia: testes de unidade e interface, fuzz de 3000 entradas, mutacao dirigida com break 100 e cobertura com threshold.
- ESP-07: PASSA. Evidencia: supply chain com actions por SHA, actions.lock, SBOM CycloneDX, Socket e Scorecard.
- ESP-08: PASSA. Evidencia: privacidade sem coleta e sem rede, configuracao colada nunca sai da maquina, PRIVACY.md.
- ESP-09: PASSA. Evidencia: conteudo com fonte datada do CVE, validade de frescor e limite honesto declarado.
- ESP-10: PASSA. Evidencia: responsivo na matriz de 320 a 1920 px e paisagens, zero rolagem horizontal.
- ESP-11: PASSA. Evidencia: design de livro-caixa de portas com identidade propria e tokens versionados, docs/DESIGN.md.
- ESP-12: PASSA. Evidencia: DAST ZAP baseline no site publicado com gate HIGH e regras justificadas em .zap/rules.tsv.
- ESP-13: PASSA. Evidencia: dependencias com Dependabot npm e github-actions, cooldown de 7 dias e npm audit bloqueante.
- ESP-14: PASSA. Evidencia: regressao visual pixel a pixel com pixelmatch e teto de diff de 0,5 por cento.
- ESP-15: PASSA. Evidencia: orcamento de peso de celular declarado e medido no CI a cada push.
- ESP-16: PASSA. Evidencia: teclado com pular para a ferramenta, foco visivel, alvos de toque de 44 px e movimento reduzido.
- ESP-17: PASSA. Evidencia: lint e contrato de tipos locais que reprovam no CI, sem travessao e sem TODO orfao.
- ESP-18: PASSA. Evidencia: frescor da fonte do caso com validade ate 20/01/2027 e gate que reprova ao vencer.
- ESP-19: PASSA. Evidencia: observabilidade de Pages com uptime horario, security.txt e issue de alerta.
- ESP-20: N/A. Evidencia: superficie inexistente, sem servidor, banco ou fila; pagina estatica e CLI local.
- ESP-21: PASSA. Evidencia: documentacao completa com produto, design, matriz de testes, ameacas, arsenal e incidente.
