# Design: Memória Sem Chave

## Identidade
Livro-caixa de portas: verde-floresta profundo, cobre de cadeado e papel de arquivo. Tipografia serifada editorial nos títulos, sans do sistema no corpo e mono no inventário, como lançamento contábil. Layout em duas colunas de trabalho, entrada à esquerda e resultado à direita, com diagrama animado de rede convergindo para a caixa de memória. Nada de paleta Armadaine, nada de cartão genérico recolordido.

## Referências criativas consultadas (regra de 20/12/2026)
- Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro, David Heckhoff, ITom, Naresh Khatri e Jay Perry: adotado o princípio de identidade editorial própria e hierarquia forte; rejeitado copiar layout ou asset de qualquer um.
- GSAP ScrollTrigger e Lenis: avaliados e rejeitados para esta ferramenta de uma tela; rolagem nativa e animação CSS bastam e pesam menos.
- Three.js e OGL: rejeitados; o diagrama SVG animado comunica a exposição sem custo de WebGL e degrada sem JavaScript.
- Skills oil-ui, superdesign-skill, ui-craft e designtaste: adotados como critério de acabamento e anti-padrão de IA; a skill interna manda em caso de conflito.
- Anti-referências: dashboard genérico de cartões iguais, gradiente roxo de IA, hero centralizado com três caixinhas.

## Stack justificada
HTML, CSS e JavaScript puros com módulos ES, comparados a Astro e Vite: a ferramenta é uma página local sem rede, e zero dependência elimina superfície de cadeia de suprimento justamente num produto de segurança. O custo é não ter bundler, aceito e medido pelo orçamento de peso de 90 KB no gate. Fontes do sistema, sem download, por privacidade e performance.

## Responsividade e acessibilidade
Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px verificada por captura e gate; toque mínimo de 44 px, nenhuma ação essencial em hover, foco visível, `aria-live` nos estados, movimento reduzido respeitado e zoom de 200 por cento sem perda. Orçamento: página completa abaixo de 90 KB sem compressão, medido no gate `scripts/check.mjs`.

## Estados
Vazio orientado, carregando com `aria-busy`, erro de entrada explicado, sucesso com nota e relatório, botão desabilitado durante a auditoria, hover, foco e ativo definidos no CSS.

## Descritor de interface
`docs/interface-descritor.json` registra paleta, layout, tipografia e movimento para o detector de semelhança de arquétipo.
