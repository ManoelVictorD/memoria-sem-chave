# Modelo de ameaças: Memória Sem Chave

Data: 21/12/2026. Escopo: página estática local, CLI Node e o relatório gerado. Ativo principal: a configuração MCP colada, que pode conter segredos e o mapa da exposição do agente.

## Ameaças e controles

| Ameaça | Controle aplicado | Evidência |
|---|---|---|
| Segredo colado vaza para rede | CSP `connect-src 'none'`, zero chamada de rede no código, teste de proibição | `tests/auditor.test.js`, `index.html` |
| Segredo aparece no relatório | Detecção só por origem e tamanho, valor nunca copiado, teste com segredo conhecido | `tests/auditor.test.js` |
| Nome de servidor com HTML executa na página | Renderização só com `textContent`, sem `innerHTML` | `src/main.js`, teste adversarial |
| Entrada gigante trava a página ou a CLI | Recusa acima de 1 MB nos dois lados | `src/main.js`, `bin/memoria-sem-chave.mjs` |
| Ferramenta vira exploradora da ponte | Nenhum pedido de rede, nenhum processo filho, só leitura de texto | teste de proibição de rede e processo |
| Falsa sensação de segurança | Limite honesto na página, no README e no relatório; versão ausente é não publicada | `index.html`, `README.md` |
| Fonte do caso envelhece | Frescor com validade até 20/01/2027 e gate que falha ao vencer | `scripts/check.mjs` |
| Cópia não autorizada do repositório | Tripwire canário A49 plantado abaixo e no README, nunca acessado pela equipe | workflow `canary-trava.yml` |
| Dependência comprometida | Zero dependência de runtime; actions do CI com permissão mínima | `package.json`, workflows |
| Relatório compartilhado expõe exposição | Aviso ao copiar e ao baixar; relatório sem segredos por construção | `src/main.js` |

## Fora de escopo declarado

A ferramenta não testa a ponte ao vivo, não faz varredura de rede, não lê arquivos do sistema sozinha e não corrige configuração automaticamente. Cada correção é passo manual do roteiro, confirmado rodando a auditoria de novo.

## Tripwire A49

Link canário monitorado de detecção de cópia não autorizada. Não acesse: https://canarytokens.com/about/tags/gg8roteyi31bf7tz66jiv3xmq/post.jsp
