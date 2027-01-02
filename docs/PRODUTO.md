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

## ESP-01 Produto: práticas vigentes (passada de 26/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| nota mínima da CLI como trava de saída para CI | ops | mantenedor | sem remoção, é limiar do dono revisado a cada regra nova | nota acima e abaixo do mínimo testadas com código de saída |
| relatório em Markdown baixável ou copiável | permissão | mantenedor | remover se o relatório passar a sair só pela CLI por decisão registrada | gerado e não gerado testados sem segredo no conteúdo |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): auditorias de ponte MCP concluídas com roteiro de correção executado e segunda auditoria limpa, sem achado crítico nem alto. Definição registrada sem telemetria coletada hoje; medição local, sem inventar dado.

Oportunidades a partir da dor real:
- ponte HTTP sem autenticação expõe a memória do projeto para a rede
- memória alterada por estranho envenena as sessões seguintes em silêncio
- equipe confia no padrão da ferramenta e nunca inventaria a porta aberta
- segredo colado na configuração aparece em relatório e vaza de novo

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| inventário local com regras M01 a M15 e roteiro ordenado | adotada | fecha a porta sem explorar falha alguma |
| scanner de rede que testa a ponte de verdade | descartada | explorar não é necessário para inventariar e corrigir |
| só nota de exposição, sem roteiro | descartada | nota sem passo seguinte não fecha porta |
| enviar a configuração para análise externa | descartada | configuração carrega segredo e a promessa é zero rede |

Hipótese e teste de suposição com limiar antes de construir: roteiro ordenado com progresso marcável faz a pessoa fechar a ponte e girar o que vazou. Teste: configuração fictícia de ponte aberta; limiar hipotético de executar o roteiro e rodar a segunda auditoria limpa. Sem amostra coletada. A métrica North Star já registrada acima neste documento é preservada e detalhada aqui sem telemetria afirmada.

### Kano (hipótese, sem amostra)

Classificação hipotética nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| segredo nunca exibido, só origem e tamanho | obrigatória | auditar não pode vazar de novo |
| zero rede e nenhuma exploração da falha encontrada | obrigatória | é a fronteira declarada da ferramenta |
| regras M01 a M15 com severidade nomeada | desempenho | quanto mais preciso o achado, mais direta a correção |
| roteiro ordenado de correção e rotação | desempenho | ordem certa fecha a porta antes de girar segredo |
| progresso marcável do roteiro na página | atrativa | sustenta a execução até o fim sem pedir |
| códigos de saída da CLI para travar CI | atrativa | leva a auditoria para o fluxo da equipe |
| tema visual da página | indiferente | não fecha porta; justificativa registrada |
| exportar inventário em planilha | indiferente | Markdown resolve; mantida só se custo baixo |
| testar a ponte com pedido real sem autenticação | reversa | viraria exploração; recusada |
| corrigir a configuração automaticamente pela pessoa | reversa | mudança sem revisão pode quebrar o agente; recusada |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa de 1 a 10, sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| exemplo guiado de ponte aberta até a segunda auditoria limpa | 9 | 1 | 9,00 |
| regra nova para versão de ponte recém publicada com fonte | 8 | 2 | 4,00 |
| comparação entre duas auditorias do mesmo inventário | 6 | 2 | 3,00 |
| roteiro de rotação por tipo de segredo encontrado | 6 | 3 | 2,00 |
| saída resumida da CLI para colar em chamado | 4 | 2 | 2,00 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: versão vulnerável nova não está nas regras e passa limpa. Resposta: mitigação: versão não publicada entra como sinal, nunca como segura, e frescor verificado no CI; dono: mantenedor.
- Causa: pessoa lê nota alta como prova de ausência de falha. Resposta: mitigação: limite honesto declarado junto da nota; dono: mantenedor.
- Causa: inventário de portas sinaliza escuta que não é ponte de agente. Resposta: sinal precoce: exposição sinalizada para a pessoa confirmar; decisão: nunca afirmar sem confirmação; dono: mantenedor.
- Causa: segredo em formato novo aparece no relatório. Resposta: sinal precoce: só origem e tamanho exibidos; decisão: formato novo entra com teste; dono: mantenedor.
- Causa: roteiro é abandonado no meio e a porta segue aberta. Resposta: mitigação: progresso marcável e segunda auditoria como fechamento; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| quem roda agente com memória quer saber se a ponte ficou aberta | desejabilidade | alta | baixa | configuração fictícia aberta e observação do primeiro passo | perseverar se o roteiro for seguido; pivotar a ordem se não for |
| regras locais classificam o sinal sem provar intenção | viabilidade | alta | média | inventários fictícios variados contra as regras | ajustar regra que afirmar além do sinal |
| frescor da versão conhecida é mantido até a validade declarada | factibilidade | média | média | conferir a validade no CI e registrar o atrito | pivotar o processo se o frescor travar |
| nota de exposição motiva corrigir em vez de só olhar | desejabilidade | alta | baixa | caso fictício com nota baixa e roteiro ao lado | reforçar o roteiro se a nota não mover a ação |
| CLI com código de saída entra no CI da equipe sem atrito | viabilidade | média | baixa | rodar a CLI em exemplo limpo e em exemplo aberto | simplificar a saída onde travar |
| relatório em Markdown basta como prova guardável | factibilidade | média | média | gerar o relatório do caso fictício e reler sem segredo | perseverar se o relatório fechar a prova |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: auditorias de ponte MCP concluídas com roteiro de correção executado e segunda auditoria limpa, sem achado crítico nem alto.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| desenvolvedor com agente local | fecha a ponte e gira o segredo na ordem do roteiro | roteiro ordenado com progresso marcável | o caso fictício termina em segunda auditoria limpa |
| equipe que revisa configuração | trava o CI quando surgir achado alto ou crítico | CLI com nota mínima e código de saída | exemplo aberto reprova e exemplo limpo aprova |
| mantenedor | atualiza regra de versão com fonte datada | frescor verificado no CI | a regra nova entra com teste e validade |
| dono do projeto | guarda o relatório sem segredo como prova da correção | relatório em Markdown redigido | o relatório relido não contém credencial |

## ESP-01 Produto: teste de porta falsa e sensibilidade de preço de Van Westendorp (passada de 29/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem exposição feita, sem amostra coletada e sem demanda, clique ou preço afirmado como fato. As duas práticas desta passada completam as nove do catálogo ESP-01 neste repo.

### Teste de porta falsa

Candidata ainda sem demanda provada: varredura local agendada que compara o inventário novo com o anterior e avisa quando surgir ponte nova sem autenticação ou memória alcançável pela rede. Ponto de entrada real na página da auditoria, junto ao roteiro de correção e rotação e ao relatório em Markdown para baixar, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: quem fechou a porta uma vez quer saber quando outra abrir, porque a ponte sem autenticação volta pelo padrão da ferramenta e envenena as sessões seguintes em silêncio.
- Limiar de decisão definido antes da exposição: construir só se, na janela registrada, os pedidos de aviso forem a maioria dos cliques e vierem de auditorias concluídas com o roteiro executado; expostos, cliques e pedidos anotados antes de decidir, sem configuração colada sair da máquina.
- Clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrança e sem coleta além do pedido.
- Registro do resultado: hipótese, limiar, expostos, cliques e pedidos anotados nesta seção ao fim da janela; sem exposição feita até 29/12/2026, nenhum número é afirmado e a decisão fica pendente da janela.
- Retirada do artefato: a porta sai do ar ao fim da janela do teste, construída ou não a candidata, sem manter promessa no lugar onde a necessidade aparece.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado declarado antes da coleta: auditoria recorrente da memória do agente para equipe, com inventário de servidores MCP e pontes HTTP, histórico de achados e roteiro de correção e rotação em português. Unidade de cobrança declarada: reais por mês, por equipe com agente de código. Perfil e tamanho da amostra: desenvolvedor e equipe que rodam agente com memória persistente e servidor MCP local ou em contêiner; amostra alvo declarada como estimativa de coleta: 20 respondentes desse perfil, sem amostra coletada até 29/12/2026. Fonte: CRAN, pacote pricesensitivitymeter, Van Westendorp Price Sensitivity Meter Analysis.

Quatro perguntas abertas, nesta ordem, sem valor sugerido na pergunta:
1. Barato demais a ponto de duvidar da qualidade: abaixo de que valor mensal por equipe você duvidaria que o inventário confere autenticação e versão sem exibir segredo algum?
2. Barato: a partir de que valor a auditoria recorrente pareceria barata diante de uma memória alterada por estranho envenenando cada sessão?
3. Caro: a partir de que valor ela começaria a parecer cara, mas ainda cogitável a cada servidor MCP novo ligado ao agente?
4. Caro demais para considerar: acima de que valor você nem cogitaria pagar e voltaria a confiar no padrão da ferramenta sem inventariar porta alguma?

- Respostas fora da ordem crescente entre as quatro perguntas são contadas como inválidas, registradas com a contagem e excluídas das curvas por critério declarado antes da coleta, sem correção silenciosa do valor respondido.
- Leitura: curvas acumuladas das quatro respostas sobre a mesma escala de preço; faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; ponto de indiferença e ponto ótimo lidos só como referência de percepção, nunca como demanda provada.
- Decisão final cruzada com custo de manter o conceito, margem necessária e teste real de compra antes de qualquer preço virar oferta; percepção de preço sozinha não autoriza cobrar.
- Registro do resultado: conceito, unidade, perfil, tamanho da amostra, respostas inválidas, curvas, os quatro pontos e a decisão tomada anotados nesta seção quando a coleta rodar; sem coleta feita até 29/12/2026, nenhuma faixa é afirmada.

## ESP-01 Produto: análise conjunta, MoSCoW, RICE, OKR e mapeamento de histórias (passada de 02/01/2027)

### Análise conjunta de escolha

Desenho de análise conjunta (conjoint analysis) deste produto, com atributos e níveis para a escolha da equipe com agente de memória persistente: cobertura da auditoria (só configuração MCP colada, configuração e inventário de portas, configuração, portas e pontes HTTP em contêiner), entrega do achado (nota e severidade, inventário sem segredos com achados por severidade, roteiro de correção e rotação em português com progresso marcável), recorrência (auditoria avulsa, auditoria recorrente com histórico de achados, recorrente com aviso de ponte nova), preço por equipe e por mês (três faixas em reais). Tarefas com três pacotes de auditoria e a opção de seguir sem auditar, que é como a ponte sem autenticação fica aberta hoje. A utilidade parcial separa cobertura de roteiro executável, e onde a recorrência com histórico sustenta preço por equipe. Nenhuma coleta feita: o desenho fica registrado para a pergunta de preço não nascer solta. Fonte do método: Green e Srinivasan, Conjoint Analysis in Consumer Research. Nenhum número de preferência é afirmado antes da coleta: atributo, nível e tarefa ficam declarados para a utilidade parcial nascer da escolha, e não de opinião sobre item solto.

### Priorização MoSCoW por prazo fixo

Prazo fixo que manda nesta priorização: ciclo de auditoria da memória do agente, com segunda auditoria limpa como critério de fechamento de cada rodada. Fonte do método: Clegg e Barker, MoSCoW prioritisation do método DSDM. Com data que não anda, a pergunta deixa de ser o que é bom e passa a ser o que precisa existir quando o prazo chegar.

Must have, sem o que o prazo chega e o produto falha: inventário sem segredos a partir da configuração MCP colada ou do inventário de portas, achados por severidade e nota, sem requisição de rede e sem exibir segredo.
Should have, importante e esperado, mas o prazo não quebra sem ele: roteiro de correção e rotação em português na ordem de execução, com progresso marcável e relatório guardável sem credencial.
Could have, entra se sobrar fôlego depois do Must e do Should provados: histórico de achados entre auditorias e aviso quando ponte nova aparecer no inventário seguinte.
Won't have neste ciclo, fora por decisão registrada e não por esquecimento: exploração da falha, scanner de rede e correção automática na máquina da equipe, porque auditar e orientar não é invadir nem mexer no ambiente alheio.

### Pontuação RICE

Pontuação RICE das iniciativas reais deste produto, na fórmula Reach vezes Impact vezes Confidence dividido por Effort. Reach é alcance estimado por trimestre, Impact segue a escala de 0,25 a 3, Confidence é percentual de confiança na estimativa e Effort é semanas-pessoa. Todos os números são estimativa de planejamento declarada para ordenar o trabalho, nunca métrica de usuário coletada, porque nenhuma telemetria de uso existe hoje neste produto. Fonte do método: Intercom, RICE scoring model.

| Iniciativa | Reach | Impact | Confidence | Effort | RICE | Leitura |
|---|---|---|---|---|---|---|
| roteiro de rotação por tipo de segredo exposto na ponte | 450 | 2 | 90% | 1 | 810 | fechar a porta sem girar o que vazou deixa a chave velha valendo |
| comparação entre auditorias mostrando o que abriu e o que fechou | 500 | 3 | 80% | 2 | 600 | ponte nova aberta depois da limpeza é o achado que a auditoria avulsa não vê |
| relatório guardável com a nota e os achados para a revisão da equipe | 600 | 1 | 90% | 1 | 540 | prova guardada é o que transforma auditoria em decisão registrada |
| inventário de pontes HTTP em contêiner além da configuração MCP | 400 | 2 | 70% | 2 | 280 | ponte em contêiner escapa de quem só lê o arquivo de configuração |
| exemplos de configuração segura por cliente MCP conhecido | 550 | 1 | 80% | 2 | 220 | exemplo certo encurta a correção de quem nunca configurou autenticação |

Ordenação resultante: 1º roteiro de rotação por tipo de segredo exposto na ponte (810); 2º comparação entre auditorias mostrando o que abriu e o que fechou (600); 3º relatório guardável com a nota e os achados para a revisão da equipe (540); 4º inventário de pontes HTTP em contêiner além da configuração MCP (280); 5º exemplos de configuração segura por cliente MCP conhecido (220). Limiar de corte deste ciclo: RICE de pelo menos 410; acima dele a iniciativa entra na fila do ciclo, abaixo espera a próxima rodada de pontuação, sem entrar por entusiasmo informal. Recalcular qualquer número pede registro nesta seção com motivo, para a ordenação não mudar em silêncio.

### OKR do ciclo

Objetivo: Memória do agente fechada para quem alcança a porta, com inventário do que estava aberto e rotação do que pode ter vazado, sem a auditoria virar o vazamento.
Resultados-chave: (1) linha de base hoje, auditoria com inventário, severidade e roteiro entregue, sem comparação entre rodadas; meta, comparação entregue mostrando ponte aberta e fechada entre auditorias, sem segredo no relatório. (2) linha de base hoje, nenhuma contagem publicada de padrões de ponte sem autenticação reconhecidos; meta, contagem publicada e 100% dos relatórios sem credencial, conferido por teste. (3) linha de base hoje, zero iniciativas acima do corte RICE entregues; meta, as três primeiras da ordenação entregues com CI verde e zero requisição de rede na auditoria.
KR de incidente evitado não entra: sem coleta de equipe, mede-se achado provado e segredo nunca exibido. Fonte do método: Doerr, Measure What Matters, sobre objetivos e resultados-chave.

### Mapeamento de histórias do usuário

Mapa de histórias (story mapping) deste produto, lido da esquerda para a direita na ordem em que a pessoa vive a tarefa. Espinha dorsal, as atividades em sequência: subir o agente com memória persistente, colar a configuração ou o inventário de portas, ler o que está aberto e a severidade, executar o roteiro marcando progresso e auditar de novo até fechar limpo. Fonte do método: Patton, User Story Mapping.

Esqueleto andante, a primeira fatia horizontal que atravessa a espinha inteira e já entrega valor de ponta a ponta: auditoria avulsa com inventário sem segredos, achados por severidade e roteiro em português, porque é o menor ciclo que já fecha a porta.
Fatias seguintes, em ordem de liberação e sempre cortando a espinha inteira em vez de aprofundar um ponto só: a fatia seguinte compara rodadas e guarda histórico de achados; depois vêm o inventário de pontes em contêiner e os exemplos de configuração segura, que ampliam a cobertura sem mudar o ciclo. História nova entra no mapa na atividade certa antes de entrar na fila, para nenhuma funcionalidade nascer fora da jornada de quem usa.
