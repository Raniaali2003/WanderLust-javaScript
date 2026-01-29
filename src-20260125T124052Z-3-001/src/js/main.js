// main.js
import { initializeApp, initNavigation } from './app.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log("🌍 Wanderlust Planner: Initializing...");

   
    initializeApp();
    initNavigation();

    console.log("✅ Wanderlust Planner: Ready!");
});