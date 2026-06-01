const API_KEY_STORAGE = 'openweather_api_key';

function getApiKey() {
  const stored = localStorage.getItem(API_KEY_STORAGE);
  if (stored) return stored;
  const fromConfig = typeof window.OPENWEATHER_API_KEY === 'string'
    ? window.OPENWEATHER_API_KEY.trim()
    : '';
  return fromConfig;
}

function updateApiKeySection() {
  const section = document.getElementById('apiKeySection');
  if (section) section.style.display = getApiKey() ? 'none' : 'block';
}

function saveApiKey() {
  const key = document.getElementById('apiKeyInput').value.trim();
  if (!key) {
    showError('API key cannot be empty');
    return;
  }
  localStorage.setItem(API_KEY_STORAGE, key);
  updateApiKeySection();
  clearMessages();
}

async function apiErrorMessage(resp, fallback) {
  try {
    const data = await resp.json();
    if (resp.status === 401) {
      return 'Invalid or inactive API key. Check API keys at openweathermap.org (new keys may take a few hours).';
    }
    if (resp.status === 404) {
      return 'City not found. Try the English name (e.g. London, Paris).';
    }
    if (data.message) return data.message;
  } catch (_) {
    /* yanıt JSON değilse */
  }
  return fallback;
}

// Tahmin verisini gün bazında gruplayan fonksiyon
function groupForecastByDay(forecastData) {
  const dailyTemps = {};

  forecastData.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const dayKey = date.toISOString().split('T')[0]; // yyyy-mm-dd formatı

    if (!dailyTemps[dayKey]) {
      dailyTemps[dayKey] = { 
        date, 
        sum: 0, 
        count: 0, 
        min: item.main.temp_min, 
        max: item.main.temp_max 
      };
    }

    

    dailyTemps[dayKey].sum += item.main.temp;
    dailyTemps[dayKey].count += 1;
    dailyTemps[dayKey].min = Math.min(dailyTemps[dayKey].min, item.main.temp_min);
    dailyTemps[dayKey].max = Math.max(dailyTemps[dayKey].max, item.main.temp_max);
  });

  // Tarihe göre sıralayıp, yerel tarih formatında göster
  return Object.values(dailyTemps)
    .sort((a, b) => a.date - b.date)
    .map(day => ({
      day: day.date.toLocaleDateString('en-US', {weekday: 'short', day: 'numeric', month: 'numeric'}),
      avg: (day.sum / day.count).toFixed(1),
      min: day.min.toFixed(1),
      max: day.max.toFixed(1)
    }));
}

// Yükleniyor mesajını göster/gizle
function showLoading(isLoading) {
  const loadingEl = document.getElementById('loading');
  if (loadingEl) loadingEl.style.display = isLoading ? 'flex' : 'none';
}

// Hata mesajını göster
function showError(msg) {
  const errorEl = document.getElementById('error');
  if (errorEl) {
    errorEl.textContent = msg;
    errorEl.style.display = 'block';
  }
}

// Mesaj ve sonuçları temizle
function clearMessages() {
  const errorEl = document.getElementById('error');
  if (errorEl) errorEl.style.display = 'none';

  const container = document.getElementById('container');
  if (container) container.innerHTML = '';
}

// Ana fonksiyon: Hava durumu verisini getirir ve sayfaya işler
async function getWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) {
    showError('Please enter a city name');
    return;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    showError('Enter and save your OpenWeatherMap API key first.');
    updateApiKeySection();
    return;
  }

  showLoading(true);
  clearMessages();

  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=en`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=en`;

  try {
    // Anlık hava durumu
    const weatherResp = await fetch(weatherUrl);
    if (!weatherResp.ok) {
      throw new Error(await apiErrorMessage(weatherResp, 'Could not fetch weather'));
    }
    const data = await weatherResp.json();

    // 5 günlük tahmin verisi
    const forecastResp = await fetch(forecastUrl);
    if (!forecastResp.ok) {
      throw new Error(await apiErrorMessage(forecastResp, 'Could not fetch forecast'));
    }
    const forecastData = await forecastResp.json();

    const dailyForecast = groupForecastByDay(forecastData);

    // Ana veriler
    const temp = data.main.temp.toFixed(1);
    const description = data.weather[0].description;
    const humidity = data.main.humidity;
    const cityName = data.name;
    const iconCode = data.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    const windSpeed = data.wind.speed;
    const windDeg = data.wind.deg;
    const windDirectionStyle = `transform: rotate(${windDeg}deg); display: inline-block;`;
    const sunrise = new Date(data.sys.sunrise * 1000);
    const sunset = new Date(data.sys.sunset * 1000);
    const formatTime = (date) => date.toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
    const sunriseTime = formatTime(sunrise);
    const sunsetTime = formatTime(sunset);
    const weatherMain = data.weather[0].main.toLowerCase();

    // Arka plan ayarla
  // Arka plan ayarla
const tempNum = parseFloat(temp);

document.body.className = '';
if (weatherMain.includes('cloud') && tempNum > 30) {
  document.body.classList.add('cloudy-warm');
} else if (weatherMain.includes('clear')) {
  document.body.classList.add('sunny');
} else if (weatherMain.includes('cloud')) {
  document.body.classList.add('cloudy');
} else if (weatherMain.includes('rain') || weatherMain.includes('drizzle')) {
  document.body.classList.add('rainy');
} else if ((new Date()).getHours() > 18 || (new Date()).getHours() < 6) {
  document.body.classList.add('night');
}


    // Saatlik sıcaklıklar (ilk 8 kayıt, ~24 saat)
    const hourlyTemps = forecastData.list.slice(0, 8).map(item => {
      const time = new Date(item.dt * 1000).toLocaleTimeString('en-US', {hour: '2-digit', minute: '2-digit'});
      const temperature = item.main.temp.toFixed(1);
      return { time, temperature };
    });

    let hourlyHtml = '<p class="card-title">Hourly (3h steps)</p><div class="hourly-scroll">';
    hourlyTemps.forEach(ht => {
      hourlyHtml += `
        <div class="hourly-item">
          <span class="hour">${ht.time}</span>
          <span class="hour-temp">${ht.temperature}°</span>
        </div>`;
    });
    hourlyHtml += '</div>';

    let dailyHtml = '<p class="card-title">5-day forecast</p><ul class="forecast-list">';
    dailyForecast.forEach(day => {
      dailyHtml += `
        <li class="forecast-day">
          <span class="forecast-date">${day.day}</span>
          <span class="forecast-range"><span class="min">${day.min}°</span> – <span class="max">${day.max}°</span></span>
          <span class="forecast-avg">avg ${day.avg}°</span>
        </li>`;
    });
    dailyHtml += '</ul>';

    const container = document.getElementById('container');
    container.innerHTML = `
      <article id="result" class="card card-main">
        <div class="weather-hero">
          <img class="weather-icon" src="${iconUrl}" alt="${description}" />
          <div>
            <h2 class="city-name">${cityName}</h2>
            <p class="weather-desc">${description}</p>
          </div>
          <div class="temp-display">${temp}<span>°C</span></div>
        </div>
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-label">Humidity</span>
            <span class="stat-value">${humidity}%</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Wind</span>
            <span class="stat-value">${windSpeed} m/s <span class="wind-arrow" style="${windDirectionStyle}">🡺</span></span>
          </div>
        </div>
        <div class="sun-row">
          <div class="sun-chip"><span>🌅</span><span>Sunrise ${sunriseTime}</span></div>
          <div class="sun-chip"><span>🌇</span><span>Sunset ${sunsetTime}</span></div>
        </div>
      </article>
      <section id="hourlyTemps" class="card">${hourlyHtml}</section>
      <section id="dailyForecast" class="card">${dailyHtml}</section>
    `;

    showLoading(false);

  } catch (error) {
    showLoading(false);
    showError(error.message);
  }
}

// Event listenerlar
document.getElementById('saveApiKeyBtn').addEventListener('click', saveApiKey);
document.getElementById('getWeatherBtn').addEventListener('click', getWeather);
document.getElementById('cityInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') getWeather();
});

updateApiKeySection();
