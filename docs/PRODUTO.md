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

## Jobs e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando subo um agente com memória persistente,
quero saber se alguma ponte MCP ficou sem autenticação e alcançável,
para fechar a porta e girar o que vazou antes que a memória do
projeto vire leitura e escrita de quem passar pela rede.

Métrica North Star: auditorias concluídas com roteiro de correção
executado e segunda auditoria limpa, sem achado crítico nem alto.

Métrica de guarda: a auditoria nunca exibe segredo colado, nunca faz
requisição de rede e nunca explora a falha que encontrou; inventário
e relatório saem sem credencial, sempre.

Critério de aceite: fluxo principal funciona como documentado, com
estados de erro claros, acessível por teclado com foco visível e
movimento reduzido, e regressão coberta por teste automatizado no CI.
