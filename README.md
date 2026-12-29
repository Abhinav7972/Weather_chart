# Weather Charts

Search for a city or location to view its current weather and an hourly temperature chart for the next 24 hours.

The app displays current temperature, feels-like temperature, humidity, wind speed, rain, and a weather description. Times are shown in the location's local time.

## Setup

1. Get an API key from [geocode.maps.co](https://geocode.maps.co/).
2. In the project folder, create `api-key.js` with the following content:

   ```js
   export const API_KEY = 'YOUR_GEOCODING_API_KEY';
   ```

   `.gitignore` excludes `api-key.js`; do not commit your real key. Because this is a browser app, the key is sent to the browser and is visible to users. Use a restricted key if the provider supports it.
3. Serve the project from a local web server (ES modules do not work reliably from a `file://` URL). For example, run:

   ```sh
   python -m http.server 8000
   ```

4. Open [http://localhost:8000](http://localhost:8000) and search for a location.

## Data and libraries

- [Open-Meteo](https://open-meteo.com/) provides current conditions and the hourly temperature forecast; it does not require an API key.
- [geocode.maps.co](https://geocode.maps.co/) converts the location search into coordinates and requires the API key above.
- Chart.js and Lodash are loaded from jsDelivr, so an internet connection is needed.
