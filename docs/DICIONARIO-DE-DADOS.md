# Dicionário de dados

Contrato do objeto de análise devolvido por `analisar(entrada)` em
`src/lib/auditor.js`, o mesmo na página, na CLI e no relatório
baixado. Nenhum campo carrega segredo: credencial presente na
entrada é detectada como presença, nunca copiada para a saída.

| Campo | Tipo | Significado |
|---|---|---|
| `erro` | texto ou nulo | Motivo de a entrada não ter sido reconhecida, em português direto; nulo quando a análise rodou |
| `servidores` | lista | Servidores MCP normalizados da configuração: nome, transporte, host, porta e presença de autenticação, sem o valor da credencial |
| `endpoints` | lista | Linhas de inventário de portas reconhecidas (`ss`, `netstat`, `docker ps`): endereço, porta e processo quando declarado |
| `achados` | lista | Achados ordenados por severidade e código; cada um com `codigo`, `severidade` (crítico, alto, médio ou baixo), `servidor`, `titulo`, `detalhe` e `correcao` |
| `nota` | número de 0 a 100 ou nulo | 100 menos a soma dos pesos dos achados, com piso zero; nula quando não há dados para julgar |
| `classificacao` | texto | Leitura da nota: bem fechado, ajustes necessários, exposição relevante, exposição crítica ou sem dados; achado crítico força exposição crítica |
| `roteiro` | lista | Passos de correção e rotação na ordem de execução, derivados dos achados, para marcar progresso |

## Fonte do caso

`FONTE_CASO` registra o caso que motiva o produto, com severidade
publicada, data de verificação e validade em dias. O gate
`scripts/check.mjs` reprova o CI quando a validade vence, para a
página nunca apresentar caso velho como fato atual.
