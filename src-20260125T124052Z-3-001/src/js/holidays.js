// holidays.js
import { getAvailableCountries, getPublicHolidays, getCountryCapital } from './api.js';
import { toggleSavePlan } from './plans.js';




/**
 * 1. SETUP COUNTRY DROPDOWN
 */
export async function setupCountryDropdown() {
    const dropdown = document.getElementById('global-country');
    if (!dropdown) return;

    try {
        const countries = await getAvailableCountries();
        dropdown.innerHTML = '<option value="" disabled selected>Select Country</option>';

        countries.sort((a, b) => a.name.localeCompare(b.name)).forEach(country => {
            const option = document.createElement('option');
            option.value = country.countryCode;
            option.textContent = country.name;
            dropdown.appendChild(option);
        });
    } catch (error) {
        console.error("Dropdown error:", error);
    }
}

// 2-COUNTRY DETAILS & SELECTED DESTINATION UI ---------------------------------------
export async function handleCountryInfoSearch(countryCode) {
    const container = document.getElementById('dashboard-country-info');
    const selectedFlagImg = document.getElementById('selected-country-flag');
    const selectedCountrySpan = document.getElementById('selected-country-name');
    const selectedCitySpan = document.getElementById('selected-city-name');

    if (!container) return;

    // Show a small loader inside the card while fetching
    container.innerHTML = '<div class="loader-small">Fetching country data...</div>';

    try {
        const response = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
        if (!response.ok) throw new Error("Country data not found");
        
        const [data] = await response.json();

        // Data Extraction
        const commonName = data.name?.common || 'N/A';
        const officialName = data.name?.official || 'N/A';
        const flag = data.flags?.png || '';
        const region = `${data.continents ? data.continents[0] : ''} • ${data.subregion || ''}`;
        const capital = data.capital ? data.capital[0] : 'N/A';
        const population = data.population ? data.population.toLocaleString() : 'N/A';
        const area = data.area ? data.area.toLocaleString() + ' km²' : 'N/A';
        const callingCode = data.idd?.root ? (data.idd.root + (data.idd.suffixes ? data.idd.suffixes[0] : '')) : 'N/A';
        const driveSide = data.car?.side ? (data.car.side.charAt(0).toUpperCase() + data.car.side.slice(1)) : 'N/A';
        const weekStart = data.startOfWeek ? (data.startOfWeek.charAt(0).toUpperCase() + data.startOfWeek.slice(1)) : 'N/A';
        const currencies = data.currencies ? Object.values(data.currencies).map(c => `${c.name} (${c.symbol})`).join(', ') : 'N/A';
        const languages = data.languages ? Object.values(data.languages).join(', ') : 'N/A';
        const timezoneStr = data.timezones ? data.timezones[0] : 'UTC'; 
        
        const borders = data.borders 
            ? data.borders.map(b => `<span class="extra-tag border-tag" style="cursor:pointer" onclick="handleCountryInfoSearch('${b}')">${b}</span>`).join('') 
            : 'None';

        // Update Global Destination Header (Top Bar)
        if (selectedFlagImg) selectedFlagImg.src = flag;
        if (selectedCountrySpan) selectedCountrySpan.textContent = commonName;
        if (selectedCitySpan) selectedCitySpan.textContent = ` • ${capital}`;

        // Render Dashboard Info Card
        container.innerHTML = `
            <div class="dashboard-country-header">
                <img src="${flag}" alt="${commonName}" class="dashboard-country-flag">
                <div class="dashboard-country-title">
                    <h3>${commonName}</h3>
                    <p class="official-name">${officialName}</p>
                    <span class="region"><i class="fa-solid fa-location-dot"></i> ${region}</span>
                </div>
            </div>

            <div class="dashboard-local-time">
                <div class="local-time-display">
                    <i class="fa-solid fa-clock"></i>
                    <span class="local-time-value" id="country-local-time">${calculateLocalTime(timezoneStr)}</span>
                    <span class="local-time-zone">${timezoneStr}</span>
                </div>
            </div>

            <div class="dashboard-country-grid">
                <div class="dashboard-country-detail"><i class="fa-solid fa-building-columns"></i><span class="label">Capital</span><span class="value">${capital}</span></div>
                <div class="dashboard-country-detail"><i class="fa-solid fa-users"></i><span class="label">Population</span><span class="value">${population}</span></div>
                <div class="dashboard-country-detail"><i class="fa-solid fa-ruler-combined"></i><span class="label">Area</span><span class="value">${area}</span></div>
                <div class="dashboard-country-detail"><i class="fa-solid fa-globe"></i><span class="label">Continent</span><span class="value">${data.continents[0]}</span></div>
                <div class="dashboard-country-detail"><i class="fa-solid fa-phone"></i><span class="label">Calling Code</span><span class="value">${callingCode}</span></div>
                <div class="dashboard-country-detail"><i class="fa-solid fa-car"></i><span class="label">Driving Side</span><span class="value">${driveSide}</span></div>
                <div class="dashboard-country-detail"><i class="fa-solid fa-calendar-week"></i><span class="label">Week Starts</span><span class="value">${weekStart}</span></div>
            </div>

            <div class="dashboard-country-extras">
                <div class="dashboard-country-extra">
                    <h4><i class="fa-solid fa-coins"></i> Currency</h4>
                    <div class="extra-tags"><span class="extra-tag">${currencies}</span></div>
                </div>
                <div class="dashboard-country-extra">
                    <h4><i class="fa-solid fa-language"></i> Languages</h4>
                    <div class="extra-tags"><span class="extra-tag">${languages}</span></div>
                </div>
                <div class="dashboard-country-extra">
                    <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
                    <div class="extra-tags">${borders}</div>
                </div>
            </div>

            <div class="dashboard-country-actions">
                <a href="${data.maps?.googleMaps}" target="_blank" class="btn-map-link">
                    <i class="fa-solid fa-map"></i> View on Google Maps
                </a>
            </div>
        `;

    } catch (error) {
        console.error("Country Info Error:", error);
        container.innerHTML = `<p class="error">Failed to load country details.</p>`;
    }
}

/**
 * Helper to calculate local time based on the API offset string like "UTC+02:00"
 */
export function calculateLocalTime(offsetStr) {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    
    let offset = 0;
    if (offsetStr.includes('+') || offsetStr.includes('-')) {
        const sign = offsetStr.includes('+') ? 1 : -1;
        const timePart = offsetStr.replace('UTC', '').replace('+', '').replace('-', '');
        const [hours, mins] = timePart.split(':').map(Number);
        offset = sign * ((hours * 3600000) + (mins * 60000));
    }
    
    const localDate = new Date(utc + offset);
    return localDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
}

/**
 * 2. POPULATE CITIES (Capital)
 */
export async function populateCities(countryName) {
    const cityDropdown = document.getElementById('global-city');
    if (!cityDropdown) return;

    cityDropdown.innerHTML = '<option value="">Fetching...</option>';

    try {
        const capital = await getCountryCapital(countryName);
        cityDropdown.innerHTML = capital 
            ? `<option value="${capital}" selected>${capital}</option>` 
            : '<option value="">Not Found</option>';
    } catch (error) {
        cityDropdown.innerHTML = '<option value="">Error</option>';
    }
}

/**
 * 3. DYNAMIC HOLIDAYS
 */
export async function handleHolidaySearch(year, countryCode) {
    const container = document.getElementById('holidays-content');
    if (!container) return;

    container.innerHTML = '<div class="loader">Fetching 2026 Holidays...</div>';

    try {
        const holidays = await getPublicHolidays(year, countryCode);
        if (!holidays || holidays.length === 0) {
            container.innerHTML = `<p class="no-data">No public holidays found.</p>`;
            return;
        }

        container.innerHTML = ''; // Clear loader

        // Get current saved plans to check if heart should be filled already
        const savedPlans = JSON.parse(localStorage.getItem('wanderlust_plans')) || [];

        holidays.forEach(h => {
            const holidayId = `holiday-${countryCode}-${h.date}-${h.name.replace(/\s+/g, '-').toLowerCase()}`;
            const isAlreadySaved = savedPlans.some(p => p.id === holidayId);

            const dateObj = new Date(h.date);
            const card = document.createElement('div');
            card.className = 'holiday-card';
            
            card.innerHTML = `
              <div class="holiday-card-header">
                <div class="holiday-date-box">
                    <span class="day">${dateObj.getDate()}</span>
                    <span class="month">${dateObj.toLocaleString('default', { month: 'short' })}</span>
                </div>
                <button class="holiday-action-btn ${isAlreadySaved ? 'active' : ''}" id="btn-${holidayId}">
                    <i class="${isAlreadySaved ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                </button>
              </div>
              <h3>${h.name}</h3>
              <p class="holiday-name">${h.localName || h.name}</p>
              <div class="holiday-card-footer">
                <span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ${dateObj.toLocaleString('default', { weekday: 'long' })}</span>
                <span class="holiday-type-badge">${h.types[0] || 'Public'}</span>
              </div>`;

            const heartBtn = card.querySelector('.holiday-action-btn');
            
            heartBtn.addEventListener('click', () => {
                const holidayData = {
                    id: holidayId,
                    type: 'holiday',
                    title: h.name,
                    date: h.date,
                    location: countryCode
                };

                // 1. Toggle the data in LocalStorage
                toggleSavePlan(holidayData);

                // 2. Toggle the Visuals
                const icon = heartBtn.querySelector('i');
                if (icon.classList.contains('fa-regular')) {
                    // Switch to filled heart
                    icon.classList.replace('fa-regular', 'fa-solid');
                    heartBtn.classList.add('active');
                } else {
                    // Switch back to outline
                    icon.classList.replace('fa-solid', 'fa-regular');
                    heartBtn.classList.remove('active');
                }
            });

            container.appendChild(card);
        });
    } catch (error) {
        container.innerHTML = '<p class="error">Error loading holidays.</p>';
    }
}


/**
 * 5. WEATHER SEARCH
 */
export async function handleWeatherSearch(countryName) {
    const container = document.getElementById('weather-content');
    if (!container) return;

    container.innerHTML = '<div class="loader">Loading forecast...</div>';

    try {
        const geoRes = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`);
        if (!geoRes.ok) throw new Error("Country lookup failed");
        
        const geoData = await geoRes.json();
        const country = geoData[0];
        const [lat, lon] = country.latlng;
        const capital = country.capital ? country.capital[0] : countryName;
        const flagUrl = country.flags.png;

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
        const response = await fetch(weatherUrl);
        const data = await response.json();

        const current = data.current;
        const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

        container.innerHTML = `
            <div class="view-header-card gradient-blue">
                <div class="view-header-icon"><i class="fa-solid fa-cloud-sun"></i></div>
                <div class="view-header-content">
                  <h2>Weather Forecast</h2>
                  <p>Check 7-day weather forecasts for ${capital}</p>
                </div>
                <div class="view-header-selection">
                  <div class="current-selection-badge">
                    <img src="${flagUrl}" alt="${countryName}" class="selection-flag">
                    <span>${countryName}</span>
                    <span class="selection-city">• ${capital}</span>
                  </div>
                </div>
            </div>
            <div class="weather-hero-card ${getWeatherClass(current.weather_code)}">
              <div class="weather-location">
                <i class="fa-solid fa-location-dot"></i>
                <span>${capital}</span>
                <span class="weather-time">${todayDate}</span>
              </div>
              <div class="weather-hero-main">
                <div class="weather-hero-left">
                  <div class="weather-hero-icon">${getWeatherIcon(current.weather_code)}</div>
                  <div class="weather-hero-temp">
                    <span class="temp-value">${Math.round(current.temperature_2m)}</span>
                    <span class="temp-unit">°C</span>
                  </div>
                </div>
                <div class="weather-hero-right">
                  <div class="weather-condition">${getWeatherDesc(current.weather_code)}</div>
                  <div class="weather-feels">Feels like ${Math.round(current.apparent_temperature)}°C</div>
                  <div class="weather-high-low">
                    <span class="high"><i class="fa-solid fa-arrow-up"></i> ${Math.round(data.daily.temperature_2m_max[0])}°</span>
                    <span class="low"><i class="fa-solid fa-arrow-down"></i> ${Math.round(data.daily.temperature_2m_min[0])}°</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="weather-details-grid">
              <div class="weather-detail-card"><div class="detail-icon humidity"><i class="fa-solid fa-droplet"></i></div><div class="detail-info"><span class="detail-label">Humidity</span><span class="detail-value">${current.relative_humidity_2m}%</span></div></div>
              <div class="weather-detail-card"><div class="detail-icon wind"><i class="fa-solid fa-wind"></i></div><div class="detail-info"><span class="detail-label">Wind</span><span class="detail-value">${current.wind_speed_10m} km/h</span></div></div>
              <div class="weather-detail-card"><div class="detail-icon uv"><i class="fa-solid fa-sun"></i></div><div class="detail-info"><span class="detail-label">UV Index</span><span class="detail-value">${current.uv_index}</span></div></div>
              <div class="weather-detail-card"><div class="detail-icon precip"><i class="fa-solid fa-cloud-rain"></i></div><div class="detail-info"><span class="detail-label">Precipitation</span><span class="detail-value">${data.daily.precipitation_probability_max[0]}%</span></div></div>
            </div>
            <div class="weather-section">
              <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
              <div class="hourly-scroll">
                ${data.hourly.time.slice(0, 8).map((time, i) => `
                  <div class="hourly-item ${i === 0 ? 'now' : ''}">
                    <span class="hourly-time">${i === 0 ? 'Now' : new Date(time).getHours() + ':00'}</span>
                    <div class="hourly-icon">${getWeatherIcon(data.hourly.weather_code[i])}</div>
                    <span class="hourly-temp">${Math.round(data.hourly.temperature_2m[i])}°</span>
                  </div>`).join('')}
              </div>
            </div>
            <div class="weather-section">
              <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
              <div class="forecast-list">
                ${data.daily.time.map((date, i) => `
                  <div class="forecast-day ${i === 0 ? 'today' : ''}">
                    <div class="forecast-day-name"><span class="day-label">${i === 0 ? 'Today' : new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}</span><span class="day-date">${new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span></div>
                    <div class="forecast-icon">${getWeatherIcon(data.daily.weather_code[i])}</div>
                    <div class="forecast-temps"><span class="temp-max">${Math.round(data.daily.temperature_2m_max[i])}°</span><span class="temp-min">${Math.round(data.daily.temperature_2m_min[i])}°</span></div>
                  </div>`).join('')}
              </div>
            </div>`;
    } catch (error) {
        container.innerHTML = `<p class="error">Location Error.</p>`;
    }
}

/** WEATHER HELPERS */
function getWeatherClass(code) {
    if (code === 0) return 'weather-sunny';
    if (code <= 3) return 'weather-cloudy';
    return 'weather-rainy';
}

function getWeatherDesc(code) {
    const desc = { 0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast", 45: "Foggy", 61: "Rainy", 95: "Thunderstorm" };
    return desc[code] || "Fair";
}

function getWeatherIcon(code) {
    if (code === 0) return '<i class="fa-solid fa-sun" style="color:#ffce54"></i>';
    if (code <= 3) return '<i class="fa-solid fa-cloud-sun"></i>';
    return '<i class="fa-solid fa-cloud"></i>';
}

/**
 * 6. LONG WEEKENDS SEARCH
 */
export async function handleLongWeekendSearch(year, countryCode) {
    const container = document.getElementById('lw-content');
    if (!container) return;
    container.innerHTML = '<div class="loader">Calculating long weekends...</div>';
    try {
        const response = await fetch(`https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`);
        const weekends = await response.json();
        if (!weekends || weekends.length === 0) {
            container.innerHTML = `<p class="no-data">No long weekends found.</p>`;
            return;
        }
        container.innerHTML = weekends.map((w, index) => {
            const startDate = new Date(w.startDate);
            const endDate = new Date(w.endDate);
            const dateRangeStr = `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            return `
            <div class="lw-card">
              <div class="lw-card-header"><span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${w.dayCount} Days</span></div>
              <h3>Long Weekend #${index + 1}</h3>
              <div class="lw-dates"><i class="fa-regular fa-calendar"></i> ${dateRangeStr}</div>
              <div class="lw-days-visual">${generateDaysVisual(w.startDate, w.endDate)}</div>
            </div>`;
        }).join('');
    } catch (error) {
        container.innerHTML = '<p class="error">Error.</p>';
    }
}

function generateDaysVisual(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    let html = '';
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        html += `<div class="lw-day ${[0, 5, 6].includes(d.getDay()) ? 'weekend' : ''}"><span class="name">${d.toLocaleDateString('en-US', { weekday: 'short' })}</span><span class="num">${d.getDate()}</span></div>`;
    }
    return html;
}



/**
 * 7. SUN TIMES SEARCH
 */
export async function handleSunTimesSearch(countryName) {
    const container = document.getElementById('sun-times-content');
    if (!container) return;

    container.innerHTML = '<div class="loader">Calculating sun positions...</div>';

    try {
        // Step 1: Get Lat/Lon from Country Name
        const geoRes = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`);
        const geoData = await geoRes.json();
        const country = geoData[0];
        const [lat, lon] = country.latlng;
        const capital = country.capital ? country.capital[0] : countryName;
        const flagUrl = country.flags.png;

        // Step 2: Fetch Sun Data
        const sunRes = await fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`);
        const sunData = await sunRes.json();
        const s = sunData.results;

        // Step 3: Format Times
        const formatTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        const dayLengthSeconds = s.day_length;
        const dayPercent = ((dayLengthSeconds / 86400) * 100).toFixed(1);
        const nightPercent = (100 - dayPercent).toFixed(1);
        const dayHours = Math.floor(dayLengthSeconds / 3600);
        const dayMins = Math.floor((dayLengthSeconds % 3600) / 60);
        const nightHours = 24 - dayHours;

        // Update View Header Badge
        const headerBadge = document.querySelector('#sun-times-view .current-selection-badge');
        if (headerBadge) {
            headerBadge.innerHTML = `
                <img src="${flagUrl}" alt="${countryName}" class="selection-flag">
                <span>${countryName}</span>
                <span class="selection-city">• ${capital}</span>
            `;
        }

        // Render Content
        container.innerHTML = `
            <div class="sun-main-card">
              <div class="sun-main-header">
                <div class="sun-location">
                  <h2><i class="fa-solid fa-location-dot"></i> ${capital}</h2>
                  <p>Sun times for your selected location</p>
                </div>
                <div class="sun-date-display">
                  <div class="date">${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                  <div class="day">${new Date().toLocaleDateString('en-US', { weekday: 'long' })}</div>
                </div>
              </div>
              
              <div class="sun-times-grid">
                <div class="sun-time-card dawn">
                  <div class="icon"><i class="fa-solid fa-moon"></i></div>
                  <div class="label">Dawn</div>
                  <div class="time">${formatTime(s.civil_twilight_begin)}</div>
                  <div class="sub-label">Civil Twilight</div>
                </div>
                <div class="sun-time-card sunrise">
                  <div class="icon"><i class="fa-solid fa-sun"></i></div>
                  <div class="label">Sunrise</div>
                  <div class="time">${formatTime(s.sunrise)}</div>
                  <div class="sub-label">Golden Hour Start</div>
                </div>
                <div class="sun-time-card noon">
                  <div class="icon"><i class="fa-solid fa-sun"></i></div>
                  <div class="label">Solar Noon</div>
                  <div class="time">${formatTime(s.solar_noon)}</div>
                  <div class="sub-label">Sun at Highest</div>
                </div>
                <div class="sun-time-card sunset">
                  <div class="icon"><i class="fa-solid fa-sun"></i></div>
                  <div class="label">Sunset</div>
                  <div class="time">${formatTime(s.sunset)}</div>
                  <div class="sub-label">Golden Hour End</div>
                </div>
                <div class="sun-time-card dusk">
                  <div class="icon"><i class="fa-solid fa-moon"></i></div>
                  <div class="label">Dusk</div>
                  <div class="time">${formatTime(s.civil_twilight_end)}</div>
                  <div class="sub-label">Civil Twilight</div>
                </div>
                <div class="sun-time-card daylight">
                  <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
                  <div class="label">Day Length</div>
                  <div class="time">${dayHours}h ${dayMins}m</div>
                  <div class="sub-label">Total Daylight</div>
                </div>
              </div>
            </div>
            
            <div class="day-length-card">
              <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>
              <div class="day-progress">
                <div class="day-progress-bar">
                  <div class="day-progress-fill" style="width: ${dayPercent}%"></div>
                </div>
              </div>
              <div class="day-length-stats">
                <div class="day-stat">
                  <div class="value">${dayHours}h ${dayMins}m</div>
                  <div class="label">Daylight</div>
                </div>
                <div class="day-stat">
                  <div class="value">${dayPercent}%</div>
                  <div class="label">of 24 Hours</div>
                </div>
                <div class="day-stat">
                  <div class="value">${nightHours}h</div>
                  <div class="label">Darkness</div>
                </div>
              </div>
            </div>
        `;
    } catch (error) {
        console.error("Sun Times Error:", error);
        container.innerHTML = `<p class="error">Failed to load sun times.</p>`;
    }
}