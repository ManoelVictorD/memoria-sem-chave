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
| Dependência comprometida | Zero dependência de runtime; ferramentas de teste com lockfile, npm audit, Socket, SBOM e Dependabot; actions do CI por SHA com permissão mínima | `tools-visual/`, workflows |
| Relatório compartilhado expõe exposição | Aviso ao copiar e ao baixar; relatório sem segredos por construção | `src/main.js` |

## Fora de escopo declarado

A ferramenta não testa a ponte ao vivo, não faz varredura de rede, não lê arquivos do sistema sozinha e não corrige configuração automaticamente. Cada correção é passo manual do roteiro, confirmado rodando a auditoria de novo.

## Catálogo A57 a A64

Itens do catálogo de ameaças da baseline avaliados para esta
superfície, que é justamente a ponte MCP e a memória do agente:

- A57 cobertura por catálogo: matriz viva acima, cada ameaça com
  controle e evidência nomeada; cobertura absoluta nunca declarada.
- A58 ASVS por risco: página estática e CLI local, nível proporcional
  com CSP fechada, validação de entrada e saída só com textContent.
- A59 LLM, agente e MCP: é a superfície central do produto. A
  ferramenta audita ponte sem autenticação e memória gravável pela
  rede sem explorar nada; ela mesma não chama modelo, não executa
  ferramenta e não aceita instrução da configuração colada, que é
  dado, nunca comando.
- A60 KEV e inventário: a versão vulnerável conhecida entra como
  regra M03 com fonte datada e frescor que reprova o CI ao vencer;
  dependências das ferramentas de teste com Dependabot e npm audit.
- A61 SLSA e proveniência: sem release binário; SBOM CycloneDX
  gerado no CI e actions fixadas por SHA com actions.lock.
- A62 superfícies cloud, K8s, IoT, mobile e desktop: sem superfície
  própria além de Pages e CLI; o inventário reconhece docker ps e
  escutas locais como dado de entrada, sem tocar neles.
- A63 humano, social e insider: o roteiro de correção e rotação é
  manual e confirmado rodando a auditoria de novo; segredo colado
  nunca aparece no relatório que a pessoa compartilha.
- A64 detecção e resposta exercitada: canário A49, uptime horário do
  Pages, ZAP baseline e plano em INCIDENT-RESPONSE.md.

N/A somente por superfície inexistente, nunca por improbabilidade.

## Tripwire A49

Link canário monitorado de detecção de cópia não autorizada. Não acesse: https://canarytokens.com/about/tags/gg8roteyi31bf7tz66jiv3xmq/post.jsp
