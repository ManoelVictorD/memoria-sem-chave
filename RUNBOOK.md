# Runbook de operação: Memória Sem Chave

Procedimento derivado do README, dos workflows em `.github/workflows/`,
de `docs/SLO.md` e de `docs/ROLLBACK.md` deste repositório (ESP-20,
resolução 23/12/2026). Nada aqui foi inventado: sem endpoint, contato
ou etapa que o repositório não tenha.

## Escopo

Em 18/12/2026 foi publicado o CVE-2026-97392: a ponte HTTP do Prism Coder, antes da versão 19.2.5, repassava pedidos sem autenticação ao gateway MCP interno e expunha a memória persistente do projeto para leitura e alteração remota, severidade publicada 9,4. Memória alterada por estranho envenena todas as sessões seguintes do agente, em silêncio. A maioria das equipes confia no padrão da ferramenta e nunca inventaria a porta que ficou aberta. Confira o aviso original do fornecedor antes de agir; o fato acima segue 

## Subida local

```bash
npm test
```

Os comandos são os scripts reais do repositório; o detalhe de cada um
está no `README.md`. Segredo nunca vai para o repositório nem para
issue pública.

## Publicação

Push na branch principal dispara os workflows: `canary-trava.yml`, `ci.yml`, `codeql.yml`, `mutacao.yml`, `pages.yml`, `release.yml`, `scorecard.yml`, `secret-scan.yml`, `socket.yml`, `uptime.yml`, `zap.yml`. O workflow `pages.yml` publica o site em https://manoelvictord.github.io/memoria-sem-chave/ . Não publique com CI vermelho; correção entra pelo fluxo normal.

## Saúde e verificação

Confira os workflows de CI e de uptime verdes no HEAD publicado. Confira também a demonstração ou o serviço abrindo, o console
limpo e a suíte verde no commit publicado. Falha de uptime só fecha
com recuperação verificada, nunca por silêncio.

## Incidente

- Registre o observado, o commit em produção e o horário antes de
  corrigir. Correção entra pelo fluxo normal, com CI verde, nunca por
  edição direta no artefato publicado.
- Dado ou resultado errado: reproduza com a entrada informada e
  corrija a regra ou a base com fonte e data, registrando no
  `CHANGELOG.md`.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md`.
- Roteiro geral em `INCIDENT-RESPONSE.md`.

## Rollback

- A página é estática e a CLI roda local: voltar atrás é republicar a versão anterior, sem migração de dados, porque nenhum dado do usuário é guardado.
- Página: republicar o commit anterior pelo workflow de Pages (reexecutar o deploy a partir da tag anterior) restaura a casca; o service worker troca o cache pela versão do nome do cache.
- CLI: instalar a tag anterior do repositório; o contrato de análise é o mesmo objeto descrito em `docs/DICIONARIO-DE-DADOS.md`.
- Release: tag publicada não se apaga; correção sai em tag nova, com SBOM e atestação próprios, e a release anterior fica marcada como substituída nas notas. Este procedimento é exercitado de verdade pelo script de drill, que publica o artefato, injeta uma versão defeituosa, confirma a detecção pelo h
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- Exercite este roteiro a cada release maior, como pede
  `docs/ROLLBACK.md`.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona do repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não ha plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo fora de `SUPPORT.md` e `docs/SLO.md`.
