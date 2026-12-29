import {API_KEY} from './api-key.js';

const GEOCODING_API_URL = 'https://geocode.maps.co/search?';
const OPEN_METEO_API_URL = 'https://api.open-meteo.com/v1/forecast?';

const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    97: "Heavy thunderstorm",
    99: "Thunderstorm with heavy hail"
};

async function fetchJson(url, serviceName) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`${serviceName} request failed (${response.status})`);
    }

    return response.json();
}

// 1. Get coordinates from location
async function getCoordinates(location) {
    if (typeof API_KEY !== 'string' || !API_KEY.trim()) {
        throw new Error('Geocoding API key is missing');
    }

    const params = new URLSearchParams({
        q: location,
        api_key: API_KEY
    });

    const url = GEOCODING_API_URL + params.toString();
    const data = await fetchJson(url, 'Geocoding API');

    if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Location not found');
    }

    const latitude = Number(data[0].lat);
    const longitude = Number(data[0].lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error('Geocoding API returned invalid coordinates');
    }

    return {
        latitude,
        longitude
    };
}


// 2. Get weather using coordinates
async function getWeatherByCoordinates(latitude, longitude) {

    const params = new URLSearchParams({
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,rain,weather_code',
        hourly: 'temperature_2m',
        forecast_days: '2',
        timezone: 'auto'
    });

    const url = OPEN_METEO_API_URL + params.toString();
    const data = await fetchJson(url, 'Weather API');

    const current = data.current;
    if (!current || !Number.isFinite(current.temperature_2m) ||
        !Number.isFinite(current.apparent_temperature) ||
        !Number.isFinite(current.relative_humidity_2m) ||
        !Number.isFinite(current.wind_speed_10m) ||
        !Number.isFinite(current.rain) ||
        !Number.isFinite(current.weather_code)) {
        throw new Error('Weather API returned incomplete current conditions');
    }

    const hourlyTimes = data.hourly?.time;
    const hourlyTemperatures = data.hourly?.temperature_2m;
    if (!Array.isArray(hourlyTimes) || !Array.isArray(hourlyTemperatures) ||
        hourlyTimes.length !== hourlyTemperatures.length) {
        throw new Error('Weather API returned incomplete hourly forecast');
    }

    const firstForecastIndex = hourlyTimes.findIndex(time => time >= current.time);
    if (firstForecastIndex === -1) {
        throw new Error('Weather API returned no upcoming hourly forecast');
    }

    return {
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        rain: current.rain,
        weatherCode: current.weather_code,
        description: weatherDescriptions[current.weather_code] ?? 'Unknown weather',
        time: current.time,
        forecast: {
            times: hourlyTimes.slice(firstForecastIndex, firstForecastIndex + 24),
            temperatures: hourlyTemperatures.slice(firstForecastIndex, firstForecastIndex + 24)
        },
        coordinates: {
            latitude,
            longitude
        }
    };
}


// 3. Main reusable function
export async function getWeather(location) {

    if (typeof location !== 'string' || !location.trim()) {
        throw new Error('Please provide a valid location');
    }

    const normalizedLocation = location.trim();
    const coordinates = await getCoordinates(normalizedLocation);

    const weatherData = await getWeatherByCoordinates(
        coordinates.latitude,
        coordinates.longitude
    );

    return {
        location: normalizedLocation,
        ...weatherData
    };
}
