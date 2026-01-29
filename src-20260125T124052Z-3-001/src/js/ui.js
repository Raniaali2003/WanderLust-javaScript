
// 1. Select the main elements we'll be changing often
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item');
const pageTitle = document.getElementById('page-title');

/**
 * Switches the visible section based on the clicked sidebar item
 * @param {string} viewId - The ID of the view to show (e.g., 'holidays', 'weather')
 */
export function setActiveView(viewId) {
    // Remove 'active' class from all views and nav links
    views.forEach(view => view.classList.remove('active'));
    navItems.forEach(nav => nav.classList.remove('active'));

    // Add 'active' class to the correct view and link
    const targetView = document.getElementById(`${viewId}-view`);
    const targetLink = document.querySelector(`[data-view="${viewId}"]`);

    if (targetView && targetLink) {
        targetView.classList.add('active');
        targetLink.classList.add('active');
        
        // Update the Header title dynamically
        const linkText = targetLink.querySelector('span').textContent;
        pageTitle.textContent = linkText;
    }
}

/**
 * Updates the country name/stats globally on the UI
 * @param {string} countryName 
 */
export function updateDashboardHeader(countryName) {
    const dashboardSub = document.querySelector('.dashboard-subtitle');
    if (dashboardSub) {
        dashboardSub.textContent = `Currently viewing data for: ${countryName}`;
    }
}

/**
 * Utility to show a loading state on a specific element
 */
export function toggleLoading(elementId, isLoading) {
    const el = document.getElementById(elementId);
    if (el) {
        el.style.opacity = isLoading ? '0.5' : '1';
        el.style.pointerEvents = isLoading ? 'none' : 'auto';
    }
}