const pesos = document.getElementById("pesos");
const moneda = document.getElementById("moneda");
const btnConvertir = document.getElementById("btnConvertir");
const resultado = document.getElementById("resultado");


async function getValorMoneda(tipo) {
    try {
        const res = await fetch("https://mindicador.cl/api/" + tipo);
        const data = await res.json();
        return data.serie[0].valor;
    } catch (error) {
        console.log(error);
        resultado.textContent = "Error al obtener los datos";
    }
}

async function getHistorialMoneda(tipo) {
    try {
        const res = await fetch("https://mindicador.cl/api/" + tipo);
        const data = await res.json();
        const series = data.serie.slice(0, 10).reverse();
        return {
            fechas: series.map(item => new Date(item.fecha).toLocaleDateString()),
            valores: series.map(item => item.valor)
        };
    } catch (error) {
        console.log(error);
        return { fechas: [], valores: [] };
    }
}

btnConvertir.addEventListener("click", async () => {
    const cantidadPesos = Number(pesos.value);
    const tipoMoneda = moneda.value.toLowerCase();

    if (!cantidadPesos || !tipoMoneda) {
        resultado.textContent = "Completa ambos campos";
        return;
    }

    const valor = await getValorMoneda(tipoMoneda);
    const conversion = (cantidadPesos / valor).toFixed(2);
    resultado.textContent = `Resultado: ${conversion} ${tipoMoneda.toUpperCase()}`;


    const historial = await getHistorialMoneda(tipoMoneda);
    const ctx = document.getElementById('grafico').getContext('2d');

    if (window.miGrafico) window.miGrafico.destroy();

    window.miGrafico = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historial.fechas,
            datasets: [{
                label: `Valor de ${tipoMoneda.toUpperCase()} últimos 10 días`,
                data: historial.valores,
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' }
            }
        }
    });
});

