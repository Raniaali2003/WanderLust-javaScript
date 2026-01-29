/**
 * API Module - Handles network requests for Holidays (Nager.Date) 
 * and Capitals (CountriesNow)
 */

const HOLIDAY_BASE_URL = 'https://date.nager.at/api/v3';
const CITIES_BASE_URL = 'https://countriesnow.space/api/v0.1/countries';

/**
 * Fetches the list of all countries supported by Nager.Date
 * Endpoint: GET /AvailableCountries
 */
export async function getAvailableCountries() {
    try {
        const response = await fetch(`${HOLIDAY_BASE_URL}/AvailableCountries`);
        if (!response.ok) throw new Error(`Status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching countries:", error);
        return [];
    }
}

/**
 * Fetches public holidays for a specific country and year
 * Endpoint: GET /PublicHolidays/{year}/{countryCode}
 */
export async function getPublicHolidays(year, countryCode) {
    try {
        const response = await fetch(`${HOLIDAY_BASE_URL}/PublicHolidays/${year}/${countryCode}`);
        if (!response.ok) throw new Error(`Holidays not found for ${countryCode}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching holidays:", error);
        return [];
    }
}

/**
 * Fetches the capital city for a specific country using CountriesNow API
 * Note: Requires a POST request with the full country name
 */
export async function getCountryCapital(countryName) {
    try {
        // We use the /capital endpoint to get only the capital city
        const response = await fetch(`${CITIES_BASE_URL}/capital`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ country: countryName })
        });

        const result = await response.json();

        // Check if the API returned an error (e.g., country name mismatch)
        if (result.error) {
            console.warn(`Capital API Error: ${result.msg}`);
            return null;
        }

        // result.data contains { name: "Country", capital: "City", iso2: "XX" }
        return result.data.capital; 
    } catch (error) {
        console.error("Failed to fetch capital:", error);
        return null;
    }
}