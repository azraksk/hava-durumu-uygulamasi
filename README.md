# Weather

A lightweight weather web app that shows current conditions, hourly temperatures, and a 5-day forecast for any city. Built with plain HTML, CSS, and JavaScript—no build step or framework required.

## Features

- Search weather by city name (English names work best, e.g. `London`, `Istanbul`)
- Current temperature, conditions, humidity, wind, sunrise & sunset
- Hourly temperatures (3-hour steps for the next ~24 hours)
- 5-day forecast with daily min, max, and average
- Background theme adapts to weather (clear, cloudy, rain, night)
- Glass-style UI with responsive layout for mobile and desktop

## Tech stack

- HTML5, CSS3 (custom properties, grid, backdrop blur)
- Vanilla JavaScript (`fetch` API)
- [OpenWeatherMap API](https://openweathermap.org/api) (Current Weather + 5 Day Forecast)
- [Outfit](https://fonts.google.com/specimen/Outfit) via Google Fonts

## Prerequisites

1. A free [OpenWeatherMap](https://home.openweathermap.org/users/sign_up) account
2. An API key from [API keys](https://home.openweathermap.org/api_keys)  
   New keys can take **up to a few hours** to become active.

## Setup

1. Clone or download this repository.

2. Create your local config file:

   ```bash
   cp config.example.js config.js
   ```

3. Open `config.js` and replace the placeholder with your API key:

   ```js
   window.OPENWEATHER_API_KEY = 'your_api_key_here';
   ```

   `config.js` is listed in `.gitignore` so your key is not committed to Git.

   **Alternative:** Enter the key in the app UI and click **Save key** (stored in the browser’s `localStorage`).

## Run locally

Serve the project folder with any static file server. For example:

```bash
cd havadurumu
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

> Opening `index.html` directly from the filesystem (`file://`) may cause issues with some browsers; using a local server is recommended.

## Project structure

```
havadurumu/
├── index.html          # App markup
├── styles.css          # Layout and themes
├── script.js           # API calls and DOM updates
├── config.js           # Your API key (local only, gitignored)
├── config.example.js   # Config template
├── .gitignore
└── README.md
```

## API usage

The app calls these OpenWeatherMap endpoints:

| Endpoint | Purpose |
|----------|---------|
| `/data/2.5/weather` | Current weather for a city |
| `/data/2.5/forecast` | 5-day / 3-hour forecast |

Units are metric (°C). Response language is English (`lang=en`).

## Troubleshooting

| Issue | What to try |
|-------|-------------|
| **Invalid API key** | Wait a few hours after creating the key, or generate a new one on OpenWeatherMap |
| **City not found** | Use the English city name (e.g. `Istanbul` instead of `İstanbul`) |
| **API key panel keeps showing** | Add key to `config.js` or save it in the UI; refresh the page |
| **Nothing loads** | Run via `http://localhost`, not `file://` |

## Security

- Never commit `config.js` or share your API key publicly.
- If a key is exposed, revoke it on OpenWeatherMap and create a new one.

## License

This project is provided as-is for personal and educational use.
