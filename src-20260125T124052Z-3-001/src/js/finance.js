// const CURRENCY_API_KEY = '805842951e5953ad31497176';
// const BASE_URL = `https://v6.exchangerate-api.com/v6/${CURRENCY_API_KEY}`;
// const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// // Main function to handle conversion
// export async function performConversion() {
//     const amountInput = document.getElementById('currency-amount');
//     const fromSelect = document.getElementById('currency-from');
//     const toSelect = document.getElementById('currency-to');
    
//     const amount = parseFloat(amountInput.value) || 0;
//     const from = fromSelect.value;
//     const to = toSelect.value;

//     if (amount <= 0) return;

//     // 1. Check Cache First
//     const cachedData = getCachedRates(from);
//     if (cachedData) {
//         console.log(`📦 Using cached rates for ${from}`);
//         processRateData(cachedData, amount, from, to);
//         return;
//     }

//     try {
//         const response = await fetch(`${BASE_URL}/latest/${from}`);
        
//         const data = await response.json();

//         if (data.result === "success") {
//             // 2. Save to Cache
//             saveRatesToCache(from, data);
//             processRateData(data, amount, from, to);
//         } else if (data['error-type'] === "quota-reached" || response.status === 429) {
//             console.warn("⚠️ API Quota reached. Using mock data.");
//             useMockData(amount, from, to);
//         } else {
//             throw new Error(data['error-type'] || "API Error");
//         }

//     } catch (error) {
//         console.error("Fetch error:", error);
//         useMockData(amount, from, to);
//     }
// }

// // Helper to process and display data
// function processRateData(data, amount, from, to) {
//     const rates = data.conversion_rates;
//     const rate = rates[to];
//     const result = amount * rate;

//     updateCurrencyUI(result, rate, amount, from, to, data.time_last_update_utc || "Recently");
//     updatePopularGrid(from, rates);
// }

// // CACHE HELPERS
// function saveRatesToCache(base, data) {
//     const cacheEntry = {
//         timestamp: Date.now(),
//         data: data
//     };
//     localStorage.setItem(`rates_${base}`, JSON.stringify(cacheEntry));
// }

// function getCachedRates(base) {
//     const cached = localStorage.getItem(`rates_${base}`);
//     if (!cached) return null;

//     const parsed = JSON.parse(cached);
//     const isExpired = (Date.now() - parsed.timestamp) > CACHE_DURATION;

//     if (isExpired) {
//         localStorage.removeItem(`rates_${base}`);
//         return null;
//     }
//     return parsed.data;
// }

// // Function to update the HTML display using Template Literals
// function updateCurrencyUI(result, rate, amount, from, to, updatedTime) {
//     const container = document.getElementById('currency-result');
//     if (!container) return;

//     container.innerHTML = `
//         <div class="conversion-display">
//             <div class="conversion-from">
//                 <span class="amount">${amount.toFixed(2)}</span>
//                 <span class="currency-code">${from}</span>
//             </div>
//             <div class="conversion-equals"><i class="fa-solid fa-equals"></i></div>
//             <div class="conversion-to">
//                 <span class="amount">${result.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
//                 <span class="currency-code">${to}</span>
//             </div>
//         </div>
//         <div class="exchange-rate-info">
//             <p><i class="fa-solid fa-circle-info"></i> 1 ${from} = ${rate.toFixed(4)} ${to}</p>
//             <small><i class="fa-solid fa-clock"></i> Last updated: ${updatedTime}</small>
//         </div>
//     `;
// }

// // Function to update the Quick Convert grid dynamically
// function updatePopularGrid(baseCurrency, allRates) {
//     const grid = document.getElementById('popular-currencies');
//     if (!grid) return;

//     const popular = [
//         { code: 'EUR', name: 'Euro', flag: 'eu' },
//         { code: 'GBP', name: 'British Pound', flag: 'gb' },
//         { code: 'EGP', name: 'Egyptian Pound', flag: 'eg' },
//         { code: 'AED', name: 'UAE Dirham', flag: 'ae' },
//         { code: 'SAR', name: 'Saudi Riyal', flag: 'sa' },
//         { code: 'JPY', name: 'Japanese Yen', flag: 'jp' },
//         { code: 'CAD', name: 'Canadian Dollar', flag: 'ca' },
//         { code: 'INR', name: 'Indian Rupee', flag: 'in' }
//     ];

//     grid.innerHTML = popular.map(curr => {
//         const rate = allRates[curr.code] ? allRates[curr.code].toFixed(4) : 'N/A';
//         return `
//             <div class="popular-currency-card">
//                 <img src="https://flagcdn.com/w40/${curr.flag}.png" alt="${curr.code}" class="flag">
//                 <div class="info">
//                     <div class="code">${curr.code}</div>
//                     <div class="name">${curr.name}</div>
//                 </div>
//                 <div class="rate">${rate}</div>
//             </div>
//         `;
//     }).join('');
// }

// // Fallback logic for when the API is blocked/limited
// function useMockData(amount, from, to) {
//     const fakeRate = from === "USD" && to === "EGP" ? 48.50 : 1.12; 
//     const fakeResult = amount * fakeRate;
//     updateCurrencyUI(fakeResult, fakeRate, amount, from, to, "Offline Mode (Simulated)");
    
//     updatePopularGrid(from, { 
//         'EUR': 0.92, 'GBP': 0.78, 'EGP': 48.50, 'AED': 3.67, 
//         'SAR': 3.75, 'JPY': 150.1, 'CAD': 1.35, 'INR': 83.0 
//     });
// }

// // Event Listeners initialization
// export function initCurrencyConverter() {
//     const convertBtn = document.getElementById('convert-btn');
//     const swapBtn = document.getElementById('swap-currencies-btn');

//     convertBtn?.addEventListener('click', performConversion);

//     swapBtn?.addEventListener('click', () => {
//         const fromSelect = document.getElementById('currency-from');
//         const toSelect = document.getElementById('currency-to');
//         const temp = fromSelect.value;
//         fromSelect.value = toSelect.value;
//         toSelect.value = temp;
//         performConversion();
//     });
// }