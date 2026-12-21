# ADR 0001: auditoria local, sem rede e sem exploração

Data: 21/12/2026. Estado: aceita.

## Contexto

A ferramenta audita pontes MCP e memória de agente sem autenticação.
A entrada é a configuração do próprio dono, que pode conter
credenciais. Qualquer desenho que envie essa configuração para um
servidor, ou que sonde a ponte para provar a exposição, cria o risco
que o produto promete fechar.

## Decisão

A auditoria roda inteira na máquina de quem usa, na página ou na
CLI, sobre o texto colado ou o arquivo aberto. A página declara CSP
com `connect-src 'none'` e não faz requisição alguma. As regras
julgam a configuração declarada (transporte, host, porta, presença de
autenticação, versão), nunca tentam conectar, autenticar ou explorar.
Segredo presente na entrada nunca é exibido no inventário, nos
achados nem no relatório.

## Consequências

O veredito é sobre a configuração, não sobre o comportamento ao vivo
da ponte, e isso é declarado na interface e no relatório. Em troca, a
ferramenta pode ser usada em rede corporativa, sem conta, sem
telemetria e sem virar vetor: quem audita não entrega a própria
configuração a ninguém.
