# Produto: Memória Sem Chave

## Quem usa
Desenvolvedor e equipe que rodam agente de código com memória persistente e servidor MCP local ou em contêiner.

## Dor e valor
A ponte sem autenticação expõe a memória do projeto para quem alcança a porta, e memória alterada envenena as próximas sessões. O valor é fechar a porta antes do incidente e saber, com inventário, o que estava aberto.

## Diferenciação
Audita a memória do agente e a ponte que a serve. Não é scanner de rede, não explora falha e não substitui o aviso do fornecedor. Entrega roteiro de correção e rotação em português, na ordem de execução, com relatório guardável.

## Fluxo
1. Colar configuração MCP ou inventário de portas, ou abrir arquivo.
2. Ler inventário sem segredos, achados por severidade e nota.
3. Executar o roteiro marcando progresso.
4. Baixar o relatório e rodar a auditoria de novo após corrigir.
