import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import "./App.css";

const API = "http://localhost:3000";

function App() {
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [produtos, setProdutos] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  const [movimentacoes, setMovimentacoes] = useState([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [tipoMovimentacao, setTipoMovimentacao] = useState("ENTRADA");
  const [quantidade, setQuantidade] = useState("");
  const [erroMovimentacao, setErroMovimentacao] = useState("");
  const [processando, setProcessando] = useState(false);

  const totalProdutos = produtos.length;

  const totalUnidades = produtos.reduce(
    (total, produto) => total + produto.estoque,
    0
  );

  const produtosEstoqueBaixo = produtos.filter(
    (produto) => produto.estoque <= 5
  ).length;

  const valorTotalEstoque = produtos.reduce(
  (total, produto) => total + produto.preco * produto.estoque,
  0
);

 const categorias = [
  ...new Set(produtos.map((produto) => produto.categoria))
].sort();

const produtosFiltrados = produtos.filter((produto) => {
  const correspondeNome = produto.nome
    .toLowerCase()
    .includes(pesquisa.toLowerCase());

  const correspondeCategoria =
    categoriaFiltro === "" ||
    produto.categoria === categoriaFiltro;

  return correspondeNome && correspondeCategoria;
});

const dadosEstoqueCategoria = categorias.map((categoria) => ({
  categoria: categoria,
  quantidade: produtos
    .filter((produto) => produto.categoria === categoria)
    .reduce((total, produto) => total + produto.estoque, 0)
}));

const totalEntradas = movimentacoes
  .filter((movimentacao) => movimentacao.tipo === "ENTRADA")
  .reduce((total, movimentacao) => total + movimentacao.quantidade, 0);

const totalSaidas = movimentacoes
  .filter((movimentacao) => movimentacao.tipo === "SAIDA")
  .reduce((total, movimentacao) => total + movimentacao.quantidade, 0);

const dadosMovimentacoes = [
  { tipo: "Entradas", quantidade: totalEntradas },
  { tipo: "Saídas", quantidade: totalSaidas }
];

const coresMovimentacoes = ["#16a34a", "#c2410c"];

  function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  async function carregarProdutos() {
    try {
      const resposta = await fetch(`${API}/produtos`);

      if (!resposta.ok) {
        throw new Error("Erro ao buscar produtos");
      }

      const dados = await resposta.json();
      setProdutos(dados);
    } catch (erro) {
      console.error(erro);
      setMensagem("Erro ao carregar produtos.");
    }
  }

  async function carregarMovimentacoes() {
    try {
      const resposta = await fetch(`${API}/movimentacoes`);

      if (!resposta.ok) {
        throw new Error("Erro ao buscar movimentações");
      }

      const dados = await resposta.json();
      setMovimentacoes(dados);
    } catch (erro) {
      console.error(erro);
      setMensagem("Erro ao carregar movimentações.");
    }
  }

  useEffect(() => {
    carregarProdutos();
    carregarMovimentacoes();
  }, []);

  async function cadastrarProduto(e) {
    e.preventDefault();

    try {
      const resposta = await fetch(`${API}/produtos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome: nome.trim(),
          categoria: categoria.trim(),
          preco: Number(preco.replace(",", ".")),
          estoque: Number(estoque)
        })
      });

      if (!resposta.ok) {
        const dados = await resposta.json();
        throw new Error(dados.erro || "Erro ao cadastrar produto");
      }

      setMensagem("Produto cadastrado com sucesso!");

      setNome("");
      setCategoria("");
      setPreco("");
      setEstoque("");

      await carregarProdutos();
    } catch (erro) {
      console.error(erro);
      setMensagem(erro.message);
    }
  }

  async function excluirProduto(id) {
    const confirmar = window.confirm(
      "Tem certeza que deseja excluir este produto?"
    );

    if (!confirmar) return;

    try {
      const resposta = await fetch(`${API}/produtos/${id}`, {
        method: "DELETE"
      });

      if (!resposta.ok) {
        throw new Error("Erro ao excluir produto");
      }

      setMensagem("Produto excluído com sucesso!");

      await carregarProdutos();
      await carregarMovimentacoes();
    } catch (erro) {
      console.error(erro);
      setMensagem("Erro ao excluir produto.");
    }
  }

  async function editarProduto(produto) {
    const novoNome = window.prompt(
      "Nome do produto:",
      produto.nome
    );

    if (novoNome === null) return;

    const novaCategoria = window.prompt(
      "Categoria:",
      produto.categoria
    );

    if (novaCategoria === null) return;

    const novoPreco = window.prompt(
      "Preço:",
      produto.preco
    );

    if (novoPreco === null) return;

    const novoEstoque = window.prompt(
      "Estoque:",
      produto.estoque
    );

    if (novoEstoque === null) return;

    const precoNumero = Number(novoPreco.replace(",", "."));
    const estoqueNumero = Number(novoEstoque);

    if (
      !novoNome.trim() ||
      !novaCategoria.trim() ||
      !novoPreco.trim() ||
      !novoEstoque.trim() ||
      !Number.isFinite(precoNumero) ||
      precoNumero < 0 ||
      !Number.isInteger(estoqueNumero) ||
      estoqueNumero < 0
    ) {
      setMensagem("Preencha os campos com valores válidos.");
      return;
    }

    try {
      const resposta = await fetch(
        `${API}/produtos/${produto.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            nome: novoNome.trim(),
            descricao: produto.descricao,
            categoria: novaCategoria.trim(),
            preco: precoNumero,
            estoque: estoqueNumero
          })
        }
      );

      if (!resposta.ok) {
        const dados = await resposta.json();
        throw new Error(dados.erro || "Erro ao editar produto");
      }

      setMensagem("Produto atualizado com sucesso!");

      await carregarProdutos();
      await carregarMovimentacoes();
    } catch (erro) {
      console.error(erro);
      setMensagem(erro.message);
    }
  }

  function abrirMovimentacao(produto, tipo) {
    setProdutoSelecionado(produto);
    setTipoMovimentacao(tipo);
    setQuantidade("");
    setErroMovimentacao("");
  }

  function fecharMovimentacao() {
    setProdutoSelecionado(null);
    setQuantidade("");
    setErroMovimentacao("");
  }

  async function realizarMovimentacao(e) {
    e.preventDefault();

    if (!produtoSelecionado || processando) return;

    const quantidadeNumero = Number(quantidade);

    if (
      !Number.isInteger(quantidadeNumero) ||
      quantidadeNumero <= 0
    ) {
      setErroMovimentacao(
        "Informe uma quantidade inteira maior que zero."
      );
      return;
    }

    if (
      tipoMovimentacao === "SAIDA" &&
      quantidadeNumero > produtoSelecionado.estoque
    ) {
      setErroMovimentacao(
        "Estoque insuficiente para realizar a saída."
      );
      return;
    }

    setProcessando(true);
    setErroMovimentacao("");

    try {
      const resposta = await fetch(
        `${API}/produtos/${produtoSelecionado.id}/movimentacoes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            tipo: tipoMovimentacao,
            quantidade: quantidadeNumero
          })
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.erro || "Erro ao realizar movimentação"
        );
      }

      setMensagem(
        tipoMovimentacao === "ENTRADA"
          ? "Entrada de estoque realizada com sucesso!"
          : "Saída de estoque realizada com sucesso!"
      );

      fecharMovimentacao();

      await carregarProdutos();
      await carregarMovimentacoes();
    } catch (erro) {
      console.error(erro);
      setErroMovimentacao(erro.message);
    } finally {
      setProcessando(false);
    }
  }

  return (
    <div className="container">
      <h1>Sistema de Gerenciamento de Estoque</h1>
      <p>Controle seus produtos de forma simples.</p>

    <div className="painel-resumo">
  <div className="card-resumo">
    <h3>Produtos Cadastrados</h3>
    <strong>{totalProdutos}</strong>
  </div>

  <div className="card-resumo">
    <h3>Unidades em Estoque</h3>
    <strong>{totalUnidades}</strong>
  </div>

  <div className="card-resumo alerta">
    <h3>Estoque Baixo</h3>
    <strong>{produtosEstoqueBaixo}</strong>
  </div>

  <div className="card-resumo valor-estoque">
    <h3>Valor Total do Estoque</h3>
    <strong>{formatarPreco(valorTotalEstoque)}</strong>
  </div>
</div>
<div className="painel-graficos">
  <div className="card-grafico">
    <h3>Estoque por Categoria</h3>

    {dadosEstoqueCategoria.length === 0 ? (
      <p>Nenhum produto cadastrado.</p>
    ) : (
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={dadosEstoqueCategoria}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="categoria" />

          <YAxis allowDecimals={false} />

          <Tooltip />

          <Legend />

          <Bar
            dataKey="quantidade"
            name="Unidades em estoque"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    )}
  </div>

  <div className="card-grafico">
    <h3>Entradas e Saídas de Estoque</h3>

    {totalEntradas + totalSaidas === 0 ? (
      <p>Nenhuma movimentação registrada.</p>
    ) : (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={dadosMovimentacoes}
            dataKey="quantidade"
            nameKey="tipo"
            cx="50%"
            cy="45%"
            innerRadius={50}
            outerRadius={90}
            paddingAngle={3}
            label
          >
            {dadosMovimentacoes.map((item, index) => (
              <Cell
                key={item.tipo}
                fill={coresMovimentacoes[index]}
              />
            ))}
          </Pie>

          <Tooltip />

          <Legend />
        </PieChart>
      </ResponsiveContainer>
    )}
  </div>
</div>
      <h2>Cadastro de Produtos</h2>

      <form onSubmit={cadastrarProduto}>
        <input
          type="text"
          placeholder="Nome do produto"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Preço"
          min="0"
          step="0.01"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Quantidade em estoque"
          min="0"
          step="1"
          value={estoque}
          onChange={(e) => setEstoque(e.target.value)}
          required
        />

        <button type="submit">
          Cadastrar Produto
        </button>
      </form>

      {mensagem && (
        <p className="mensagem" role="status">
          {mensagem}
        </p>
      )}

      <h2>Produtos Cadastrados</h2>

     <div className="filtros-produtos">
  <input
    type="text"
    placeholder="Pesquisar produto pelo nome..."
    value={pesquisa}
    onChange={(e) => setPesquisa(e.target.value)}
    className="campo-pesquisa"
  />

  <select
    className="filtro-categoria"
    value={categoriaFiltro}
    onChange={(e) => setCategoriaFiltro(e.target.value)}
  >
    <option value="">Todas as categorias</option>

    {categorias.map((categoria) => (
      <option key={categoria} value={categoria}>
        {categoria}
      </option>
    ))}
  </select>

  <button
    type="button"
    className="btn-limpar-filtros"
    onClick={() => {
      setPesquisa("");
      setCategoriaFiltro("");
    }}
  >
    Limpar filtros
  </button>
</div>

      {produtosFiltrados.length === 0 ? (
        <p>Nenhum produto encontrado.</p>
      ) : (
        <div className="tabela-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {produtosFiltrados.map((produto) => (
                <tr key={produto.id}>
                  <td>{produto.id}</td>
                  <td>{produto.nome}</td>
                  <td>{produto.categoria}</td>
                  <td>{formatarPreco(produto.preco)}</td>

                  <td>
                    {produto.estoque <= 5 ? (
                      <span className="estoque-baixo">
                        {produto.estoque} - Estoque baixo!
                      </span>
                    ) : (
                      <span className="estoque-normal">
                        {produto.estoque} - Normal
                      </span>
                    )}
                  </td>

                  <td>
                    <div className="acoes-produto">
                      <button
                        type="button"
                        className="btn-entrada"
                        onClick={() =>
                          abrirMovimentacao(produto, "ENTRADA")
                        }
                      >
                        + Entrada
                      </button>

                      <button
                        type="button"
                        className="btn-saida"
                        onClick={() =>
                          abrirMovimentacao(produto, "SAIDA")
                        }
                        disabled={produto.estoque === 0}
                      >
                        - Saída
                      </button>

                      <button
                        type="button"
                        className="btn-editar"
                        onClick={() => editarProduto(produto)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="btn-excluir"
                        onClick={() => excluirProduto(produto.id)}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="historico-section">
        <h2>Histórico de Movimentações</h2>

        {movimentacoes.length === 0 ? (
          <p>Nenhuma movimentação registrada.</p>
        ) : (
          <div className="tabela-container">
            <table className="tabela-historico">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Produto</th>
                  <th>Tipo</th>
                  <th>Quantidade</th>
                  <th>Estoque anterior</th>
                  <th>Estoque posterior</th>
                  <th>Data e hora</th>
                </tr>
              </thead>

              <tbody>
                {movimentacoes.map((movimentacao) => (
                  <tr key={movimentacao.id}>
                    <td>{movimentacao.id}</td>
                    <td>{movimentacao.produtoNome}</td>

                    <td>
                      <span
                        className={
                          movimentacao.tipo === "ENTRADA"
                            ? "tipo-entrada"
                            : "tipo-saida"
                        }
                      >
                        {movimentacao.tipo === "ENTRADA"
                          ? "Entrada"
                          : "Saída"}
                      </span>
                    </td>

                    <td>
                      {movimentacao.tipo === "ENTRADA"
                        ? "+"
                        : "-"}
                      {movimentacao.quantidade}
                    </td>

                    <td>{movimentacao.estoqueAntes}</td>
                    <td>{movimentacao.estoqueDepois}</td>

                    <td>
                      {new Date(
                        movimentacao.criadoEm
                      ).toLocaleString("pt-BR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {produtoSelecionado && (
        <div className="modal-overlay">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-movimentacao"
          >
            <h2 id="titulo-movimentacao">
              {tipoMovimentacao === "ENTRADA"
                ? "Entrada de Estoque"
                : "Saída de Estoque"}
            </h2>

            <p>
              Produto: <strong>{produtoSelecionado.nome}</strong>
            </p>

            <p>
              Estoque atual:{" "}
              <strong>
                {produtoSelecionado.estoque} unidades
              </strong>
            </p>

            <form
              className="form-modal"
              onSubmit={realizarMovimentacao}
            >
              <label htmlFor="quantidade-movimentacao">
                Quantidade
              </label>

              <input
                id="quantidade-movimentacao"
                type="number"
                min="1"
                step="1"
                placeholder="Informe a quantidade"
                value={quantidade}
                onChange={(e) =>
                  setQuantidade(e.target.value)
                }
                disabled={processando}
                autoFocus
                required
              />

              {erroMovimentacao && (
                <p className="mensagem-erro" role="alert">
                  {erroMovimentacao}
                </p>
              )}

              <div className="modal-acoes">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={fecharMovimentacao}
                  disabled={processando}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className={
                    tipoMovimentacao === "ENTRADA"
                      ? "btn-entrada"
                      : "btn-saida"
                  }
                  disabled={processando}
                >
                  {processando
                    ? "Processando..."
                    : "Confirmar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;