import { getWeather } from './weather-api.js';

const form = document.querySelector('#weather-form');
const locationInput = document.querySelector('#location-input');
const submitButton = form.querySelector('button');
const statusMessage = document.querySelector('#status-message');
const weatherResults = document.querySelector('#weather-results');
const locationName = document.querySelector('#location-name');
const weatherDescription = document.querySelector('#weather-description');
const currentTime = document.querySelector('#current-time');
const temperature = document.querySelector('#temperature');
const feelsLike = document.querySelector('#feels-like');
const humidity = document.querySelector('#humidity');
const windSpeed = document.querySelector('#wind-speed');
const rain = document.querySelector('#rain');
const chartContext = document.querySelector('#myChart');

const chartConfig = {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Temperature (°C)',
            data: [],
            backgroundColor: 'rgba(36, 123, 160, 0.12)',
            borderColor: '#247ba0',
            borderWidth: 3,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#247ba0',
            pointBorderWidth: 2,
            pointRadius: 3,
            pointHoverRadius: 6,
            tension: 0.3,
            fill: true
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                labels: {
                    color: '#526777'
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(36, 55, 70, 0.08)'
                },
                ticks: {
                    color: '#526777',
                    maxTicksLimit: 12
                },
                title: {
                    display: true,
                    text: 'Local time',
                    color: '#526777'
                }
            },
            y: {
                grid: {
                    color: 'rgba(36, 55, 70, 0.1)'
                },
                ticks: {
                    color: '#526777'
                },
                title: {
                    display: true,
                    text: 'Temperature (°C)',
                    color: '#526777'
                }
            }
        }
    }
};

let chart;

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    submitButton.disabled = true;
    statusMessage.textContent = 'Loading weather…';

    try {
        const weather = await getWeather(locationInput.value);
        const forecastTimes = _.take(weather.forecast.times, 24);
        const forecastTemperatures = _.map(
            _.take(weather.forecast.temperatures, 24),
            value => _.isFinite(value) ? _.round(value, 1) : null
        );

        locationName.textContent = weather.location;
        weatherDescription.textContent = weather.description;
        currentTime.textContent = `Updated ${weather.time.replace('T', ' ')} (local time)`;
        temperature.textContent = `${_.round(weather.temperature, 1)} °C`;
        feelsLike.textContent = `${_.round(weather.feelsLike, 1)} °C`;
        humidity.textContent = `${_.round(weather.humidity)}%`;
        windSpeed.textContent = `${_.round(weather.windSpeed, 1)} km/h`;
        rain.textContent = `${_.round(weather.rain, 1)} mm`;
        weatherResults.hidden = false;

        if (!chart) {
            chart = new Chart(chartContext, chartConfig);
        }

        chart.data.labels = _.map(forecastTimes, time => time.slice(11, 16));
        chart.data.datasets[0].label = `${weather.location} temperature (°C)`;
        chart.data.datasets[0].data = forecastTemperatures;
        chart.update();

        statusMessage.textContent = `Weather loaded for ${weather.location}.`;
    } catch (error) {
        statusMessage.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});
