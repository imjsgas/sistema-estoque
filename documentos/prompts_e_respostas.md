# Registro de utilização de inteligência artificial — V2.0

## 1. Identificação

- Projeto: Sistema de Gerenciamento de Estoque.
- Versão: 2.0.
- Ferramenta de IA: ChatGPT.
- Finalidade: auxiliar no desenvolvimento, implementação de funcionalidades, melhorias visuais e correção de erros.

## 2. Registro das interações

### Registro 01 — Planejamento das novas funcionalidades

**Prompt utilizado (original):**

> Quero implementar estas funcionalidades na versão 2.0: Entrada e saída de estoque, Histórico de movimentações, Filtros por categoria, Valor total do estoque, Gráficos no dashboard, Exportação de relatórios, Edição por janela personalizada, Modo claro e escuro. Vamos fazer passo a passo.

**Resposta da IA (resumo):**

A inteligência artificial sugeriu um planejamento incremental para a segunda versão do sistema, mantendo as tecnologias utilizadas anteriormente e organizando o desenvolvimento em etapas.

Também sugeriu a realização de testes e commits individuais para cada funcionalidade implementada, além da utilização do formato CSV para exportação de relatórios.

**Decisão de engenharia:**

Manter a arquitetura original do projeto e implementar as novas funcionalidades progressivamente, evitando comprometer o funcionamento da primeira versão.

**Resultado:**

Planejamento da versão 2.0 elaborado e ambiente de desenvolvimento iniciado.

### Registro 02 — Implementação das movimentações de estoque

**Contexto da interação:**

Foi fornecido à inteligência artificial o código original do arquivo `schema.prisma` para análise e implementação da estrutura de movimentações.

**Resposta da IA (resumo):**

A IA sugeriu a criação do modelo Movimentacao e do enum TipoMovimentacao, estabelecendo um relacionamento com o modelo Produto.

**Decisão de engenharia:**

Preservar o histórico de movimentações mesmo após a exclusão de um produto.

**Resultado:**

Estrutura do banco de dados atualizada e migration aplicada com sucesso.

### Registro 03 — Correção do erro do Prisma

**Problema apresentado:**

EPERM: operation not permitted, rename query_engine-windows.dll.node.

**Resposta da IA (resumo):**

A IA identificou como causa provável a utilização dos arquivos do Prisma pelo backend em execução.

Foi recomendada a interrupção temporária do servidor, seguida pela geração do Prisma Client e reinicialização do backend.

**Resultado:**

Problema corrigido sem necessidade de recriar o banco de dados ou atualizar a versão do Prisma.

### Registro 04 — Implementação das rotas do backend

**Contexto da interação:**

Foi fornecido o código original do arquivo server.js para implementação das operações de entrada, saída e consulta de movimentações.

**Resposta da IA (resumo):**

A IA forneceu uma versão atualizada do backend, preservando as funcionalidades anteriores e acrescentando as seguintes rotas:

- POST /produtos/:id/movimentacoes
- GET /movimentacoes

**Decisões de engenharia:**

- Utilização de transações do Prisma.
- Validação das quantidades informadas.
- Bloqueio de estoque negativo.
- Registro automático das movimentações.
- Tratamento de conflitos de atualização.
- Preservação do histórico de produtos excluídos.

**Resultado:**

Backend atualizado e testes de entrada, saída, bloqueio de estoque negativo e consulta do histórico aprovados conforme as confirmações durante o desenvolvimento.

### Registro 05 — Implementação das movimentações no frontend

**Contexto da interação:**

Foi fornecido à inteligência artificial o código completo do arquivo App.jsx para integração das funcionalidades de movimentação de estoque.

**Resposta da IA (resumo):**

A IA forneceu uma versão atualizada do arquivo App.jsx, mantendo as funcionalidades anteriores e implementando:

- Botões de entrada e saída de estoque.
- Janela personalizada para movimentações.
- Validação das quantidades.
- Bloqueio de estoque negativo.
- Integração com as novas rotas do backend.
- Histórico de movimentações.
- Atualização automática dos indicadores.

**Resultado:**

Implementação concluída e funcionalidades aprovadas nos testes realizados.

### Registro 06 — Estilização das novas funcionalidades

**Contexto da interação:**

Foi fornecido à inteligência artificial o código original do arquivo App.css.

**Resposta da IA (resumo):**

A IA forneceu uma versão atualizada do CSS, preservando a identidade visual existente e acrescentando a estilização dos novos componentes.

**Decisões de engenharia:**

- Utilização da cor verde para entradas.
- Utilização da cor laranja para saídas.
- Centralização da janela de movimentações.
- Aumento da largura máxima do sistema de 900px para 1200px.
- Adaptação da interface para diferentes tamanhos de tela.
- Diferenciação visual das movimentações.
- Inclusão de mensagens de erro e confirmação.

**Resultado:**

Interface atualizada e janela de movimentações exibida corretamente.

### Registro 07 — Testes de integração

**Resposta da IA (resumo):**

A IA orientou a realização de cinco testes diretamente pela interface do sistema:

- Exibição da janela personalizada.
- Entrada de estoque.
- Saída de estoque.
- Bloqueio de estoque negativo.
- Persistência dos dados após atualizar a página.

**Resultado:**

Todos os cinco testes foram aprovados conforme as verificações realizadas durante o desenvolvimento.