
const API_URL = "http://localhost:3000/produtos";

const formulario = document.getElementById("formProduto");
const listaProdutos = document.getElementById("listaProdutos");
const mensagem = document.getElementById("mensagem");

async function buscarProdutos() {
    try {
        const resposta = await fetch(API_URL);
        const produtos = await resposta.json();

        listaProdutos.innerHTML = "";

        if (produtos.length === 0) {
            listaProdutos.textContent = "Nenhum produto cadastrado.";
            return;
        }

        produtos.forEach((produto) => {
            const item = document.createElement("div");

            const nome = document.createElement("h3");
            nome.textContent = produto.nome;

            const preco = document.createElement("p");
            preco.textContent = `Preço: R$ ${Number(produto.preco).toFixed(2)}`;

            const descricao = document.createElement("p");
            descricao.textContent = produto.descricao || "Sem descrição.";

            item.append(nome, preco, descricao);
            listaProdutos.appendChild(item);
        });

    } catch (erro) {
        mensagem.textContent = "Erro ao carregar produtos.";
    }
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const produto = {
        nome: document.getElementById("nome").value,
        preco: document.getElementById("preco").value,
        descricao: document.getElementById("descricao").value
    };

    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produto)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            mensagem.textContent = resultado.mensagem;
            return;
        }

        mensagem.textContent = resultado.mensagem;
        formulario.reset();

        buscarProdutos();

    } catch (erro) {
        mensagem.textContent = "Erro ao cadastrar produto.";
    }
});

buscarProdutos();
