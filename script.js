// Tahmin verisini gruplandıran fonksiyon artık sadece forecastData parametresi alıyor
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

  const dailyArray = Object.values(dailyTemps)
    .sort((a, b) => a.date - b.date)
    .map(day => ({
      day: day.date.toLocaleDateString('tr-TR', {weekday: 'short', day: 'numeric', month: 'numeric'}),
      avg: (day.sum / day.count).toFixed(1),
      min: day.min.toFixed(1),
      max: day.max.toFixed(1)
    }));

  return dailyArray;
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

    // Saatlik tahmin verisi
    const forecastResp = await fetch(forecastUrl);
    if (!forecastResp.ok) throw new Error('Tahmin verisi alınamadı');
    const forecastData = await forecastResp.json();

    // 5 günlük tahmin için grupla (API tekrar çağrılmıyor)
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

    // Saatlik sıcaklık verilerini al (ilk 8 kayıt)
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

// Event listenerlar
document.getElementById('getWeatherBtn').addEventListener('click', getWeather);
document.getElementById('cityInput').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') getWeather();
});
