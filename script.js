const btnpesquisar = document.getElementById("btnpesquisar");
const btnlimpar = document.getElementById("btnlimpar");
const resultado = document.getElementById("resultado");


btnpesquisar.addEventListener("click", event => {
    event.preventDefault();


    const inputPokemon = document.getElementById("pokemonInput");
    const valorPokemon = inputPokemon.value.trim().toLowerCase();


    if (valorPokemon === "") {
        alert("Por favor, digite o nome de um Pokémon.");
        return;
    }


    const url = `https://pokeapi.co/api/v2/pokemon/${valorPokemon}`;


    resultado.innerHTML = "Buscando Pokémon...";


    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Pokémon não encontrado");
            }


            return response.json();
        })


        .then(data => {
            atribuirCampos(data);
            resultado.innerHTML = "";
        })


        .catch(erro => {
            console.error("Erro ao buscar Pokémon:", erro);


            alert("Pokémon não encontrado! Verifique o nome digitado.");


            limparCampos();
            resultado.innerHTML = "";
        });
});




function atribuirCampos(data) {


    document.querySelector("#numero").value = data.id;
    document.querySelector("#nome").value = data.name;
    document.querySelector("#tipo").value = data.types.map(item => item.type.name).join(", ");
    document.querySelector("#altura").value = (data.height / 10) + " metros";
    document.querySelector("#peso").value = (data.weight / 10) + " kg";
    document.querySelector("#habilidades").value = data.abilities.map(item => item.ability.name).join(", ");


    const imagemPokemon = document.querySelector("#imagem");


    imagemPokemon.src = data.sprites.other["official-artwork"].front_default || data.sprites.front_default;


    imagemPokemon.style.display = "block";
}




function limparCampos() {


    document.querySelector("#pokemonInput").value = "";
    document.querySelector("#numero").value = "";
    document.querySelector("#nome").value = "";
    document.querySelector("#tipo").value = "";
    document.querySelector("#altura").value = "";
    document.querySelector("#peso").value = "";
    document.querySelector("#habilidades").value = "";


    document.querySelector("#imagem").src = "";
    document.querySelector("#imagem").style.display = "none";
}




btnlimpar.addEventListener("click", event => {
    event.preventDefault();


    limparCampos();


    resultado.innerHTML = "";
});