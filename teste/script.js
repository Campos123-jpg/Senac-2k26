const texto = document.getElementById("texto");
const botao = document.getElementById("botao");

function alterarTexto() {
  texto.innerText = "Alterou o texto!";
}

botao.addEventListener("mouseover", alterarTexto);
botao.addEventListener("mouseout", () => {
  texto.innerText = "Olá, mundo!";
});