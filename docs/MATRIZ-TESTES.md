# Matriz de testes: Memória Sem Chave

| Camada | Cobertura | Comando |
|---|---|---|
| Unidade | Regras M01 a M15, parse JSON e inventário, versão, relatório | `npm test` |
| Adversarial | Nome com HTML, segredo conhecido fora da saída, proibição de rede e processo filho | `npm test` |
| Interface | Estados, responsivo, toque 44 px, identidade, acessibilidade básica | `npm test` |
| Fuzz | 3000 entradas hostis determinísticas sem quebra | `npm run fuzz` |
| Mutação dirigida | Vereditos sensíveis à regra em 3 casos âncora | `npm run mutation` |
| Cobertura | Relatório de cobertura do núcleo pelo runner do Node | `npm run coverage` |
| Gate estático | Frescor da fonte, orçamento de peso, travessão, resíduo, CSP | `npm run check` |
| Acessibilidade | axe-core automatizado, 0 critical/serious em desktop, tablet e celular, estado inicial e com resultado | `npm run gate-visual` |
| Regressão visual | Pixel a pixel com baseline versionada em `tests/visual/` (desktop, tablet, celular, inicial e com resultado), limite de 0,5 por cento dos pixels | `npm run gate-visual` |
| Matriz de larguras | 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, mais paisagem de celular e de tablet: captura por largura em `tests/visual/matriz/`, zero rolagem horizontal, zero elemento estourando a largura, alvos de toque de 44 px ou mais, console silencioso | `npm run gate-visual` |
| Visual | Capturas desktop, tablet e celular olhadas, sem sobreposição nem corte | `public/screenshots/` |
| Actions | Todas as actions fixadas por SHA de commit completo e registradas em `.github/workflows/actions.lock`, conferido no gate estático | `npm run check` |
| CI | Testes, fuzz, mutação, gate estático, gate visual, CodeQL, Scorecard e canário no HEAD | workflows do GitHub |

Camadas sem superfície neste projeto: banco de dados, autenticação própria, pagamento, hardware e firmware. N/A por superfície inexistente, não por improbabilidade.
