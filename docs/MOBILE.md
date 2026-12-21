# Mobile e PWA

A ferramenta é instalável (manifest e service worker) e responsiva na
matriz de larguras de 320 a 1920 px, paisagens incluídas, com toque
mínimo de 44 px, nenhuma ação essencial em hover e zero rolagem
horizontal. No celular, o uso esperado é colar a configuração,
auditar e seguir o roteiro com o polegar, inclusive sem rede depois
da primeira visita: o service worker guarda só a casca (página,
estilos, núcleo e ícones) em cache versionado, nunca a configuração
colada nem o relatório.

Manifest com app shortcuts e screenshots do diálogo de instalação
(ESP-07, web.dev e W3C), enhancement com fallback: sem suporte, o
app abre igual pela tela inicial. Ícone maskable distinto, com a
arte dentro da zona segura.

share_target N/A justificado: auditoria de configuração sensível, sem
entrada de conteúdo compartilhado; a configuração entra por colar ou
abrir arquivo, de propósito, para nunca passar por folha de
compartilhamento de outro aplicativo.
