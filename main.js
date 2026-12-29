import { getWeather } from "./weather-api.js";


const labels = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July'
];

const data = {
    labels: labels,

    datasets: [{
        label: 'Monthly Sales',

        data: [65, 59, 80, 81, 56, 55, 70],

        backgroundColor: 'rgba(36, 123, 160, 0.12)',
        borderColor: '#247ba0',
        borderWidth: 3,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#247ba0',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3,
        fill: true
    }]
};

const config = {
    type: 'line',
    data: data,

    options: {
        responsive: true,

        scales: {
            x: {
                grid: {
                    color: 'rgba(36, 55, 70, 0.08)'
                },
                ticks: {
                    color: '#526777'
                }
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(36, 55, 70, 0.1)'
                },
                ticks: {
                    color: '#526777'
                }
            }
        }
    }
};

const ctx = document.querySelector('#myChart');

new Chart(ctx, config);









//console output check
const locationInput = document.querySelector('#controls input');
const button = document.querySelector('#controls button');

button.addEventListener('click', async () => {
    try {
        const weather = await getWeather(locationInput.value);
        console.log(`${weather.location}: ${weather.temperature}°C, ${weather.description}`);
    } catch (error) {
        console.error(error.message);
    }
});
