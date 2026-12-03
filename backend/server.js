const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

require("dotenv").config();

const app = express();
const prisma = new PrismaClient();

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Sistema de Estoque - Backend funcionando!");
});

app.get("/produtos", async (req, res) => {
  try {
    const produtos = await prisma.produto.findMany();
    res.json(produtos);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Erro ao buscar produtos"
    });
  }
});

app.post("/produtos", async (req, res) => {
  try {
    const { nome, descricao, categoria, preco, estoque } = req.body;

    if (
      typeof nome !== "string" || !nome.trim() ||
      typeof categoria !== "string" || !categoria.trim() ||
      typeof preco !== "number" || !Number.isFinite(preco) || preco < 0 ||
      !Number.isInteger(estoque) || estoque < 0 ||
      (descricao != null && typeof descricao !== "string")
    ) {
      return res.status(400).json({
        erro: "Informe nome, categoria, preço e estoque válidos."
      });
    }

    const produto = await prisma.produto.create({
      data: {
        nome: nome.trim(),
        descricao: descricao || null,
        categoria: categoria.trim(),
        preco,
        estoque
      }
    });

    res.status(201).json(produto);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Erro ao cadastrar produto"
    });
  }
});

app.put("/produtos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, descricao, categoria, preco, estoque } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        erro: "ID inválido"
      });
    }

    if (
      typeof nome !== "string" || !nome.trim() ||
      typeof categoria !== "string" || !categoria.trim() ||
      typeof preco !== "number" || !Number.isFinite(preco) || preco < 0 ||
      !Number.isInteger(estoque) || estoque < 0 ||
      (descricao != null && typeof descricao !== "string")
    ) {
      return res.status(400).json({
        erro: "Dados do produto inválidos"
      });
    }

    const produtoAtualizado = await prisma.$transaction(async (tx) => {
      const produtoExistente = await tx.produto.findUnique({
        where: { id }
      });

      if (!produtoExistente) {
        throw new Error("PRODUTO_NAO_ENCONTRADO");
      }

      const atualizado = await tx.produto.update({
        where: { id },
        data: {
          nome: nome.trim(),
          descricao: descricao || null,
          categoria: categoria.trim(),
          preco,
          estoque
        }
      });

      if (estoque !== produtoExistente.estoque) {
        await tx.movimentacao.create({
          data: {
            produtoId: id,
            produtoNome: atualizado.nome,
            tipo: estoque > produtoExistente.estoque
              ? "ENTRADA"
              : "SAIDA",
            quantidade: Math.abs(
              estoque - produtoExistente.estoque
            ),
            estoqueAntes: produtoExistente.estoque,
            estoqueDepois: estoque
          }
        });
      }

      return atualizado;
    }, {
      isolationLevel: "Serializable"
    });

    res.json(produtoAtualizado);
  } catch (erro) {
    if (erro.message === "PRODUTO_NAO_ENCONTRADO") {
      return res.status(404).json({
        erro: "Produto não encontrado"
      });
    }

    if (erro.code === "P2034") {
      return res.status(409).json({
        erro: "Conflito de atualização. Tente novamente."
      });
    }

    console.error(erro);
    res.status(500).json({
      erro: "Erro ao atualizar produto"
    });
  }
});

app.delete("/produtos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        erro: "ID inválido"
      });
    }

    const produto = await prisma.produto.findUnique({
      where: { id }
    });

    if (!produto) {
      return res.status(404).json({
        erro: "Produto não encontrado"
      });
    }

    await prisma.produto.delete({
      where: { id }
    });

    res.json({
      mensagem: "Produto excluído com sucesso"
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Erro ao excluir produto"
    });
  }
});

app.post("/produtos/:id/movimentacoes", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { tipo, quantidade } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        erro: "ID inválido"
      });
    }

    if (tipo !== "ENTRADA" && tipo !== "SAIDA") {
      return res.status(400).json({
        erro: "Tipo de movimentação inválido"
      });
    }

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      return res.status(400).json({
        erro: "Informe uma quantidade inteira maior que zero"
      });
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const produto = await tx.produto.findUnique({
        where: { id }
      });

      if (!produto) {
        throw new Error("PRODUTO_NAO_ENCONTRADO");
      }

      if (tipo === "SAIDA" && quantidade > produto.estoque) {
        throw new Error("ESTOQUE_INSUFICIENTE");
      }

      const estoqueAntes = produto.estoque;

      const estoqueDepois = tipo === "ENTRADA"
        ? estoqueAntes + quantidade
        : estoqueAntes - quantidade;

      if (estoqueDepois > 2147483647) {
        throw new Error("LIMITE_ESTOQUE");
      }

      const produtoAtualizado = await tx.produto.update({
        where: { id },
        data: {
          estoque: estoqueDepois
        }
      });

      const movimentacao = await tx.movimentacao.create({
        data: {
          produtoId: id,
          produtoNome: produto.nome,
          tipo,
          quantidade,
          estoqueAntes,
          estoqueDepois
        }
      });

      return {
        produto: produtoAtualizado,
        movimentacao
      };
    }, {
      isolationLevel: "Serializable"
    });

    res.status(201).json({
      mensagem: "Movimentação realizada com sucesso",
      ...resultado
    });

  } catch (erro) {
    if (erro.message === "PRODUTO_NAO_ENCONTRADO") {
      return res.status(404).json({
        erro: "Produto não encontrado"
      });
    }

    if (erro.message === "ESTOQUE_INSUFICIENTE") {
      return res.status(400).json({
        erro: "Estoque insuficiente para realizar a saída"
      });
    }

    if (erro.message === "LIMITE_ESTOQUE") {
      return res.status(400).json({
        erro: "Limite de estoque excedido"
      });
    }

    if (erro.code === "P2034") {
      return res.status(409).json({
        erro: "Conflito de movimentação. Tente novamente."
      });
    }

    console.error(erro);
    res.status(500).json({
      erro: "Erro ao realizar movimentação"
    });
  }
});

app.get("/movimentacoes", async (req, res) => {
  try {
    const movimentacoes = await prisma.movimentacao.findMany({
      orderBy: [
        { criadoEm: "desc" },
        { id: "desc" }
      ]
    });

    res.json(movimentacoes);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Erro ao buscar movimentações"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});