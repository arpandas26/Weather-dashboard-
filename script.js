
const weatherCodes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mostly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Cloudy", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌧️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Light Snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"]
};

async function searchCity() {
    const city = document.getElementById("cityInput").value.trim();

    if (!city) {
        alert("Please enter a city name");
        return;
    }

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("City not found!");
            return;
        }

        const place = geoData.results[0];

        getWeather(
            place.latitude,
            place.longitude,
            place.name,
            place.country
        );

    } catch (error) {
        alert("Unable to find city. Check your internet connection.");
    }
}

async function getWeather(lat, lon, city, country) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
        );

        const data = await response.json();
        const current = data.current;
        const weather = weatherCodes[current.weather_code] || ["Weather", "🌤️"];

        document.getElementById("city").textContent =
            `${city}, ${country || ""}`;

        document.getElementById("date").textContent =
            new Date().toLocaleDateString(undefined, {
                weekday: "long",
                day: "numeric",
                month: "long"
            });

        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m) + "°C";

        document.getElementById("description").textContent = weather[0];
        document.getElementById("icon").textContent = weather[1];

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("feels").textContent =
            Math.round(current.apparent_temperature) + "°C";

        const forecast = document.getElementById("forecast");
        forecast.innerHTML = "";

        for (let i = 0; i < 5; i++) {
            const code = data.daily.weather_code[i];
            const condition = weatherCodes[code] || ["Weather", "🌤️"];

            const day = new Date(data.daily.time[i] + "T12:00:00")
                .toLocaleDateString("en-US", { weekday: "short" });

            forecast.innerHTML += `
                <div class="forecast-day">
                    <p>${day}</p>
                    <span>${condition[1]}</span>
                    <h3>${Math.round(data.daily.temperature_2m_max[i])}°</h3>
                    <p>${Math.round(data.daily.temperature_2m_min[i])}°</p>
                </div>
            `;
        }

    } catch (error) {
        alert("Weather loading failed. Please try again.");
    }
}

document.getElementById("cityInput").addEventListener("keydown", event => {
    if (event.key === "Enter") searchCity();
});

// Default city
getWeather(23.68, 86.99, "Asansol", "India");
