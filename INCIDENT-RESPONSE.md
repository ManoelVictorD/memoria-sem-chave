# Resposta a incidente

Escopo: pagina estatica no GitHub Pages, CLI Node, relatorio gerado e
workflows do GitHub Actions. A ferramenta nao guarda dado de ninguem e
nao faz rede, entao incidente aqui e integridade do que foi publicado,
segredo commitado por engano ou dependencia das ferramentas de teste
comprometida.

1. Confirmar o alcance: Pages, repositorio, workflows ou
   `tools-visual/`. Registrar data, hora e o HEAD afetado.
2. Conter: reverter o commit pelo historico da API, desativar o
   workflow afetado e, se houver segredo exposto, rotacionar o segredo
   antes de qualquer outra coisa. Segredo que apareceu em commit
   publico e tratado como vazado, mesmo depois da remocao.
3. Se a pagina publicada estiver errada ou adulterada, republicar a
   partir do ultimo HEAD verde conhecido e conferir o titulo e o
   `security.txt` ao vivo.
4. Corrigir na mesma passada, com teste que reproduz o problema antes
   da correcao.
5. Re-verificar CI no HEAD novo, Pages ao vivo, alertas de Dependabot,
   secret scanning e code scanning abertos.
6. Registrar o ocorrido no CHANGELOG e neste arquivo, com causa e
   prevencao adotada. Nenhum incidente se encerra so com alerta.

Canal de reporte: ver [SECURITY.md](SECURITY.md).
