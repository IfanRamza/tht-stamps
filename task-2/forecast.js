// Configuration
const API_KEY = ""; // TODO: Add your OpenWeatherMap API key here
const CITY = "Jakarta";
const FORECAST_DAYS = 5;
const API_URL = `https://api.openweathermap.org/data/2.5/forecast?q=${CITY}&units=metric&appid=${API_KEY}`;

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Validates that the API key is not empty
function validateApiKey(key) {
  if (!key || key.trim() === "") {
    throw new Error(
      "API key is required. Please set the API_KEY constant with your OpenWeatherMap API key.",
    );
  }
}

// Fetches weather forecast data from OpenWeatherMap API
async function fetchWeatherData(url) {
  const response = await fetch(url);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message =
      errorData.message || `HTTP error! status: ${response.status}`;
    throw new Error(`Failed to fetch weather data: ${message}`);
  }

  const data = await response.json();

  // Validate response has expected structure
  if (!data.list || !Array.isArray(data.list)) {
    throw new Error("Invalid response format from API");
  }

  return data;
}

// forecast items by date
function groupForecastByDate(forecastList) {
  return forecastList.reduce((acc, item) => {
    const date = item.dt_txt.split(" ")[0]; // Extract "YYYY-MM-DD"
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(item);
    return acc;
  }, {});
}

function getRepresentativeForecast(items) {
  // I choose the most representative forecast item for a day (12:00:00)
  const middayForecast = items.find((item) => item.dt_txt.includes("12:00:00"));

  // Fallback: return middle item if midday not available
  return middayForecast ?? items[Math.floor(items.length / 2)];
}

// Format date output
function formatDate(timestamp) {
  const date = new Date(timestamp * 1000);
  const dayName = DAYS[date.getDay()];
  const monthName = MONTHS[date.getMonth()];
  const dateNum = date.getDate();
  const year = date.getFullYear();

  return `${dayName}, ${dateNum} ${monthName} ${year}`;
}

// Display output on CLI
function displayForecast(forecasts) {
  console.log(`Weather Forecast for ${CITY} - Next ${FORECAST_DAYS} Days`);
  forecasts.forEach(({ date, temp }) => {
    console.log(`${date}: ${temp}°C`);
  });
}

// Main Function
async function getWeatherForecast() {
  try {
    validateApiKey(API_KEY);
    const data = await fetchWeatherData(API_URL);

    const forecastByDate = groupForecastByDate(data.list);
    const dates = Object.keys(forecastByDate).sort().slice(0, FORECAST_DAYS);

    // Check if we have enough data
    if (dates.length < FORECAST_DAYS) {
      console.warn(
        `Warning: Only ${dates.length} days of forecast available (expected ${FORECAST_DAYS})`,
      );
    }

    const forecasts = dates.map((date) => {
      const items = forecastByDate[date];
      const representative = getRepresentativeForecast(items);

      return {
        date: formatDate(representative.dt),
        temp: representative.main.temp.toFixed(2),
      };
    });
    displayForecast(forecasts);
  } catch (error) {
    console.error(`Error: ${error.message}`);

    if (typeof process !== "undefined" && process.exit) {
      process.exit(1);
    }
  }
}

// Run the weather forecast application
getWeatherForecast();
