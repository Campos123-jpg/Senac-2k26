import express from "express";
import cors from "cors";
import conexao from "./db.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Verificar se a API está funcionando
app.get("/", (req, res) => {
    res.send("API de usuários funcionando!");
});

app.get("/status", (req, res) => {
    res.status(200).json({ status: "online" });
});

// Listar usuários cadastrados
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

// Cadastrar um novo usuário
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

// Iniciar servidor
app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});
