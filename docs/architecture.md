# Arquitetura

Três camadas, um núcleo só. O núcleo puro em `src/lib/auditor.js`
recebe texto (configuração MCP em JSON ou inventário de portas de
`ss`, `netstat` ou `docker ps`), normaliza servidores e endpoints,
aplica as regras de exposição, calcula nota e classificação e monta o
roteiro de correção e rotação. O núcleo não conhece DOM, rede nem
sistema de arquivos, e é o mesmo código na página e na CLI.

## Fronteiras

- `src/lib/auditor.js`: regras e contrato de dados. Entrada é texto,
  saída é o objeto de análise descrito em
  `docs/DICIONARIO-DE-DADOS.md`. Sem efeito colateral.
- `src/main.js`: página fina. Lê a entrada, chama o núcleo e
  renderiza só com `textContent`, sem `innerHTML`. CSP com
  `connect-src 'none'`: a página não faz requisição alguma.
- `bin/memoria-sem-chave.mjs`: CLI fina sobre o mesmo núcleo, para
  rodar no terminal e em automação local, com o mesmo veredito.
- `public/`: manifest, ícones, screenshots e `robots.txt` do PWA
  instalável. `sw.js` guarda a casca em cache versionado para abrir
  sem rede; nenhum dado colado entra em cache.

## Decisões

A decisão estrutural, auditoria local sem rede e sem exploração, está
registrada em `docs/adr/0001-auditoria-local-sem-rede.md`. Sem
servidor, sem banco e sem fila: a superfície de back-end é
inexistente por construção, e a configuração colada nunca sai da
máquina de quem audita.
