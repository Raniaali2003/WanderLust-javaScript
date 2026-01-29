import { setActiveView } from './ui.js';
import { 
    setupCountryDropdown, 
    handleHolidaySearch, 
    populateCities, 
    handleWeatherSearch, 
    handleLongWeekendSearch,
    handleCountryInfoSearch,
    calculateLocalTime,
    handleSunTimesSearch
} from './holidays.js';
// import { initCurrencyConverter, performConversion } from './finance.js';
import { handleEventSearch } from './events.js';
import { renderSavedPlans, initPlansUI } from './plans.js'; // Added imports

/**
 * Startup logic for the application
 */
export async function initializeApp() {
    console.log("🚀 Wanderlust App Engine: Started");
    
    // 1. Fill the country dropdown on load
    await setupCountryDropdown();

    // // 2. Initialize Currency Converter (Adds button listeners)
    // initCurrencyConverter();

    // 2.5 Initialize Plans Logic (Filters and Clear button)
    initPlansUI(); 
    
    // 3. DOM Elements
    const countrySelect = document.getElementById('global-country');
    const citySelect = document.getElementById('global-city'); // Added city reference
    const yearSelect = document.getElementById('global-year');
    const exploreBtn = document.getElementById('global-search-btn');
    const clearBtn = document.getElementById('clear-selection-btn');

    // 4. EVENT: Update city dropdown
    if (countrySelect) {
        countrySelect.addEventListener('change', async (e) => {
            const selectedOption = e.target.options[e.target.selectedIndex];
            const countryName = selectedOption.text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF])/g, '').trim();
            await populateCities(countryName);
        });
    }

    // 5. EVENT: Explore button click
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            const countryCode = countrySelect.value;
            const city = citySelect?.value || 'Cairo'; // Capture selected city
            const year = yearSelect.value || 2026;
            const selectedOption = countrySelect.options[countrySelect.selectedIndex];
            
            if (countryCode) {
                const countryName = selectedOption.text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF])/g, '').trim();

                // Fetch data for all main sections
                handleHolidaySearch(year, countryCode);
                handleEventSearch(countryCode, city); // Updated with city
                handleWeatherSearch(countryName);
                handleLongWeekendSearch(year, countryCode);
                handleCountryInfoSearch(countryCode);
                handleSunTimesSearch(countryName);    
                
                // // Triggers the currency conversion based on current selected values
                // performConversion();                  
                
                console.log(`🔎 Searching Data for ${city}, ${countryName}.`);
            } else {
                alert("Please select a country first!");
            }
        });
    }

    // 6. EVENT: Clear Selection
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (countrySelect) countrySelect.selectedIndex = 0;
            const cityDropdown = document.getElementById('global-city');
            if (cityDropdown) cityDropdown.innerHTML = '<option value="" disabled selected>Select City</option>';
            console.log("🧹 UI reset to default.");
        });
    }

    // 7. Local Time Interval
    setInterval(() => {
        const timeElement = document.getElementById('country-local-time');
        const zoneLabel = timeElement?.nextElementSibling;
        if (timeElement && zoneLabel && typeof calculateLocalTime === "function") {
            timeElement.textContent = calculateLocalTime(zoneLabel.textContent);
        }
    }, 1000);
}

/**
 * Sets up the sidebar click listeners
 */
export function initNavigation() {
    const sidebar = document.querySelector('.sidebar-nav');
    if (!sidebar) return;

    sidebar.addEventListener('click', (e) => {
        const link = e.target.closest('.nav-item');
        if (!link) return;

        e.preventDefault();
        const viewName = link.getAttribute('data-view');
        setActiveView(viewName);
        handleViewSpecificLogic(viewName);
    });
}

/**
 * View-specific data refreshing
 */
function handleViewSpecificLogic(viewName) {
    const countrySelect = document.getElementById('global-country');
    const citySelect = document.getElementById('global-city');
    const countryCode = countrySelect.value;
    const city = citySelect?.value || 'Cairo';
    const year = document.getElementById('global-year').value || 2026;
    const selectedOption = countrySelect.options[countrySelect.selectedIndex];
    const countryName = selectedOption ? selectedOption.text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF])/g, '').trim() : '';

    // Handle view changes that don't require a country selection first (like My Plans)
    if (viewName === 'my-plans-view') {
        renderSavedPlans();
        return;
    }

    if (!countryCode) return;

    switch (viewName) {
        case 'weather-view':
            handleWeatherSearch(countryName);
            break;
        case 'long-weekends-view':
            handleLongWeekendSearch(year, countryCode);
            break;
        case 'events-view':
            handleEventSearch(countryCode, city); // Updated with city
            break;
        case 'holidays-view':
            handleHolidaySearch(year, countryCode);
            break;
        case 'sun-times-view':
            handleSunTimesSearch(countryName);
            break;
        case 'currency-view':
            performConversion(); // Refresh currency data when tab is clicked
            break;
        default:
            handleCountryInfoSearch(countryCode);
            break;
    }
}