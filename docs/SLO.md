# Objetivo de nível de serviço (SLO)

Serviço: página estática no GitHub Pages em
https://manoelvictord.github.io/memoria-sem-chave/ e CLI local
(`bin/memoria-sem-chave.mjs`), sem servidor, sem conta e sem coleta.
A configuração colada na página nunca sai da máquina. O compromisso
é a página no ar e a análise correta e determinística, medido pelo
que o repositório já roda.

## Indicadores e alvos

| Indicador | Como mede | Alvo |
|---|---|---|
| Disponibilidade da página | Health-check horário em `.github/workflows/uptime.yml`: HTTP 200 com o título esperado e `security.txt` respondendo 200 | 99,5% das verificações do mês aprovadas |
| Correção da análise | Suíte `npm test` com cobertura mínima de 95% de linhas, 85% de branches e 90% de funções, mais fuzz e mutação no CI | 100% dos deploys com a suíte verde no HEAD publicado |
| Peso no celular | `scripts/perf-budget.mjs` em gzip sobre os arquivos que o Pages entrega: HTML até 30 KB, JavaScript até 60 KB, CSS até 30 KB, total até 100 KB | 100% dos deploys dentro do teto |
| Frescor do caso de referência | Gate de frescor no CI com validade declarada da fonte do caso | Nenhum deploy com a fonte vencida |
| RTO de rollback | Drill exercitado `scripts/drill-rollback.mjs` no CI (job `drill-rollback`): falha injetada, detecção pelo health-check e republicação do artefato anterior, com registro em `docs/DRILL-ROLLBACK.md` | Mecanismo de retorno em até 60 segundos da detecção à página saudável |

## Orçamento de erro

A janela é o mês civil. Com verificação de hora em hora, um mês tem
cerca de 730 verificações; o alvo de 99,5% admite no máximo 3
verificações reprovadas no mês (cerca de 3,6 horas de
indisponibilidade detectada). Estourado o orçamento, restaurar e
entender a causa vem antes de qualquer mudança nova, e a ocorrência
entra no registro de incidente (`INCIDENT-RESPONSE.md`). A CLI local
não entra no orçamento de disponibilidade: ela roda na máquina de
quem usa, e o compromisso dela é o contrato de saída (códigos 0 a 3)
provado na suíte.

## Limites honestos da medição

A sonda é horária e externa (runner do GitHub Actions): prova que a
página respondeu naquela hora, não mede latência de usuário real nem
cobre queda entre duas verificações. Não há telemetria de uso,
porque a ferramenta não coleta nada; latência é controlada pelo
orçamento de peso acima e pelo gate visual no CI.

## Capacidade sem servidor (29/12/2026, A190 e A192)

Página estática no GitHub Pages e CLI local, sem processo residente nosso e
sem demanda variável para planejar: os números próprios já medidos são o
orçamento de peso da página e a verificação horária de disponibilidade
declarados neste SLO, e a análise determinística roda no aparelho de quem
usa. Pico de leitura é absorvido pelo Pages. Não há Kubernetes, Deployment
ou réplica no repositório, buscado em 29/12/2026, logo PodDisruptionBudget
é N/A por superfície inexistente, e nenhuma margem de instância é prometida
onde não há instância.

## Quando chamar uma pessoa (ESP-20, 2026-12-30)

Neste auditor, chamar uma pessoa exige urgência, ação possível e impacto visível ao mesmo tempo. Urgência é o relatório aprovando ponte aberta, omitindo achado grave ou ecoando segredo que a pessoa colou para conferir. Ação possível é quem atender conseguir retirar a página, corrigir a regra ou avisar quem já auditou para trocar a credencial exposta. Impacto visível é o dono do agente lendo que está protegido e mantendo a ponte do jeito que está. Exemplo desatualizado sem veredito errado, casca offline falhando e captura de manifesto divergente não chamam ninguém; viram tarefa registrada, porque não mudam a conclusão que o usuário leva da auditoria.
