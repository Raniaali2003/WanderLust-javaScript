/**
 * plans.js - Handles logic for saving and displaying user plans
 */
import { setActiveView } from './ui.js';

// Save or Toggle an item in LocalStorage
export function toggleSavePlan(item) {
    let savedPlans = JSON.parse(localStorage.getItem('wanderlust_plans')) || [];
    
    // Check if already saved (using a unique ID like name + date)
    const exists = savedPlans.find(p => p.id === item.id);

    if (exists) {
        savedPlans = savedPlans.filter(p => p.id !== item.id);
    } else {
        savedPlans.push(item);
    }

    localStorage.setItem('wanderlust_plans', JSON.stringify(savedPlans));
    updatePlanCounts(); // This now updates both the view and the sidebar badge
}

// Render the Plans Grid
export function renderSavedPlans(filter = 'all') {
    const container = document.getElementById('plans-content');
    if (!container) return;

    const savedPlans = JSON.parse(localStorage.getItem('wanderlust_plans')) || [];
    
    // Update Counts in UI
    updatePlanCounts();

    // Apply Filter
    const filtered = filter === 'all' 
        ? savedPlans 
        : savedPlans.filter(p => p.type === filter);

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
                <h3>No ${filter !== 'all' ? filter : ''} plans saved yet</h3>
                <p>Start exploring and click the heart icon to save items!</p>
                <button class="btn-primary" id="start-exploring-btn-empty">
                    <i class="fa-solid fa-compass"></i> Start Exploring
                </button>
            </div>`;
        
        document.getElementById('start-exploring-btn-empty')?.addEventListener('click', () => {
            setActiveView('home-view');
        });
        return;
    }

    container.innerHTML = filtered.map(item => `
        <div class="plan-card ${item.type}-card">
            <div class="plan-card-tag">${item.type}</div>
            <div class="plan-card-body">
                <h3>${item.title}</h3>
                <p><i class="fa-regular fa-calendar"></i> ${item.date}</p>
                <p><i class="fa-solid fa-location-dot"></i> ${item.location || 'N/A'}</p>
            </div>
            <button class="btn-remove-plan" data-id="${item.id}">
                <i class="fa-solid fa-trash-can"></i> Remove
            </button>
        </div>
    `).join('');

    container.querySelectorAll('.btn-remove-plan').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            removePlan(id);
        });
    });
}

// Update the badge numbers in the filter bar AND the sidebar
function updatePlanCounts() {
    const savedPlans = JSON.parse(localStorage.getItem('wanderlust_plans')) || [];
    const totalCount = savedPlans.length;
    
    // 1. Update Filter Bar Counts
    const countAll = document.getElementById('filter-all-count');
    const countHoliday = document.getElementById('filter-holiday-count');
    const countEvent = document.getElementById('filter-event-count');
    const countLw = document.getElementById('filter-lw-count');

    if (countAll) countAll.textContent = totalCount;
    if (countHoliday) countHoliday.textContent = savedPlans.filter(p => p.type === 'holiday').length;
    if (countEvent) countEvent.textContent = savedPlans.filter(p => p.type === 'event').length;
    if (countLw) countLw.textContent = savedPlans.filter(p => p.type === 'longweekend').length;

    // 2. Update Sidebar Badge (The Red Circle)
    const sidebarBadge = document.getElementById('plans-sidebar-badge');
    if (sidebarBadge) {
        sidebarBadge.textContent = totalCount;
        
        // Toggle visibility: hide if 0, show if > 0
        if (totalCount > 0) {
            sidebarBadge.classList.add('show');
        } else {
            sidebarBadge.classList.remove('show');
        }
    }
}

// Initialize Filters and Actions
export function initPlansUI() {
    // Initial update of the badge when the app loads
    updatePlanCounts();

    const filterBtns = document.querySelectorAll('.plan-filter');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSavedPlans(btn.dataset.filter);
        });
    });

    document.getElementById('clear-all-plans-btn')?.addEventListener('click', () => {
        if(confirm("Are you sure you want to clear all saved plans?")) {
            localStorage.setItem('wanderlust_plans', JSON.stringify([]));
            updatePlanCounts();
            renderSavedPlans();
        }
    });

    document.getElementById('start-exploring-btn')?.addEventListener('click', () => {
        setActiveView('home-view');
    });
}

function removePlan(id) {
    let savedPlans = JSON.parse(localStorage.getItem('wanderlust_plans')) || [];
    savedPlans = savedPlans.filter(p => p.id !== id);
    localStorage.setItem('wanderlust_plans', JSON.stringify(savedPlans));
    
    // Update active filter view
    const activeFilter = document.querySelector('.plan-filter.active')?.dataset.filter || 'all';
    renderSavedPlans(activeFilter);
}

window.removePlan = removePlan;