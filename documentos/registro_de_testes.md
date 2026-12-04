# Registro de testes — Sistema de Gerenciamento de Estoque V2.0

## 1. Objetivo

Registrar os testes realizados durante o desenvolvimento da segunda versão do sistema, garantindo o funcionamento das funcionalidades existentes e das novas implementações.

## 2. Testes iniciais — Ambiente de desenvolvimento

| Teste realizado | Resultado |
|---|---|
| Verificação do repositório Git | Aprovado |
| Inicialização do Docker | Aprovado |
| Inicialização do PostgreSQL | Aprovado |
| Inicialização do backend | Aprovado |
| Inicialização do frontend | Aprovado |
| Acesso ao sistema pelo navegador | Aprovado |

## 3. Testes das novas funcionalidades

| Funcionalidade | Status |
|---|---|
| Entrada de estoque | Pendente |
| Saída de estoque | Pendente |
| Histórico de movimentações | Pendente |
| Filtros por categoria | Pendente |
| Valor total do estoque | Pendente |
| Gráficos no dashboard | Pendente |
| Exportação de relatórios CSV | Pendente |
| Edição por janela personalizada | Pendente |
| Modo claro e escuro | Pendente |
| Reformulação visual | Pendente |
| Responsividade | Pendente |

## 4. Registro de erros e correções

Nenhum erro identificado durante a preparação inicial do ambiente.

Esta seção será atualizada conforme os testes e as implementações forem realizados.

## 5. Conclusão parcial

O ambiente de desenvolvimento está funcionando e preparado para receber as novas funcionalidades da versão 2.0.

## 6. Testes do backend de movimentações

Data: 03/12/2026.

Produto utilizado: Mouse Gamer RBG (ID 5).

| Teste | Resultado esperado | Status |
|---|---|---|
| Entrada de 5 unidades | Estoque de 15 para 20 unidades | Aprovado |
| Saída de 2 unidades | Estoque de 20 para 18 unidades | Aprovado |
| Tentativa de saída de 50 unidades | Operação bloqueada por estoque insuficiente | Aprovado |
| Consulta do histórico | Exibição das entradas e saídas realizadas | Aprovado |

### Erro identificado durante a implementação

Durante a geração do Prisma Client, ocorreu o erro EPERM: operation not permitted.

A causa provável foi a utilização dos arquivos do Prisma pelo backend enquanto o servidor estava em execução.

### Solução aplicada

- Interrupção temporária do backend.
- Execução do comando npx.cmd prisma generate.
- Reinicialização do backend.

### Decisões de engenharia

- Criação da tabela Movimentacao no PostgreSQL.
- Relacionamento entre produtos e movimentações.
- Utilização de transações para garantir a consistência dos dados.
- Validação das quantidades movimentadas.
- Bloqueio de operações que resultariam em estoque negativo.
- Preservação do histórico após a exclusão de produtos.

### Conclusão

Os testes das operações de movimentação no backend foram aprovados conforme as verificações realizadas durante o desenvolvimento.

A integração dessas funcionalidades com o frontend permanece pendente.

## 7. Testes de movimentações no frontend

Data: 03/12/2026.

Produto utilizado: Mouse Gamer RBG (ID 5).

| Teste | Resultado obtido | Status |
|---|---|---|
| Janela personalizada | Janela exibida corretamente e centralizada | Aprovado |
| Entrada de 5 unidades | Estoque atualizado de 18 para 23 | Aprovado |
| Saída de 3 unidades | Estoque atualizado de 23 para 20 | Aprovado |
| Tentativa de saída de 50 unidades | Operação bloqueada por estoque insuficiente | Aprovado |
| Persistência dos dados | Estoque e histórico mantidos após atualizar a página | Aprovado |

### Melhorias implementadas

- Botões de entrada e saída de estoque.
- Janela personalizada para movimentações.
- Validação das quantidades informadas.
- Atualização automática dos indicadores.
- Histórico de movimentações integrado ao frontend.
- Diferenciação visual entre entradas e saídas.
- Ajustes de responsividade no CSS.

### Erros identificados

Nenhum erro identificado durante os testes realizados.

### Conclusão

As funcionalidades de entrada e saída de estoque e histórico de movimentações foram implementadas e aprovadas nos testes realizados. A integração entre React, Express, Prisma e PostgreSQL está funcionando para as operações verificadas.

## 8. Testes de filtros e valor total do estoque

Data: 03/12/2026.

| Teste | Resultado obtido | Status |
|---|---|---|
| Filtro por categoria | Exibição dos produtos da categoria selecionada | Aprovado |
| Combinação de filtros | Pesquisa por nome e categoria funcionando simultaneamente | Aprovado |
| Limpeza dos filtros | Exibição de todos os produtos | Aprovado |
| Pesquisa inexistente | Mensagem informando que nenhum produto foi encontrado | Aprovado |
| Indicadores durante a filtragem | Valores gerais mantidos | Aprovado |
| Cálculo do valor total | Soma dos preços multiplicados pelas quantidades | Aprovado |
| Entrada de estoque | Aumento automático do valor total em R$ 178,00 | Aprovado |
| Saída de estoque | Redução automática do valor total em R$ 178,00 | Aprovado |

### Problema identificado

O card de valor total do estoque inicialmente apareceu abaixo dos demais indicadores.

### Solução aplicada

Reposicionamento do quarto card dentro da estrutura painel-resumo no arquivo App.jsx.

### Decisões de engenharia

- Cálculo do valor total diretamente no frontend.
- Geração automática da lista de categorias.
- Combinação dos filtros por nome e categoria.
- Inclusão de um botão para limpar os filtros.
- Manutenção dos indicadores gerais durante a filtragem.
- Diferenciação de categorias cadastradas com nomes distintos.
- Formatação monetária no padrão brasileiro.

### Conclusão

As funcionalidades de filtro por categoria e valor total do estoque foram implementadas e aprovadas nos testes realizados, sem necessidade de alterações no backend ou no banco de dados.