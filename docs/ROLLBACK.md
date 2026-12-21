# Rollback

A página é estática e a CLI roda local: voltar atrás é republicar a
versão anterior, sem migração de dados, porque nenhum dado do usuário
é guardado.

- Página: republicar o commit anterior pelo workflow de Pages
  (reexecutar o deploy a partir da tag anterior) restaura a casca;
  o service worker troca o cache pela versão do nome do cache.
- CLI: instalar a tag anterior do repositório; o contrato de análise
  é o mesmo objeto descrito em `docs/DICIONARIO-DE-DADOS.md`.
- Release: tag publicada não se apaga; correção sai em tag nova,
  com SBOM e atestação próprios, e a release anterior fica marcada
  como substituída nas notas.

## Drill exercitado

Este procedimento é exercitado de verdade pelo script de drill, que
publica o artefato, injeta uma versão defeituosa, confirma a
detecção pelo health-check, executa o retorno e mede o RTO. Roda no
CI em todo push (job `drill-rollback`) e a execução registrada com
data, tempos e resultado está em `docs/DRILL-ROLLBACK.md`.
