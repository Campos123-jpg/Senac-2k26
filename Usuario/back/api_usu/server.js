import express from "express";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/usuarios", (req, res) => {
  res.json([
    { id: 1, nome: "João", idade: 30 },
    { id: 2, nome: "Maria", idade: 25 },
    { id: 3, nome: "José", idade: 40 },
  ]);
});

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});