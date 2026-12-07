const API_URL = "http://localhost:3000/usuarios";

const formulario = document.getElementById("cadastroForm");
const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");
const botaoCadastrar = document.getElementById("botaoCadastrar");
const botaoAtualizar = document.getElementById("botaoAtualizar");
const listaUsuarios = document.getElementById("usuarios");
const mensagem = document.getElementById("mensagem");

function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;
}

async function listarUsuarios() {
    listaUsuarios.innerHTML = '<p class="vazio">Carregando usuários...</p>';

    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar os usuários.");
        }

        const dados = await resposta.json();
        listaUsuarios.innerHTML = "";

        if (dados.length === 0) {
            listaUsuarios.innerHTML = '<p class="vazio">Nenhum usuário cadastrado ainda.</p>';
            return;
        }

        dados.forEach((usuario) => {
            const item = document.createElement("article");
            item.classList.add("usuario");

            const nome = document.createElement("h3");
            nome.textContent = usuario.nome;

            const email = document.createElement("p");
            email.textContent = usuario.email;

            const id = document.createElement("p");
            id.textContent = `Código: ${usuario.id}`;

            item.append(nome, email, id);
            listaUsuarios.appendChild(item);
        });
    } catch (erro) {
        console.error(erro);
        listaUsuarios.innerHTML = '<p class="vazio">Erro ao carregar usuários. Confira se a API está ligada.</p>';
    }
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const novoUsuario = {
        nome: campoNome.value.trim(),
        email: campoEmail.value.trim()
    };

    if (!novoUsuario.nome || !novoUsuario.email) {
        mostrarMensagem("Preencha o nome e o e-mail.", "erro");
        return;
    }

    botaoCadastrar.disabled = true;
    botaoCadastrar.textContent = "Cadastrando...";

    try {
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoUsuario)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.mensagem || "Erro ao cadastrar usuário.");
        }

        mostrarMensagem(resultado.mensagem, "sucesso");
        formulario.reset();
        await listarUsuarios();
    } catch (erro) {
        console.error(erro);
        mostrarMensagem(erro.message || "Não foi possível cadastrar o usuário.", "erro");
    } finally {
        botaoCadastrar.disabled = false;
        botaoCadastrar.textContent = "Cadastrar usuário";
    }
});


botaoAtualizar.addEventListener("click", listarUsuarios);

// Carregar a lista assim que a página abrir
listarUsuarios();
