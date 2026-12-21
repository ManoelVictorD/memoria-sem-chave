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
| Visual | Capturas desktop, tablet e celular olhadas, sem sobreposição nem corte | `public/screenshots/` |
| CI | Testes, fuzz, mutação, gate, CodeQL e canário no HEAD | workflows do GitHub |

Camadas sem superfície neste projeto: banco de dados, autenticação própria, pagamento, hardware e firmware. N/A por superfície inexistente, não por improbabilidade.
