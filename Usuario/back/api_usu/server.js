
import express from "express";
import cors from "cors";
import conexao from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());
const port = process.env.PORT || 3000;

const usuarios = document.getElementById("usuarios");

async function buscarUsuarios() {
    const resultado = await fetch("http://localhost:3000/usuarios");
    const data = await resultado.json();
    usuarios.innerHTML = "";

    data.forEach(element => {
        const usuarioDiv = document.createElement("div");
        usuarioDiv.innerHTML = `
            <strong>ID:</strong> ${element.id} <br>
            <strong>Nome:</strong> ${element.nome} <br>
            <strong>Email:</strong> ${element.email} <br>
            <strong>Criado em:</strong> ${element.criado_em} <br>
            <hr>
        `;
        usuarios.appendChild(usuarioDiv);
    });
}
    
    

app.use(cors());
app.use(express.json());



// Rota inicial
app.get("/", (req, res) => {
    res.send("API de usuários funcionando!");
});

// Consultar usuários cadastrados
app.get("/usuarios", async (req, res) => {
    try {
        const [usuarios] = await conexao.query(
            "SELECT id, nome, email, criado_em FROM usuarios"
        );

        res.json(usuarios);

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            mensagem: "Erro ao consultar usuários."
        });
    }
});

app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});
