// Bengaluru Transit Hub - JavaScript Functionality

// Mock data for demonstration
const mockData = {
    busRoutes: [
        { number: '335E', route: 'Silk Board - Whitefield', eta: '5 min', stops: ['Silk Board', 'Koramangala', 'Marathahalli', 'Whitefield'] },
        { number: '500K', route: 'Kempegowda Bus Station', eta: '12 min', stops: ['City Market', 'Vidhana Soudha', 'Cubbon Park'] },
        { number: '201', route: 'Shivajinagar - Electronic City', eta: '8 min', stops: ['Shivajinagar', 'MG Road', 'BTM Layout', 'Electronic City'] },
        { number: '464A', route: 'Banashankari - Hebbal', eta: '15 min', stops: ['Banashankari', 'Jayanagar', 'Lalbagh', 'Hebbal'] }
    ],
    
    metroLines: [
        { name: 'Purple Line', color: 'purple', status: 'On Time', stations: ['Mysore Road', 'Magadi Road', 'Hosahalli', 'Vijayanagar'] },
        { name: 'Green Line', color: 'green', status: '2 min delay', stations: ['Yelachenahalli', 'Banashankari', 'Jayanagar', 'Majestic'] },
        { name: 'Blue Line', color: 'blue', status: 'On Time', stations: ['Kempegowda', 'Vidhana Soudha', 'Cubbon Park', 'MG Road'] }
    ],
    
    trafficRoutes: [
        { name: 'Outer Ring Road', level: 'heavy', color: '#dc2626' },
        { name: 'Hosur Road', level: 'moderate', color: '#d97706' },
        { name: 'Bannerghatta Road', level: 'light', color: '#059669' },
        { name: 'Electronic City Flyover', level: 'heavy', color: '#dc2626' },
        { name: 'Silk Board Junction', level: 'moderate', color: '#d97706' }
    ],
    
    locations: [
        'Koramangala', 'Electronic City', 'Whitefield', 'Banashankari', 'Jayanagar',
        'MG Road', 'Brigade Road', 'Commercial Street', 'Indiranagar', 'HSR Layout',
        'BTM Layout', 'Marathahalli', 'Bellandur', 'Sarjapur Road', 'Hebbal',
        'Yelahanka', 'Rajajinagar', 'Malleshwaram', 'Basavanagudi', 'Shivajinagar'
    ]
};

// DOM Elements
const routeForm = document.getElementById('route-form');
const fromLocation = document.getElementById('from-location');
const toLocation = document.getElementById('to-location');
const swapBtn = document.getElementById('swap-locations');
const routeResults = document.getElementById('routes');
const routeResultsContainer = document.getElementById('route-results-container');
const navLinks = document.querySelectorAll('.nav-link');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    startLiveUpdates();
    setupLocationAutocomplete();
});

function initializeApp() {
    console.log('Bengaluru Transit Hub initialized');
    updateLiveData();
}

function setupEventListeners() {
    // Route form submission
    routeForm.addEventListener('submit', handleRouteSearch);
    
    // Swap locations button
    swapBtn.addEventListener('click', swapLocations);
    
    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Transport mode checkboxes
    const transportCheckboxes = document.querySelectorAll('input[name="transport"]');
    transportCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateTransportModes);
    });
}

function handleRouteSearch(e) {
    e.preventDefault();
    
    const from = fromLocation.value.trim();
    const to = toLocation.value.trim();
    const selectedModes = getSelectedTransportModes();
    const preference = document.getElementById('route-preference').value;
    
    if (!from || !to) {
        showNotification('Please enter both source and destination', 'error');
        return;
    }
    
    if (from.toLowerCase() === to.toLowerCase()) {
        showNotification('Source and destination cannot be the same', 'error');
        return;
    }
    
    // Show loading state
    showLoadingState();
    
    // Simulate API call delay
    setTimeout(() => {
        const routes = generateRoutes(from, to, selectedModes, preference);
        displayRoutes(routes);
        scrollToResults();
    }, 1500);
}

function generateRoutes(from, to, modes, preference) {
    const routes = [];
    
    // Generate different route options based on selected modes
    if (modes.includes('bus')) {
        routes.push({
            type: 'Bus Route',
            duration: '45 min',
            cost: '₹25',
            transfers: 1,
            steps: [
                { type: 'walk', description: `Walk to ${from} Bus Stop`, duration: '5 min' },
                { type: 'bus', description: `Bus 335E to ${to}`, duration: '35 min' },
                { type: 'walk', description: `Walk to destination`, duration: '5 min' }
            ],
            preference: preference === 'cheapest' ? 'best' : 'good'
        });
    }
    
    if (modes.includes('metro')) {
        routes.push({
            type: 'Metro + Bus',
            duration: '38 min',
            cost: '₹35',
            transfers: 2,
            steps: [
                { type: 'walk', description: `Walk to ${from} Metro Station`, duration: '8 min' },
                { type: 'metro', description: `Purple Line to Majestic`, duration: '15 min' },
                { type: 'bus', description: `Bus 201 to ${to}`, duration: '12 min' },
                { type: 'walk', description: `Walk to destination`, duration: '3 min' }
            ],
            preference: preference === 'fastest' ? 'best' : 'good'
        });
    }
    
    if (modes.includes('auto')) {
        routes.push({
            type: 'Auto Rickshaw',
            duration: '32 min',
            cost: '₹180',
            transfers: 0,
            steps: [
                { type: 'auto', description: `Auto from ${from} to ${to}`, duration: '32 min' }
            ],
            preference: preference === 'least-transfers' ? 'best' : 'expensive'
        });
    }
    
    // Sort routes based on preference
    return routes.sort((a, b) => {
        if (preference === 'fastest') {
            return parseInt(a.duration) - parseInt(b.duration);
        } else if (preference === 'cheapest') {
            return parseInt(a.cost.replace('₹', '')) - parseInt(b.cost.replace('₹', ''));
        } else {
            return a.transfers - b.transfers;
        }
    });
}

function displayRoutes(routes) {
    routeResultsContainer.innerHTML = '';
    
    routes.forEach((route, index) => {
        const routeCard = createRouteCard(route, index === 0);
        routeResultsContainer.appendChild(routeCard);
    });
    
    routeResults.style.display = 'block';
}

function createRouteCard(route, isBest) {
    const card = document.createElement('div');
    card.className = 'route-card';
    
    const preferenceClass = isBest ? 'best-route' : '';
    const preferenceLabel = isBest ? '<span class="best-label">Recommended</span>' : '';
    
    card.innerHTML = `
        <div class="route-header ${preferenceClass}">
            <div>
                <span class="route-type">${route.type}</span>
                ${preferenceLabel}
            </div>
            <div class="route-stats">
                <span class="route-time">${route.duration}</span>
                <span class="route-cost">${route.cost}</span>
                <span class="route-transfers">${route.transfers} transfers</span>
            </div>
        </div>
        <div class="route-steps">
            ${route.steps.map(step => `
                <div class="route-step">
                    <div class="step-icon ${step.type}">
                        <i class="fas fa-${getStepIcon(step.type)}"></i>
                    </div>
                    <div class="step-details">
                        <span class="step-description">${step.description}</span>
                        <span class="step-duration">${step.duration}</span>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    return card;
}

function getStepIcon(type) {
    const icons = {
        walk: 'walking',
        bus: 'bus',
        metro: 'subway',
        auto: 'taxi'
    };
    return icons[type] || 'circle';
}

function swapLocations() {
    const fromValue = fromLocation.value;
    fromLocation.value = toLocation.value;
    toLocation.value = fromValue;
    
    // Add animation effect
    swapBtn.style.transform = 'rotate(180deg)';
    setTimeout(() => {
        swapBtn.style.transform = 'rotate(0deg)';
    }, 300);
}

function getSelectedTransportModes() {
    const checkboxes = document.querySelectorAll('input[name="transport"]:checked');
    return Array.from(checkboxes).map(cb => cb.value);
}

function updateTransportModes() {
    const selectedModes = getSelectedTransportModes();
    console.log('Selected transport modes:', selectedModes);
}

function handleNavigation(e) {
    e.preventDefault();
    
    // Remove active class from all links
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Add active class to clicked link
    e.target.classList.add('active');
    
    // Scroll to section
    const targetId = e.target.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);
    
    if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function setupLocationAutocomplete() {
    setupAutocomplete(fromLocation);
    setupAutocomplete(toLocation);
}

function setupAutocomplete(input) {
    input.addEventListener('input', function() {
        const value = this.value.toLowerCase();
        if (value.length < 2) return;
        
        const suggestions = mockData.locations.filter(location => 
            location.toLowerCase().includes(value)
        );
        
        showSuggestions(this, suggestions);
    });
}

function showSuggestions(input, suggestions) {
    // Remove existing suggestions
    const existingSuggestions = input.parentNode.querySelector('.suggestions');
    if (existingSuggestions) {
        existingSuggestions.remove();
    }
    
    if (suggestions.length === 0) return;
    
    const suggestionsList = document.createElement('div');
    suggestionsList.className = 'suggestions';
    suggestionsList.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 1000;
        max-height: 200px;
        overflow-y: auto;
    `;
    
    suggestions.slice(0, 5).forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = suggestion;
        item.style.cssText = `
            padding: 10px 15px;
            cursor: pointer;
            border-bottom: 1px solid #f3f4f6;
        `;
        
        item.addEventListener('click', () => {
            input.value = suggestion;
            suggestionsList.remove();
        });
        
        item.addEventListener('mouseenter', () => {
            item.style.backgroundColor = '#f3f4f6';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.backgroundColor = 'white';
        });
        
        suggestionsList.appendChild(item);
    });
    
    input.parentNode.style.position = 'relative';
    input.parentNode.appendChild(suggestionsList);
    
    // Remove suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!input.parentNode.contains(e.target)) {
            suggestionsList.remove();
        }
    });
}

function startLiveUpdates() {
    // Update live data every 30 seconds
    setInterval(updateLiveData, 30000);
}

function updateLiveData() {
    updateTrafficData();
    updateBusData();
    updateMetroData();
}

function updateTrafficData() {
    const trafficContainer = document.getElementById('traffic-updates');
    trafficContainer.innerHTML = '';
    
    mockData.trafficRoutes.forEach(route => {
        const item = document.createElement('div');
        item.className = 'traffic-item';
        item.innerHTML = `
            <span class="route-name">${route.name}</span>
            <span class="traffic-level ${route.level}">${capitalizeFirst(route.level)} Traffic</span>
        `;
        trafficContainer.appendChild(item);
    });
}

function updateBusData() {
    const busContainer = document.getElementById('bus-updates');
    busContainer.innerHTML = '';
    
    mockData.busRoutes.slice(0, 3).forEach(bus => {
        const item = document.createElement('div');
        item.className = 'bus-item';
        item.innerHTML = `
            <span class="bus-number">${bus.number}</span>
            <span class="bus-route">${bus.route}</span>
            <span class="bus-eta">${bus.eta}</span>
        `;
        busContainer.appendChild(item);
    });
}

function updateMetroData() {
    const metroContainer = document.getElementById('metro-updates');
    metroContainer.innerHTML = '';
    
    mockData.metroLines.forEach(line => {
        const item = document.createElement('div');
        item.className = 'metro-item';
        item.innerHTML = `
            <span class="line-color ${line.color}"></span>
            <span class="line-name">${line.name}</span>
            <span class="line-status">${line.status}</span>
        `;
        metroContainer.appendChild(item);
    });
}

function showLoadingState() {
    routeResultsContainer.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Finding the best routes for you...</p>
        </div>
    `;
    
    // Add loading spinner styles
    const style = document.createElement('style');
    style.textContent = `
        .loading-state {
            text-align: center;
            padding: 3rem;
        }
        
        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #f3f4f6;
            border-top: 4px solid #667eea;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 1rem;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .best-route {
            border-left: 5px solid #10b981 !important;
        }
        
        .best-label {
            background: #10b981;
            color: white;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.8rem;
            font-weight: 600;
            margin-left: 10px;
        }
        
        .route-stats {
            display: flex;
            gap: 15px;
            align-items: center;
        }
        
        .route-cost, .route-transfers {
            font-size: 0.9rem;
            color: #6b7280;
        }
        
        .step-details {
            display: flex;
            flex-direction: column;
            gap: 2px;
        }
        
        .step-duration {
            font-size: 0.8rem;
            color: #6b7280;
        }
    `;
    document.head.appendChild(style);
    
    routeResults.style.display = 'block';
}

function scrollToResults() {
    routeResults.scrollIntoView({ behavior: 'smooth' });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    if (type === 'error') {
        notification.style.background = '#ef4444';
    } else if (type === 'success') {
        notification.style.background = '#10b981';
    } else {
        notification.style.background = '#3b82f6';
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Add slide-in animation
const slideInStyle = document.createElement('style');
slideInStyle.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(slideInStyle);
