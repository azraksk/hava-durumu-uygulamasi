// 5 günlük tahmin verisini gruplandıran fonksiyon
async function get10DayForecast(city, apiKey) {
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=tr`;
  const response = await fetch(forecastUrl);
  if (!response.ok) throw new Error('Tahmin verisi alınamadı');
  const forecastData = await response.json();

  const dailyTemps = {};

  forecastData.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const day = date.toLocaleDateString('tr-TR', {weekday: 'short', day: 'numeric', month: 'numeric'});

    if (!dailyTemps[day]) {
      dailyTemps[day] = { sum: 0, count: 0, min: item.main.temp_min, max: item.main.temp_max };
    }
    dailyTemps[day].sum += item.main.temp;
    dailyTemps[day].count += 1;
    dailyTemps[day].min = Math.min(dailyTemps[day].min, item.main.temp_min);
    dailyTemps[day].max = Math.max(dailyTemps[day].max, item.main.temp_max);
  });

  return Object.entries(dailyTemps).map(([day, val]) => ({
    day,
    avg: (val.sum / val.count).toFixed(1),
    min: val.min.toFixed(1),
    max: val.max.toFixed(1)
  }));
}

// Hava durumu ve tahminleri getiren ana fonksiyon
async function getWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) {
    alert('Lütfen bir şehir adı girin');
    return;
  }

  const apiKey = 'REMOVED';
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=tr`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=tr`;

  try {
    // Anlık hava durumu
    const weatherResp = await fetch(weatherUrl);
    if (!weatherResp.ok) throw new Error('Şehir bulunamadı');
    const data = await weatherResp.json();

    // Saatlik tahmin
    const forecastResp = await fetch(forecastUrl);
    if (!forecastResp.ok) throw new Error('Tahmin verisi alınamadı');
    const forecastData = await forecastResp.json();

    // 5 günlük tahmin
    const dailyForecast = await get10DayForecast(city, apiKey);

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
    const formatTime = (date) => date.toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'});
    const sunriseTime = formatTime(sunrise);
    const sunsetTime = formatTime(sunset);
    const weatherMain = data.weather[0].main.toLowerCase();

    // Arka plan ayarla
    document.body.className = '';
    if (weatherMain.includes('clear')) {
      document.body.classList.add('sunny');
    } else if (weatherMain.includes('cloud')) {
      document.body.classList.add('cloudy');
    } else if (weatherMain.includes('rain') || weatherMain.includes('drizzle')) {
      document.body.classList.add('rainy');
    } else if ((new Date()).getHours() > 18 || (new Date()).getHours() < 6) {
      document.body.classList.add('night');
    }

    // Saatlik sıcaklık verilerini al (ilk 8 kayıt, yani yaklaşık 24 saat)
    const hourlyTemps = forecastData.list.slice(0, 8).map(item => {
      const time = new Date(item.dt * 1000).toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'});
      const temperature = item.main.temp.toFixed(1);
      return { time, temperature };
    });

    // Saatlik sıcaklıkları HTML olarak hazırla
    let hourlyHtml = '<h3>Gün İçindeki Sıcaklıklar (3 saat aralıklarla)</h3><ul>';
    hourlyTemps.forEach(ht => {
      hourlyHtml += `<li><strong>${ht.time}</strong>: ${ht.temperature} °C</li>`;
    });
    hourlyHtml += '</ul>';

    // 5 günlük tahmini HTML hazırla
    let dailyHtml = '<h3>5 Günlük Tahmin</h3><ul>';
    dailyForecast.forEach(day => {
      dailyHtml += `<li><strong>${day.day}</strong>: Ortalama: ${day.avg} °C, Min: ${day.min} °C, Max: ${day.max} °C</li>`;
    });
    dailyHtml += '</ul>';

    // Sonuçları ayrı kutulara koy
    document.getElementById('result').innerHTML = `
      <h2>${cityName.toUpperCase()}</h2>
      <img src="${iconUrl}" alt="${description}" />
      <p>🌡 Sıcaklık: ${temp} °C</p>
      <p>☁️ Durum: ${description}</p>
      <p>💧 Nem: ${humidity}%</p>
      <p>💨 Rüzgar: ${windSpeed} m/s <span style="${windDirectionStyle}">🡺</span></p>
      <p>🌅 Gün Doğumu: ${sunriseTime}</p>
      <p>🌇 Gün Batımı: ${sunsetTime}</p>
    `;

    document.getElementById('hourlyTemps').innerHTML = hourlyHtml;
    document.getElementById('dailyForecast').innerHTML = dailyHtml;

  } catch (error) {
    document.getElementById('result').innerHTML = `<p style="color:red;">${error.message}</p>`;
    document.getElementById('hourlyTemps').innerHTML = '';
    document.getElementById('dailyForecast').innerHTML = '';
  }
}

// Buton ve input event listenerları
document.getElementById('getWeatherBtn').addEventListener('click', getWeather);
document.getElementById('cityInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') getWeather();
});
