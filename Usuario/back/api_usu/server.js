
import express from "express";
import cors from "cors";
import conexao from "./db.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ==========================================
// ROTA INICIAL E STATUS
// ==========================================

app.get("/", (req, res) => {
    res.send("API de usuários funcionando!");
});

app.get("/status", (req, res) => {
    res.status(200).json({
        status: "online"
    });
});

// ==========================================
// USUÁRIOS
// ==========================================

// Listar usuários
app.get("/usuarios", async (req, res) => {
    try {
        const [usuarios] = await conexao.query(
            "SELECT id, nome, email, criado_em FROM usuarios ORDER BY id DESC"
        );

        res.status(200).json(usuarios);

    } catch (erro) {
        console.error("Erro ao consultar usuários:", erro);

        res.status(500).json({
            mensagem: "Erro ao consultar usuários."
        });
    }
});

// Cadastrar usuário
app.post("/usuarios", async (req, res) => {
    try {
        const nome = req.body.nome?.trim();
        const email = req.body.email?.trim();

        if (!nome || !email) {
            return res.status(400).json({
                mensagem: "Nome e e-mail são obrigatórios."
            });
        }

        const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!emailValido) {
            return res.status(400).json({
                mensagem: "Informe um e-mail válido."
            });
        }

        const [resultado] = await conexao.query(
            "INSERT INTO usuarios (nome, email) VALUES (?, ?)",
            [nome, email]
        );

        res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            id: resultado.insertId,
            nome,
            email
        });

    } catch (erro) {
        console.error("Erro ao cadastrar usuário:", erro);

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        res.status(500).json({
            mensagem: "Erro ao cadastrar usuário."
        });
    }
});

// ==========================================
// CATEGORIAS
// ==========================================

// Listar categorias
app.get("/categorias", async (req, res) => {
    try {
        const [categorias] = await conexao.query(
            "SELECT * FROM categorias ORDER BY id DESC"
        );

        res.status(200).json(categorias);

    } catch (erro) {
        console.error("Erro ao consultar categorias:", erro);

        res.status(500).json({
            mensagem: "Erro ao consultar categorias."
        });
    }
});

// ==========================================
// PRODUTOS
// ==========================================

// Listar produtos e suas categorias
app.get("/produtos", async (req, res) => {
    try {
        const [produtos] = await conexao.query(`
            SELECT
                produtos.id,
                produtos.nome,
                produtos.preco,
                produtos.descricao,
                produtos.criado_em,
                produtos.categoria_id,
                categorias.nome AS categoria
            FROM produtos
            LEFT JOIN categorias
            ON produtos.categoria_id = categorias.id
            ORDER BY produtos.id DESC
        `);

        res.status(200).json(produtos);

    } catch (erro) {
        console.error("Erro ao consultar produtos:", erro);

        res.status(500).json({
            mensagem: "Erro ao consultar produtos."
        });
    }
});

// Cadastrar produto
app.post("/produtos", async (req, res) => {
    try {
        const nome = req.body.nome?.trim();
        const preco = Number(req.body.preco);
        const descricao = req.body.descricao?.trim() || null;
        const categoria_id = Number(req.body.categoria_id);

        if (!nome || !req.body.preco || !categoria_id) {
            return res.status(400).json({
                mensagem: "Preencha nome, preço e categoria."
            });
        }

        if (!Number.isFinite(preco) || preco <= 0) {
            return res.status(400).json({
                mensagem: "Informe um preço válido."
            });
        }

        const [resultado] = await conexao.query(
            `INSERT INTO produtos
            (nome, preco, descricao, categoria_id)
            VALUES (?, ?, ?, ?)`,
            [nome, preco, descricao, categoria_id]
        );

        res.status(201).json({
            mensagem: "Produto cadastrado com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);

        res.status(500).json({
            mensagem: "Erro ao cadastrar produto."
        });
    }
});

// Editar produto
app.put("/produtos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const nome = req.body.nome?.trim();
        const preco = Number(req.body.preco);
        const descricao = req.body.descricao?.trim() || null;
        const categoria_id = Number(req.body.categoria_id);

        if (!nome || !req.body.preco || !categoria_id) {
            return res.status(400).json({
                mensagem: "Preencha nome, preço e categoria."
            });
        }

        if (!Number.isFinite(preco) || preco <= 0) {
            return res.status(400).json({
                mensagem: "Informe um preço válido."
            });
        }

        // Verificar se o produto existe
        const [produto] = await conexao.query(
            "SELECT id FROM produtos WHERE id = ?",
            [id]
        );

        if (produto.length === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        // Atualizar produto
        await conexao.query(
            `UPDATE produtos
             SET nome = ?, preco = ?, descricao = ?, categoria_id = ?
             WHERE id = ?`,
            [nome, preco, descricao, categoria_id, id]
        );

        res.status(200).json({
            mensagem: "Produto atualizado com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);

        res.status(500).json({
            mensagem: "Erro ao atualizar produto."
        });
    }
});

// Excluir produto
app.delete("/produtos/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await conexao.query(
            "DELETE FROM produtos WHERE id = ?",
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        res.status(200).json({
            mensagem: "Produto excluído com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);

        res.status(500).json({
            mensagem: "Erro ao excluir produto."
        });
    }
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});
