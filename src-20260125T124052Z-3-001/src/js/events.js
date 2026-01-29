import { toggleSavePlan } from './plans.js'; 

const TICKETMASTER_API_KEY = 'VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y';
const TM_BASE_URL = 'https://app.ticketmaster.com/discovery/v2/events.json';

export async function handleEventSearch(countryCode, city = 'Cairo') {
    const container = document.getElementById('events-content');
    if (!container) return;

    container.innerHTML = '<div class="loading-spinner">Searching for amazing events...</div>';

    try {
        const proxy = "https://corsproxy.io/?"; 
        const url = `${TM_BASE_URL}?apikey=${TICKETMASTER_API_KEY}&city=${encodeURIComponent(city)}&countryCode=${countryCode}&size=12`;
        
        const response = await fetch(proxy + encodeURIComponent(url));
        
        // Check if we hit a rate limit (Status 429)
        if (response.status === 429) {
            throw new Error("Quota Exceeded: Too many API requests. Please wait a few minutes.");
        }

        const data = await response.json();

        if (data._embedded && data._embedded.events) {
            renderEvents(data._embedded.events, countryCode);
        } else {
            container.innerHTML = `<p class="no-data">No upcoming events found for ${city}.</p>`;
        }
    } catch (error) {
        console.error("Ticketmaster API Error:", error);
        
        // Friendly message for Rate Limiting
        if (error.message.includes("Quota")) {
            container.innerHTML = `
                <div class="error-notice">
                    <i class="fa-solid fa-clock-rotate-left"></i>
                    <p>API Limit Reached. Ticketmaster is taking a break. Please try again in 1 minute.</p>
                </div>`;
        } else {
            container.innerHTML = '<p class="error">Failed to load events. Please try again later.</p>';
        }
    }
}

function renderEvents(events, countryCode) {
    const container = document.getElementById('events-content');
    const savedPlans = JSON.parse(localStorage.getItem('wanderlust_plans')) || [];

    container.innerHTML = events.map(event => {
        const id = event.id;
        const name = event.name;
        const imageUrl = event.images.find(img => img.width > 400)?.url || event.images[0].url;
        const date = new Date(event.dates.start.localDate).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
        const venue = event._embedded?.venues?.[0]?.name || "TBA";
        const cityName = event._embedded?.venues?.[0]?.city?.name || "";
        const category = event.classifications?.[0]?.segment?.name || "Event";
        const ticketUrl = event.url;

        const eventId = `event-${id}`;
        const isAlreadySaved = savedPlans.some(p => p.id === eventId);

        const eventData = JSON.stringify({
            id: eventId,
            type: 'event',
            title: name,
            date: date,
            location: `${venue}, ${cityName}`
        }).replace(/"/g, '&quot;');

        return `
            <div class="event-card">
              <div class="event-card-image">
                <img src="${imageUrl}" alt="${name}">
                <span class="event-card-category">${category}</span>
                <button class="event-card-save save-plan-btn" data-event="${eventData}" style="${isAlreadySaved ? 'color: #ff4d6d;' : ''}">
                    <i class="${isAlreadySaved ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                </button>
              </div>
              <div class="event-card-body">
                <h3>${name}</h3>
                <div class="event-card-info">
                  <div><i class="fa-regular fa-calendar"></i>${date}</div>
                  <div><i class="fa-solid fa-location-dot"></i>${venue}, ${cityName}</div>
                </div>
                <div class="event-card-footer">
                  <button class="btn-event save-plan-btn" data-event="${eventData}" style="${isAlreadySaved ? 'color: #ff4d6d;' : ''}">
                    <i class="${isAlreadySaved ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${isAlreadySaved ? 'Saved' : 'Save'}
                  </button>
                  <a href="${ticketUrl}" target="_blank" class="btn-buy-ticket">
                    <i class="fa-solid fa-ticket"></i> Buy Tickets
                  </a>
                </div>
              </div>
            </div>`;
    }).join('');

    container.querySelectorAll('.save-plan-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const dataString = btn.getAttribute('data-event');
            const eventData = JSON.parse(dataString);
            toggleSavePlan(eventData);
            
            const heartIcon = btn.querySelector('i');
            if (heartIcon.classList.contains('fa-regular')) {
                heartIcon.classList.replace('fa-regular', 'fa-solid');
                btn.style.color = '#ff4d6d';
                if (btn.classList.contains('btn-event')) btn.innerHTML = '<i class="fa-solid fa-heart"></i> Saved';
            } else {
                heartIcon.classList.replace('fa-solid', 'fa-regular');
                btn.style.color = '';
                if (btn.classList.contains('btn-event')) btn.innerHTML = '<i class="fa-regular fa-heart"></i> Save';
            }
        });
    });
}