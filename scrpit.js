const formClima = document.getElementById("climaForm");
const btnlimparClima = document.getElementById("btnlimpar");
const resultadoClima = document.getElementById("resultado");


const descricoes = {
    0: "Céu limpo",
    1: "Quase limpo",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com geada",
    51: "Garoa fraca",
    53: "Garoa",
    55: "Garoa forte",
    56: "Garoa congelante",
    57: "Garoa congelante forte",
    61: "Chuva fraca",
    63: "Chuva moderada",
    65: "Chuva forte",
    66: "Chuva congelante",
    67: "Chuva congelante forte",
    71: "Neve fraca",
    73: "Neve moderada",
    75: "Neve forte",
    77: "Grãos de neve",
    80: "Pancadas de chuva fracas",
    81: "Pancadas de chuva",
    82: "Pancadas de chuva fortes",
    85: "Pancadas de neve",
    86: "Pancadas de neve fortes",
    95: "Trovoada",
    96: "Trovoada com granizo",
    99: "Trovoada com granizo forte"
};

function descricaoTempo(codigo){
    return descricoes[codigo] || "Não informado";
}

// BUSCAR
formClima.addEventListener("submit", event => {
    event.preventDefault();
    const valorCidade = document.getElementById("cidadeInput").value.trim();

    if (valorCidade === ""){
        alert("Por favor, digite o nome de uma cidade.");
        return;
    }

    resultadoClima.innerHTML = "<p class='mensagem'>Carregando...</p>";

  
    const urlCidade = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(valorCidade)}&count=1&language=pt`;

    fetch(urlCidade) 
        .then(response => {
            if (!response.ok){
                throw new Error("erro");
            }
            return response.json(); 
        })
        .then(data => {
            if (!data.results){
                throw new Error("naoencontrada");
            }
            const cidade = data.results[0];

            
            const urlClima = `https://api.open-meteo.com/v1/forecast?latitude=${cidade.latitude}&longitude=${cidade.longitude}`
                + `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`
                + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`
                + `&timezone=auto&forecast_days=5`;

            return fetch(urlClima)
                .then(response => {
                    if (!response.ok){
                        throw new Error("erro");
                    }
                    return response.json();
                })
                .then(clima => {
                    mostrarClima(cidade, clima);
                });
        })
        .catch(erro => {
            if (erro.message === "naoencontrada"){
                resultadoClima.innerHTML = "<p class='mensagem'>Cidade não encontrada!</p>";
            } else {
                console.error("Erro ao buscar o clima", erro);
                resultadoClima.innerHTML = "<p class='mensagem'>Erro de conexão. Tente novamente.</p>";
            }
        });
});


function mostrarClima(cidade, clima){
    const agora = clima.current;
    const dias = clima.daily;

    
    let linhas = "";
    for (let i = 0; i < dias.time.length; i++){
        const data = new Date(dias.time[i] + "T12:00:00");
        const diaTexto = data.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });

        linhas += `
            <tr>
                <td>${diaTexto}</td>
                <td>${descricaoTempo(dias.weather_code[i])}</td>
                <td>${Math.round(dias.temperature_2m_min[i])}° / ${Math.round(dias.temperature_2m_max[i])}°</td>
                <td>${dias.precipitation_probability_max[i]}%</td>
            </tr>
        `;
    }

    const regiao = cidade.admin1 ? `${cidade.admin1}, ` : "";

    resultadoClima.innerHTML = `
        <div class="agora">
            <h2>${cidade.name}</h2>
            <p>${regiao}${cidade.country}</p>
            <div class="temperatura">${Math.round(agora.temperature_2m)}°C</div>
            <p>${descricaoTempo(agora.weather_code)}</p>
            <p><b>Sensação:</b> ${Math.round(agora.apparent_temperature)}°C</p>
            <p><b>Umidade:</b> ${agora.relative_humidity_2m}%</p>
            <p><b>Vento:</b> ${agora.wind_speed_10m} km/h</p>
        </div>

        <h3>Próximos dias</h3>
        <table>
            <tr>
                <th>Dia</th>
                <th>Tempo</th>
                <th>Mín / Máx</th>
                <th>Chuva</th>
            </tr>
            ${linhas}
        </table>
    `;
}


btnlimparClima.addEventListener("click", () => {
    document.querySelector("#cidadeInput").value = "";
    resultadoClima.innerHTML = "";
});