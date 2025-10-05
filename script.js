// Global variables
let nationalMap, almatyMap;
let temperatureChart, precipitationChart;
let nasaDataIntegration;
let nasaAPIIntegration;
let regionPolygons = [];
let nasaLayers = {}; // Store active NASA layers

// NASA Earth Observation Data Sources
const nasaDataSources = {
    airQuality: {
        description: "MODIS Aerosol Optical Depth",
        source: "NASA MODIS Terra/Aqua",
        updateFrequency: "Daily"
    },
    vegetation: {
        description: "NDVI Vegetation Index",
        source: "NASA MODIS Terra",
        updateFrequency: "16-day composite"
    },
    temperature: {
        description: "Land Surface Temperature",
        source: "NASA MODIS Terra",
        updateFrequency: "Daily"
    },
    precipitation: {
        description: "GPM Precipitation",
        source: "NASA GPM",
        updateFrequency: "30-minute"
    }
};

// Environmental issues data for Kazakhstan
const kazakhstanIssues = [
    {
        id: 'drought-south',
        name: 'Drought Risk - South Kazakhstan',
        type: 'drought',
        coordinates: [42.3, 69.6],
        severity: 'high',
        description: 'Severe drought conditions affecting agricultural areas',
        nasaData: 'LST, NDVI, Precipitation',
        impact: 'Agricultural productivity, water scarcity',
        recommendations: [
            'Implement water conservation systems',
            'Develop drought-resistant crops',
            'Build water storage infrastructure'
        ]
    },
    {
        id: 'fire-risk-north',
        name: 'Wildfire Risk - Northern Forests',
        type: 'fire',
        coordinates: [54.0, 69.0],
        severity: 'high',
        description: 'High fire risk in forested areas due to climate change',
        nasaData: 'LST, NDVI, Fire Detection',
        impact: 'Ecosystem damage, air quality, biodiversity loss',
        recommendations: [
            'Implement early warning systems',
            'Create fire breaks and buffer zones',
            'Develop forest management plans'
        ]
    },
    {
        id: 'air-pollution-industrial',
        name: 'Air Pollution - Industrial Centers',
        type: 'pollution',
        coordinates: [49.8, 73.1],
        severity: 'moderate',
        description: 'Industrial air pollution in major cities',
        nasaData: 'AOD, Air Quality Index',
        impact: 'Public health, respiratory diseases',
        recommendations: [
            'Implement emission controls',
            'Develop green energy infrastructure',
            'Create air quality monitoring networks'
        ]
    },
    {
        id: 'flood-risk-urban',
        name: 'Flood Risk - Urban Areas',
        type: 'flooding',
        coordinates: [43.2, 76.9],
        severity: 'moderate',
        description: 'Flood risk in urban areas near rivers',
        nasaData: 'Precipitation, DEM, Land Cover',
        impact: 'Infrastructure damage, displacement',
        recommendations: [
            'Develop flood management systems',
            'Create green infrastructure',
            'Implement early warning systems'
        ]
    }
];

// Almaty specific urban planning data
const almatyPlanningData = [
    {
        id: 'green-space-1',
        name: 'Green Space Development',
        type: 'recommendation',
        coordinates: [43.25, 76.95],
        priority: 'high',
        description: 'New park needed in residential area',
        nasaData: 'NDVI, Land Use, Population Density',
        impact: 'Air quality improvement, recreation',
        timeline: '6 months',
        cost: '$2.5M',
        stakeholders: ['Parks Department', 'City Council', 'Residents']
    },
    {
        id: 'healthcare-1',
        name: 'Healthcare Infrastructure',
        type: 'recommendation',
        coordinates: [43.20, 76.90],
        priority: 'high',
        description: 'New hospital in underserved area',
        nasaData: 'Population Density, Accessibility',
        impact: 'Healthcare access, emergency response',
        timeline: '18 months',
        cost: '$15M',
        stakeholders: ['Health Department', 'Ministry of Health', 'Local Communities']
    },
    {
        id: 'transportation-1',
        name: 'Metro Extension',
        type: 'recommendation',
        coordinates: [43.18, 76.88],
        priority: 'medium',
        description: 'Metro station in growing district',
        nasaData: 'Population Growth, Traffic Patterns',
        impact: 'Reduced congestion, accessibility',
        timeline: '24 months',
        cost: '$8M',
        stakeholders: ['Transport Department', 'City Planning', 'Commuters']
    },
    {
        id: 'climate-adaptation',
        name: 'Climate Adaptation Zone',
        type: 'recommendation',
        coordinates: [43.22, 76.92],
        priority: 'high',
        description: 'Climate-resilient infrastructure development',
        nasaData: 'Temperature, Precipitation, Extreme Events',
        impact: 'Climate resilience, disaster preparedness',
        timeline: '36 months',
        cost: '$25M',
        stakeholders: ['Emergency Services', 'City Planning', 'Environmental Groups']
    }
];

// Climate prediction data
const climatePredictions = {
    temperature: {
        years: ['2024', '2025', '2026', '2027', '2028'],
        almaty: [12.5, 13.2, 13.8, 14.5, 15.1],
        national: [8.2, 8.8, 9.3, 9.9, 10.4]
    },
    precipitation: {
        years: ['2024', '2025', '2026', '2027', '2028'],
        almaty: [650, 580, 520, 480, 450],
        national: [320, 290, 260, 240, 220]
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize NASA data integration
    nasaDataIntegration = new NASADataIntegration();
    
    // Initialize NASA API Integration with API key
    const API_KEY = "NA9lWpDYyFg3ZLHFvqFr1YocML5P7iEP4pnJCPb5";
    nasaAPIIntegration = new NASAAPIIntegration(API_KEY);
    
    initializeSidebar();
    
    // Wait for the map container to be ready
    setTimeout(() => {
        initializeMainMap();
        initializeMapControls();
        initializeNASALayers();
    }, 100);
});

// Initialize sidebar interactions
function initializeSidebar() {
    // Dataset selection
    const datasetItems = document.querySelectorAll('.dataset-item');
    datasetItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all items
            datasetItems.forEach(i => i.classList.remove('active'));
            // Add active class to clicked item
            item.classList.add('active');
            
            // Get map type from data attribute
            const mapType = item.getAttribute('data-map');
            switchMapType(mapType);
        });
    });

    // Issue item interactions
    const issueItems = document.querySelectorAll('.issue-item');
    issueItems.forEach(item => {
        item.addEventListener('click', () => {
            const issueType = item.classList[1]; // drought, fire, pollution, flooding
            highlightIssueOnMap(issueType);
        });
    });

    // Source item interactions
    const sourceItems = document.querySelectorAll('.source-item');
    sourceItems.forEach(item => {
        item.addEventListener('click', () => {
            const sourceName = item.querySelector('.source-name').textContent;
            showSourceInfo(sourceName);
        });
    });

    // Comparison button
    const comparisonBtn = document.querySelector('.comparison-btn');
    if (comparisonBtn) {
        comparisonBtn.addEventListener('click', () => {
            toggleComparisonMode();
        });
    }
}

// Navigation functionality
function initializeNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabContents = document.querySelectorAll('.tab-content');

    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs and contents
            navTabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked tab and corresponding content
            tab.classList.add('active');
            const targetTab = tab.getAttribute('data-tab');
            document.getElementById(targetTab).classList.add('active');

            // Resize maps when switching tabs
            setTimeout(() => {
                if (targetTab === 'national' && nationalMap) {
                    nationalMap.invalidateSize();
                } else if (targetTab === 'almaty' && almatyMap) {
                    almatyMap.invalidateSize();
                }
            }, 100);
        });
    });
}

// Initialize national Kazakhstan map
function initializeNationalMap() {
    // Set view specifically for Kazakhstan with proper bounds
    nationalMap = L.map('nationalMap').setView([48.0, 66.0], 5);
    
    // Set maximum bounds to keep map focused on Kazakhstan
    const kazakhstanBounds = L.latLngBounds(
        L.latLng(40.9, 46.4), // Southwest corner
        L.latLng(55.4, 87.3)  // Northeast corner
    );
    nationalMap.setMaxBounds(kazakhstanBounds);
    nationalMap.setMinZoom(4);

    // Add base map with Kazakhstan-focused styling
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(nationalMap);

    // Hide loading indicator and show map
    setTimeout(() => {
        document.getElementById('nationalMapLoading').style.display = 'none';
        document.getElementById('nationalMap').style.display = 'block';
    }, 1500);

    // Add environmental issue markers
    kazakhstanIssues.forEach(issue => {
        const marker = L.marker(issue.coordinates).addTo(nationalMap);
        
        const severityColors = {
            'high': '#e74c3c',
            'moderate': '#f39c12',
            'low': '#27ae60'
        };

        const iconColors = {
            'drought': '#f39c12',
            'fire': '#e74c3c',
            'pollution': '#95a5a6',
            'flooding': '#3498db'
        };

        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                background-color: ${iconColors[issue.type]};
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            "></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        marker.setIcon(customIcon);

        // Create popup content
        const popupContent = `
            <div style="min-width: 300px;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${issue.name}</h3>
                <p style="margin-bottom: 10px;"><strong>Severity:</strong> <span style="color: ${severityColors[issue.severity]};">${issue.severity.toUpperCase()}</span></p>
                <p style="margin-bottom: 10px;">${issue.description}</p>
                <p style="margin-bottom: 10px;"><strong>NASA Data Sources:</strong> ${issue.nasaData}</p>
                <p style="margin-bottom: 15px;"><strong>Impact:</strong> ${issue.impact}</p>
                <h4 style="color: #2c3e50; margin-bottom: 8px;">Recommendations:</h4>
                <ul style="margin-left: 20px;">
                    ${issue.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        `;

        marker.bindPopup(popupContent);
    });

    // Add major cities of Kazakhstan with click handlers
    const kazakhstanCities = [
        {
            name: 'Almaty',
            coordinates: [43.2220, 76.8512],
            population: '2M',
            issues: ['Air Pollution', 'Urban Heat', 'Traffic'],
            color: '#e74c3c'
        },
        {
            name: 'Nur-Sultan (Astana)',
            coordinates: [51.1694, 71.4491],
            population: '1.2M',
            issues: ['Extreme Cold', 'Wind', 'Urban Sprawl'],
            color: '#3498db'
        },
        {
            name: 'Shymkent',
            coordinates: [42.3417, 69.5901],
            population: '1M',
            issues: ['Drought', 'Dust Storms', 'Water Scarcity'],
            color: '#f39c12'
        },
        {
            name: 'Aktobe',
            coordinates: [50.2800, 57.1700],
            population: '500K',
            issues: ['Industrial Pollution', 'Water Quality'],
            color: '#9b59b6'
        },
        {
            name: 'Taraz',
            coordinates: [42.9000, 71.3667],
            population: '400K',
            issues: ['Drought', 'Agricultural Stress'],
            color: '#27ae60'
        }
    ];

    kazakhstanCities.forEach(city => {
        const cityIcon = L.divIcon({
            className: 'city-marker',
            html: `<div style="
                background-color: ${city.color};
                width: 25px;
                height: 25px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 3px 15px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: bold;
                color: white;
            ">${city.name.charAt(0)}</div>`,
            iconSize: [25, 25],
            iconAnchor: [12, 12]
        });

        const cityMarker = L.marker(city.coordinates, { icon: cityIcon }).addTo(nationalMap);
        
        cityMarker.bindPopup(`
            <div style="min-width: 300px; text-align: center;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${city.name}</h3>
                <p style="margin-bottom: 8px;"><strong>Population:</strong> ${city.population}</p>
                <p style="margin-bottom: 15px;"><strong>Key Issues:</strong> ${city.issues.join(', ')}</p>
                ${city.name === 'Almaty' ? `
                    <button onclick="switchToAlmaty()" style="
                        background: #3498db;
                        color: white;
                        border: none;
                        padding: 10px 20px;
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: 600;
                        margin-top: 10px;
                        transition: all 0.3s ease;
                    " onmouseover="this.style.background='#2980b9'" onmouseout="this.style.background='#3498db'">
                        🏙️ View Detailed Analysis
                    </button>
                ` : `
                    <div style="
                        background: #ecf0f1;
                        padding: 10px;
                        border-radius: 8px;
                        color: #7f8c8d;
                        font-style: italic;
                    ">
                        Detailed analysis coming soon...
                    </div>
                `}
            </div>
        `);
    });
}

// Initialize Almaty city map
function initializeAlmatyMap() {
    almatyMap = L.map('almatyMap').setView([43.2220, 76.8512], 12);

    // Add base map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(almatyMap);

    // Hide loading indicator and show map
    setTimeout(() => {
        document.getElementById('almatyMapLoading').style.display = 'none';
        document.getElementById('almatyMap').style.display = 'block';
    }, 1500);

    // Add urban planning recommendations
    almatyPlanningData.forEach(item => {
        const priorityColors = {
            'high': '#e74c3c',
            'medium': '#f39c12',
            'low': '#27ae60'
        };

        const typeIcons = {
            'recommendation': '🏗️',
            'infrastructure': '🏢',
            'green': '🌳',
            'transport': '🚇'
        };

        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                background-color: ${priorityColors[item.priority]};
                width: 25px;
                height: 25px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
            ">${typeIcons[item.type] || '📍'}</div>`,
            iconSize: [25, 25],
            iconAnchor: [12, 12]
        });

        const marker = L.marker(item.coordinates, { icon: customIcon }).addTo(almatyMap);

        // Create detailed popup
        const popupContent = `
            <div style="min-width: 350px;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${item.name}</h3>
                <p style="margin-bottom: 10px;"><strong>Priority:</strong> <span style="color: ${priorityColors[item.priority]};">${item.priority.toUpperCase()}</span></p>
                <p style="margin-bottom: 10px;">${item.description}</p>
                <p style="margin-bottom: 10px;"><strong>NASA Data:</strong> ${item.nasaData}</p>
                <p style="margin-bottom: 10px;"><strong>Impact:</strong> ${item.impact}</p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0;">
                    <div><strong>Timeline:</strong> ${item.timeline}</div>
                    <div><strong>Cost:</strong> ${item.cost}</div>
                </div>
                <h4 style="color: #2c3e50; margin: 15px 0 8px 0;">Stakeholders:</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    ${item.stakeholders.map(stakeholder => 
                        `<span style="background: #ecf0f1; padding: 4px 8px; border-radius: 12px; font-size: 12px;">${stakeholder}</span>`
                    ).join('')}
                </div>
            </div>
        `;

        marker.bindPopup(popupContent);
    });
}

// Initialize prediction charts
function initializeCharts() {
    // Temperature chart
    const tempCtx = document.getElementById('temperatureChart').getContext('2d');
    temperatureChart = new Chart(tempCtx, {
        type: 'line',
        data: {
            labels: climatePredictions.temperature.years,
            datasets: [{
                label: 'Almaty Temperature (°C)',
                data: climatePredictions.temperature.almaty,
                borderColor: '#e74c3c',
                backgroundColor: 'rgba(231, 76, 60, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'National Average (°C)',
                data: climatePredictions.temperature.national,
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Temperature Trends (NASA MODIS Data)',
                    color: '#2c3e50'
                },
                legend: {
                    labels: {
                        color: '#2c3e50'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Temperature (°C)',
                        color: '#2c3e50'
                    },
                    ticks: {
                        color: '#7f8c8d'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year',
                        color: '#2c3e50'
                    },
                    ticks: {
                        color: '#7f8c8d'
                    }
                }
            }
        }
    });

    // Precipitation chart
    const precipCtx = document.getElementById('precipitationChart').getContext('2d');
    precipitationChart = new Chart(precipCtx, {
        type: 'bar',
        data: {
            labels: climatePredictions.precipitation.years,
            datasets: [{
                label: 'Almaty Precipitation (mm)',
                data: climatePredictions.precipitation.almaty,
                backgroundColor: 'rgba(52, 152, 219, 0.8)',
                borderColor: '#3498db',
                borderWidth: 1
            }, {
                label: 'National Average (mm)',
                data: climatePredictions.precipitation.national,
                backgroundColor: 'rgba(155, 89, 182, 0.8)',
                borderColor: '#9b59b6',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Precipitation Forecast (NASA GPM Data)',
                    color: '#2c3e50'
                },
                legend: {
                    labels: {
                        color: '#2c3e50'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Precipitation (mm)',
                        color: '#2c3e50'
                    },
                    ticks: {
                        color: '#7f8c8d'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year',
                        color: '#2c3e50'
                    },
                    ticks: {
                        color: '#7f8c8d'
                    }
                }
            }
        }
    });
}

// Switch to Almaty tab
function switchToAlmaty() {
    document.querySelector('[data-tab="almaty"]').click();
}

// NASA Data Integration Functions
function getNASAEarthData(dataType, coordinates, timeRange) {
    // This would integrate with actual NASA APIs
    // For demo purposes, returning mock data
    const mockData = {
        'air-quality': {
            aod: 0.3,
            pm25: 25,
            lastUpdate: '2024-01-15'
        },
        'vegetation': {
            ndvi: 0.65,
            vegetationHealth: 'Good',
            lastUpdate: '2024-01-10'
        },
        'temperature': {
            lst: 15.2,
            trend: 'increasing',
            lastUpdate: '2024-01-15'
        },
        'precipitation': {
            monthly: 45,
            trend: 'decreasing',
            lastUpdate: '2024-01-15'
        }
    };
    
    return mockData[dataType] || null;
}

// Initialize NASA data integration features
function initializeDataIntegration() {
    // Add data refresh functionality
    const refreshButtons = document.querySelectorAll('.refresh-data');
    refreshButtons.forEach(button => {
        button.addEventListener('click', async () => {
            await refreshAllData();
        });
    });

    // Add real-time data updates
    setInterval(async () => {
        await updateRealTimeData();
    }, 300000); // Update every 5 minutes
}

// Refresh all NASA data
async function refreshAllData() {
    try {
        nasaDataIntegration.clearCache();
        
        // Refresh national data
        const nationalData = await nasaDataIntegration.getComprehensiveData(
            [48.0, 66.0], 
            '2024-01-01', 
            '2024-01-31'
        );
        
        // Refresh Almaty data
        const almatyData = await nasaDataIntegration.getComprehensiveData(
            [43.2220, 76.8512], 
            '2024-01-01', 
            '2024-01-31'
        );
        
        console.log('Data refreshed successfully');
        updateUIWithNewData(nationalData, almatyData);
    } catch (error) {
        console.error('Error refreshing data:', error);
    }
}

// Update real-time data
async function updateRealTimeData() {
    try {
        // Update air quality data
        const almatyAirQuality = await nasaDataIntegration.getAirQualityData(
            [43.2220, 76.8512], 
            '2024-01-01', 
            '2024-01-31'
        );
        
        // Update temperature data
        const almatyTemperature = await nasaDataIntegration.getTemperatureData(
            [43.2220, 76.8512], 
            '2024-01-01', 
            '2024-01-31'
        );
        
        updateRealTimeIndicators(almatyAirQuality, almatyTemperature);
    } catch (error) {
        console.error('Error updating real-time data:', error);
    }
}

// Update UI with new data
function updateUIWithNewData(nationalData, almatyData) {
    // Update national map markers with new data
    if (nationalMap) {
        // Update marker popups with fresh data
        nationalMap.eachLayer(layer => {
            if (layer instanceof L.Marker) {
                // Update popup content with new data
                const newPopupContent = generateUpdatedPopupContent(layer, nationalData);
                layer.setPopupContent(newPopupContent);
            }
        });
    }
    
    // Update charts with new data
    if (temperatureChart && almatyData.temperature) {
        updateTemperatureChart(almatyData.temperature);
    }
    
    if (precipitationChart && almatyData.precipitation) {
        updatePrecipitationChart(almatyData.precipitation);
    }
}

// Generate updated popup content
function generateUpdatedPopupContent(marker, data) {
    // This would generate updated popup content based on fresh NASA data
    return `<div>Updated with latest NASA data: ${new Date().toLocaleString()}</div>`;
}

// Update temperature chart
function updateTemperatureChart(temperatureData) {
    if (temperatureChart) {
        temperatureChart.data.datasets[0].data = [
            temperatureData.lst.mean - 2,
            temperatureData.lst.mean - 1,
            temperatureData.lst.mean,
            temperatureData.lst.mean + 1,
            temperatureData.lst.mean + 2
        ];
        temperatureChart.update();
    }
}

// Update precipitation chart
function updatePrecipitationChart(precipitationData) {
    if (precipitationChart) {
        precipitationChart.data.datasets[0].data = precipitationData.precipitation.monthly;
        precipitationChart.update();
    }
}

// Update real-time indicators
function updateRealTimeIndicators(airQuality, temperature) {
    // Update air quality indicators
    const airQualityElements = document.querySelectorAll('.air-quality-indicator');
    airQualityElements.forEach(element => {
        element.textContent = `AQI: ${airQuality.airQuality.aqi}`;
        element.className = `air-quality-indicator ${getAQIClass(airQuality.airQuality.aqi)}`;
    });
    
    // Update temperature indicators
    const temperatureElements = document.querySelectorAll('.temperature-indicator');
    temperatureElements.forEach(element => {
        element.textContent = `${temperature.lst.mean.toFixed(1)}°C`;
    });
}

// Get AQI class for styling
function getAQIClass(aqi) {
    if (aqi <= 50) return 'good';
    if (aqi <= 100) return 'moderate';
    if (aqi <= 150) return 'unhealthy-sensitive';
    if (aqi <= 200) return 'unhealthy';
    return 'hazardous';
}

// Initialize main map
function initializeMainMap() {
    // Check if map container exists
    const mapContainer = document.getElementById('mainMap');
    if (!mapContainer) {
        console.error('Map container not found');
        return;
    }
    
    // Set view specifically for Kazakhstan with proper bounds
    mainMap = L.map('mainMap').setView([48.0, 66.0], 5);
    
    // Set maximum bounds to keep map focused on Kazakhstan
    const kazakhstanBounds = L.latLngBounds(
        L.latLng(40.9, 46.4), // Southwest corner
        L.latLng(55.4, 87.3)  // Northeast corner
    );
    mainMap.setMaxBounds(kazakhstanBounds);
    mainMap.setMinZoom(4);

    // Add base map with Kazakhstan-focused styling
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(mainMap);

    // Add Kazakhstan administrative regions
    addKazakhstanRegions();

    // Hide loading indicator and show map
    setTimeout(() => {
        document.getElementById('mapLoading').style.display = 'none';
        document.getElementById('mainMap').style.display = 'block';
        // Invalidate map size to ensure it fills the container
        setTimeout(() => {
            mainMap.invalidateSize();
            loadNationalMap();
        }, 100);
    }, 1500);

    // Update map info on move/zoom
    mainMap.on('moveend zoomend', updateMapInfo);
    
    // Handle window resize
    window.addEventListener('resize', () => {
        setTimeout(() => {
            mainMap.invalidateSize();
        }, 100);
    });
}

// Initialize map controls
function initializeMapControls() {
    // Zoom controls
    const zoomInBtn = document.querySelector('.zoom-in');
    const zoomOutBtn = document.querySelector('.zoom-out');
    
    if (zoomInBtn) {
        zoomInBtn.addEventListener('click', () => {
            mainMap.zoomIn();
        });
    }
    
    if (zoomOutBtn) {
        zoomOutBtn.addEventListener('click', () => {
            mainMap.zoomOut();
        });
    }

    // Fullscreen control
    const fullscreenBtn = document.querySelector('.fullscreen');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', () => {
            toggleFullscreen();
        });
    }

    // Download control
    const downloadBtn = document.querySelector('.download');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            downloadMapData();
        });
    }
}

// Update map information panel
function updateMapInfo() {
    if (!mainMap) return;
    
    const scale = mainMap.getZoom();
    const center = mainMap.getCenter();
    
    const scaleElement = document.getElementById('mapScale');
    const positionElement = document.getElementById('mapPosition');
    
    if (scaleElement) {
        scaleElement.textContent = `${scale.toFixed(2)}x`;
    }
    if (positionElement) {
        positionElement.textContent = `(${center.lat.toFixed(2)}, ${center.lng.toFixed(2)})`;
    }
}

// Toggle fullscreen
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

// Download map data
function downloadMapData() {
    alert('Downloading current map data...\n\nThis would export the current view and selected data for further analysis.');
}

// Switch map type based on sidebar selection
function switchMapType(mapType) {
    // Ensure map is properly sized
    setTimeout(() => {
        if (mainMap) {
            mainMap.invalidateSize();
        }
    }, 100);
    
    switch(mapType) {
        case 'national':
            loadNationalMap();
            break;
        case 'almaty':
            loadAlmatyMap();
            break;
        case 'climate':
            loadClimateMap();
            break;
    }
}

// Highlight specific issue on map
function highlightIssueOnMap(issueType) {
    // Find and highlight markers of this type
    if (mainMap) {
        mainMap.eachLayer(layer => {
            if (layer instanceof L.Marker) {
                // This would need to be implemented based on marker data
                console.log(`Highlighting ${issueType} issues`);
            }
        });
    }
}

// Show source information
function showSourceInfo(sourceName) {
    alert(`Information about ${sourceName}:\n\nThis data source provides real-time satellite observations for urban planning and environmental monitoring.`);
}

// Toggle comparison mode
function toggleComparisonMode() {
    alert('Comparison mode activated!\n\nThis feature allows you to compare different datasets and time periods for better analysis.');
}

// Load national map with environmental issues
function loadNationalMap() {
    if (!mainMap) return;
    
    // Clear existing markers
    mainMap.eachLayer(layer => {
        if (layer instanceof L.Marker) {
            mainMap.removeLayer(layer);
        }
    });

    // Add environmental issue markers
    kazakhstanIssues.forEach(issue => {
        const marker = L.marker(issue.coordinates).addTo(mainMap);
        
        const severityColors = {
            'high': '#e74c3c',
            'moderate': '#f39c12',
            'low': '#27ae60'
        };

        const iconColors = {
            'drought': '#f39c12',
            'fire': '#e74c3c',
            'pollution': '#95a5a6',
            'flooding': '#3498db'
        };

        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                background-color: ${iconColors[issue.type]};
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            "></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        marker.setIcon(customIcon);

        // Create popup content
        const popupContent = `
            <div style="min-width: 300px; color: #333;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${issue.name}</h3>
                <p style="margin-bottom: 10px;"><strong>Severity:</strong> <span style="color: ${severityColors[issue.severity]};">${issue.severity.toUpperCase()}</span></p>
                <p style="margin-bottom: 10px;">${issue.description}</p>
                <p style="margin-bottom: 10px;"><strong>NASA Data Sources:</strong> ${issue.nasaData}</p>
                <p style="margin-bottom: 15px;"><strong>Impact:</strong> ${issue.impact}</p>
                <h4 style="color: #2c3e50; margin-bottom: 8px;">Recommendations:</h4>
                <ul style="margin-left: 20px;">
                    ${issue.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        `;

        marker.bindPopup(popupContent);
    });
}

// Load Almaty detailed map
function loadAlmatyMap() {
    if (!mainMap) return;
    
    // Clear existing markers
    mainMap.eachLayer(layer => {
        if (layer instanceof L.Marker) {
            mainMap.removeLayer(layer);
        }
    });

    // Set view to Almaty
    mainMap.setView([43.2220, 76.8512], 12);

    // Add urban planning recommendations
    almatyPlanningData.forEach(item => {
        const priorityColors = {
            'high': '#e74c3c',
            'medium': '#f39c12',
            'low': '#27ae60'
        };

        const typeIcons = {
            'recommendation': '🏗️',
            'infrastructure': '🏢',
            'green': '🌳',
            'transport': '🚇'
        };

        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="
                background-color: ${priorityColors[item.priority]};
                width: 25px;
                height: 25px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
            ">${typeIcons[item.type] || '📍'}</div>`,
            iconSize: [25, 25],
            iconAnchor: [12, 12]
        });

        const marker = L.marker(item.coordinates, { icon: customIcon }).addTo(mainMap);

        // Create detailed popup
        const popupContent = `
            <div style="min-width: 350px; color: #333;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${item.name}</h3>
                <p style="margin-bottom: 10px;"><strong>Priority:</strong> <span style="color: ${priorityColors[item.priority]};">${item.priority.toUpperCase()}</span></p>
                <p style="margin-bottom: 10px;">${item.description}</p>
                <p style="margin-bottom: 10px;"><strong>NASA Data:</strong> ${item.nasaData}</p>
                <p style="margin-bottom: 10px;"><strong>Impact:</strong> ${item.impact}</p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0;">
                    <div><strong>Timeline:</strong> ${item.timeline}</div>
                    <div><strong>Cost:</strong> ${item.cost}</div>
                </div>
                <h4 style="color: #2c3e50; margin: 15px 0 8px 0;">Stakeholders:</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    ${item.stakeholders.map(stakeholder => 
                        `<span style="background: #ecf0f1; padding: 4px 8px; border-radius: 12px; font-size: 12px;">${stakeholder}</span>`
                    ).join('')}
                </div>
            </div>
        `;

        marker.bindPopup(popupContent);
    });
}

// Load climate predictions map
function loadClimateMap() {
    if (!mainMap) return;
    
    // Clear existing markers
    mainMap.eachLayer(layer => {
        if (layer instanceof L.Marker) {
            mainMap.removeLayer(layer);
        }
    });

    // Add climate prediction markers
    const climateMarkers = [
        {
            name: 'Temperature Rise',
            coordinates: [48.0, 66.0],
            type: 'temperature',
            prediction: '+2.5°C by 2028',
            severity: 'high'
        },
        {
            name: 'Drought Risk',
            coordinates: [42.0, 69.0],
            type: 'drought',
            prediction: 'Severe drought 2026-2027',
            severity: 'critical'
        },
        {
            name: 'Flood Risk',
            coordinates: [43.2, 76.9],
            type: 'flooding',
            prediction: 'Increased rainfall 2025-2026',
            severity: 'moderate'
        }
    ];

    climateMarkers.forEach(marker => {
        const icon = L.divIcon({
            className: 'climate-marker',
            html: `<div style="
                background-color: ${marker.severity === 'critical' ? '#e74c3c' : marker.severity === 'high' ? '#f39c12' : '#3498db'};
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            "></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        const mapMarker = L.marker(marker.coordinates, { icon: icon }).addTo(mainMap);
        
        mapMarker.bindPopup(`
            <div style="min-width: 250px; color: #333;">
                <h3 style="color: #2c3e50; margin-bottom: 10px;">${marker.name}</h3>
                <p style="margin-bottom: 10px;"><strong>Prediction:</strong> ${marker.prediction}</p>
                <p style="margin-bottom: 10px;"><strong>Severity:</strong> <span style="color: ${marker.severity === 'critical' ? '#e74c3c' : marker.severity === 'high' ? '#f39c12' : '#3498db'};">${marker.severity.toUpperCase()}</span></p>
            </div>
        `);
    });
}

// Add Kazakhstan administrative regions
function addKazakhstanRegions() {
    if (!mainMap) return;
    
    // Kazakhstan regions with their approximate boundaries and centers
    const kazakhstanRegions = [
        {
            name: 'West Kazakhstan',
            center: [51.2, 51.4],
            bounds: [[50.0, 46.0], [52.5, 54.0]],
            issues: ['Drought', 'Water Scarcity'],
            severity: 'high'
        },
        {
            name: 'Atyrau',
            center: [47.1, 51.9],
            bounds: [[46.0, 50.0], [48.5, 54.0]],
            issues: ['Industrial Pollution', 'Oil Spills'],
            severity: 'moderate'
        },
        {
            name: 'Mangystau',
            center: [43.8, 51.2],
            bounds: [[42.0, 50.0], [45.5, 53.0]],
            issues: ['Desertification', 'Water Scarcity'],
            severity: 'high'
        },
        {
            name: 'Aktobe',
            center: [50.3, 57.2],
            bounds: [[48.0, 54.0], [52.5, 60.0]],
            issues: ['Industrial Pollution', 'Air Quality'],
            severity: 'moderate'
        },
        {
            name: 'Kyzylorda',
            center: [44.8, 65.5],
            bounds: [[43.0, 62.0], [46.5, 68.0]],
            issues: ['Drought', 'Aral Sea Crisis'],
            severity: 'critical'
        },
        {
            name: 'Kostanay',
            center: [53.2, 63.6],
            bounds: [[51.0, 60.0], [55.0, 67.0]],
            issues: ['Agricultural Stress', 'Water Management'],
            severity: 'moderate'
        },
        {
            name: 'North Kazakhstan',
            center: [54.9, 69.4],
            bounds: [[52.0, 66.0], [57.0, 72.0]],
            issues: ['Extreme Cold', 'Energy'],
            severity: 'moderate'
        },
        {
            name: 'Akmola',
            center: [51.2, 71.4],
            bounds: [[49.0, 68.0], [53.0, 74.0]],
            issues: ['Urban Heat Island', 'Air Pollution'],
            severity: 'moderate'
        },
        {
            name: 'Karagandy',
            center: [49.8, 73.1],
            bounds: [[47.0, 70.0], [52.0, 76.0]],
            issues: ['Industrial Pollution', 'Mining Impact'],
            severity: 'high'
        },
        {
            name: 'South Kazakhstan',
            center: [42.3, 69.6],
            bounds: [[40.0, 66.0], [44.5, 72.0]],
            issues: ['Drought', 'Agricultural Stress'],
            severity: 'critical'
        },
        {
            name: 'Zhambyl',
            center: [42.9, 71.4],
            bounds: [[41.0, 68.0], [44.5, 74.0]],
            issues: ['Drought', 'Dust Storms'],
            severity: 'high'
        },
        {
            name: 'Almaty',
            center: [45.0, 78.4],
            bounds: [[42.0, 75.0], [48.0, 81.0]],
            issues: ['Air Pollution', 'Urban Heat', 'Traffic'],
            severity: 'high'
        },
        {
            name: 'Pavlodar',
            center: [52.3, 76.9],
            bounds: [[50.0, 73.0], [54.0, 80.0]],
            issues: ['Industrial Pollution', 'Water Quality'],
            severity: 'moderate'
        },
        {
            name: 'East Kazakhstan',
            center: [49.9, 82.6],
            bounds: [[47.0, 79.0], [52.0, 86.0]],
            issues: ['Mining Pollution', 'Forest Degradation'],
            severity: 'moderate'
        }
    ];

    // Add regions to map
    kazakhstanRegions.forEach(region => {
        // Create region polygon
        const regionPolygon = L.rectangle(region.bounds, {
            color: '#ffffff',
            weight: 1,
            fillColor: getRegionColor(region.severity),
            fillOpacity: 0.3,
            className: 'region-polygon'
        }).addTo(mainMap);

        // Add region label
        const regionLabel = L.marker(region.center, {
            icon: L.divIcon({
                className: 'region-label',
                html: `<div style="
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    font-weight: 600;
                    text-align: center;
                    white-space: nowrap;
                ">${region.name}</div>`,
                iconSize: [0, 0],
                iconAnchor: [0, 0]
            })
        }).addTo(mainMap);

        // Add click handler for region
        regionPolygon.on('click', () => {
            showRegionInfo(region);
        });

        // Add hover effects
        regionPolygon.on('mouseover', function() {
            this.setStyle({
                fillOpacity: 0.6,
                weight: 2
            });
        });

        regionPolygon.on('mouseout', function() {
            this.setStyle({
                fillOpacity: 0.3,
                weight: 1
            });
        });
    });
}

// Get color based on severity
function getRegionColor(severity) {
    const colors = {
        'critical': '#e74c3c',
        'high': '#f39c12',
        'moderate': '#3498db',
        'low': '#27ae60'
    };
    return colors[severity] || '#95a5a6';
}

// Show region information
function showRegionInfo(region) {
    const popupContent = `
        <div style="min-width: 300px; color: #333;">
            <h3 style="color: #2c3e50; margin-bottom: 10px;">${region.name}</h3>
            <p style="margin-bottom: 10px;"><strong>Environmental Issues:</strong></p>
            <ul style="margin-left: 20px; margin-bottom: 15px;">
                ${region.issues.map(issue => `<li>${issue}</li>`).join('')}
            </ul>
            <p style="margin-bottom: 10px;"><strong>Severity:</strong> <span style="color: ${getRegionColor(region.severity)};">${region.severity.toUpperCase()}</span></p>
            <div style="background: #f8f9fa; padding: 10px; border-radius: 5px; margin-top: 10px;">
                <p style="margin: 0; font-size: 0.9rem; color: #666;">
                    Click on markers for detailed NASA data analysis
                </p>
            </div>
        </div>
    `;

    L.popup()
        .setLatLng(region.center)
        .setContent(popupContent)
        .openOn(mainMap);
}

// Initialize NASA Layers
function initializeNASALayers() {
    if (!nationalMap || !nasaAPIIntegration) {
        console.warn('Map or NASA API not ready');
        return;
    }
    
    console.log('NASA API Integration initialized');
}

// Toggle NASA Layer visibility
function toggleNASALayer(layerType) {
    if (!nationalMap || !nasaAPIIntegration) {
        console.warn('Map or NASA API not ready');
        return;
    }

    const currentDate = '2024-09-01'; // You can make this dynamic

    // If layer exists, remove it
    if (nasaLayers[layerType]) {
        nationalMap.removeLayer(nasaLayers[layerType]);
        delete nasaLayers[layerType];
        showNotification(`${layerType.toUpperCase()} layer removed`, 'info');
        return;
    }

    // Add new layer based on type
    try {
        let layer;
        switch(layerType) {
            case 'ndvi':
                layer = nasaAPIIntegration.addNDVILayer(nationalMap, currentDate, 0.7);
                showNotification('NDVI Vegetation layer added', 'success');
                break;
            case 'fires':
                layer = nasaAPIIntegration.addFireLayer(nationalMap, currentDate, 0.8);
                showNotification('Fire Hotspots layer added', 'success');
                break;
            case 'truecolor':
                layer = nasaAPIIntegration.addTrueColorLayer(nationalMap, currentDate, 1.0);
                showNotification('True Color satellite imagery added', 'success');
                break;
            case 'aod':
                layer = nasaAPIIntegration.addAODLayer(nationalMap, currentDate, 0.7);
                showNotification('Air Quality (AOD) layer added', 'success');
                break;
            case 'population':
                layer = nasaAPIIntegration.addPopulationLayer(nationalMap, 0.6);
                showNotification('Population Density layer added', 'success');
                break;
            case 'power':
                // For POWER API, show data panel instead of layer
                showPowerDataPanel();
                return;
            default:
                showNotification('Unknown layer type', 'error');
                return;
        }
        
        if (layer) {
            nasaLayers[layerType] = layer;
        }
    } catch (error) {
        console.error('Error adding NASA layer:', error);
        showNotification('Error loading NASA layer', 'error');
    }
}

// Show POWER API data panel
async function showPowerDataPanel() {
    if (!nasaAPIIntegration) return;

    const lat = 43.2389; // Almaty
    const lon = 76.8897;
    const today = new Date();
    const endDate = formatDateForPower(today);
    const startDate = formatDateForPower(new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)); // 30 days ago

    showLoadingIndicator('Fetching NASA POWER climate data...');

    try {
        const analysis = await nasaAPIIntegration.getLocationAnalysis(lat, lon, startDate, endDate);
        hideLoadingIndicator();
        
        displayPowerDataPanel(analysis);
    } catch (error) {
        console.error('Error fetching POWER data:', error);
        hideLoadingIndicator();
        showNotification('Error fetching climate data. Using DEMO_KEY - please add your NASA API key.', 'error');
    }
}

// Display POWER data panel
function displayPowerDataPanel(analysis) {
    // Remove existing panel
    const existingPanel = document.querySelector('.power-data-panel');
    if (existingPanel) existingPanel.remove();

    const panel = document.createElement('div');
    panel.className = 'power-data-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(26, 26, 26, 0.98);
        backdrop-filter: blur(10px);
        border: 2px solid #3b82f6;
        border-radius: 12px;
        padding: 2rem;
        color: #ffffff;
        z-index: 10000;
        max-width: 600px;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 8px 32px rgba(59, 130, 246, 0.3);
    `;

    const { climateIndices, risks } = analysis;

    panel.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
            <h2 style="margin: 0; color: #3b82f6;">🌡️ NASA POWER Climate Data</h2>
            <button onclick="this.parentElement.parentElement.remove()" style="background: #e74c3c; border: none; color: white; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 1.2rem;">✕</button>
        </div>

        <div style="margin-bottom: 1.5rem;">
            <h3 style="color: #3b82f6; font-size: 1.1rem; margin-bottom: 1rem;">📊 Climate Indices (Last 30 days)</h3>
            
            ${climateIndices.temperature ? `
            <div style="background: rgba(42, 42, 42, 0.8); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <h4 style="margin: 0 0 0.5rem 0;">🌡️ Temperature</h4>
                <p><strong>Mean:</strong> ${climateIndices.temperature.mean.toFixed(1)}°C</p>
                <p><strong>Range:</strong> ${climateIndices.temperature.min.toFixed(1)}°C - ${climateIndices.temperature.max.toFixed(1)}°C</p>
                <p><strong>Trend:</strong> ${climateIndices.temperature.trend > 0 ? '📈 Increasing' : '📉 Decreasing'} (${climateIndices.temperature.trend.toFixed(3)}°C/day)</p>
            </div>
            ` : ''}

            ${climateIndices.precipitation ? `
            <div style="background: rgba(42, 42, 42, 0.8); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <h4 style="margin: 0 0 0.5rem 0;">💧 Precipitation</h4>
                <p><strong>Total:</strong> ${climateIndices.precipitation.total.toFixed(1)} mm</p>
                <p><strong>Mean Daily:</strong> ${climateIndices.precipitation.mean.toFixed(2)} mm</p>
                <p><strong>Max Daily:</strong> ${climateIndices.precipitation.max.toFixed(1)} mm</p>
                <p><strong>Trend:</strong> ${climateIndices.precipitation.trend > 0 ? '📈 Increasing' : '📉 Decreasing'}</p>
            </div>
            ` : ''}

            ${climateIndices.humidity ? `
            <div style="background: rgba(42, 42, 42, 0.8); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <h4 style="margin: 0 0 0.5rem 0;">💨 Relative Humidity</h4>
                <p><strong>Mean:</strong> ${climateIndices.humidity.mean.toFixed(1)}%</p>
                <p><strong>Range:</strong> ${climateIndices.humidity.min.toFixed(1)}% - ${climateIndices.humidity.max.toFixed(1)}%</p>
            </div>
            ` : ''}
        </div>

        <div style="margin-bottom: 1.5rem;">
            <h3 style="color: #3b82f6; font-size: 1.1rem; margin-bottom: 1rem;">⚠️ Risk Assessment</h3>
            
            <div style="background: rgba(42, 42, 42, 0.8); padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid ${getRiskColor(risks.drought.riskLevel)};">
                <h4 style="margin: 0 0 0.5rem 0;">🌵 Drought Risk</h4>
                <p><strong>Level:</strong> <span style="color: ${getRiskColor(risks.drought.riskLevel)};">${risks.drought.riskLevel.toUpperCase()}</span></p>
                <p><strong>Score:</strong> ${risks.drought.riskScore}/100</p>
                <p><strong>Factors:</strong></p>
                <ul style="margin: 0.5rem 0 0 1.5rem;">
                    ${risks.drought.factors.map(f => `<li>${f}</li>`).join('')}
                </ul>
            </div>

            <div style="background: rgba(42, 42, 42, 0.8); padding: 1rem; border-radius: 8px; border-left: 4px solid ${getRiskColor(risks.flood.riskLevel)};">
                <h4 style="margin: 0 0 0.5rem 0;">🌊 Flood Risk</h4>
                <p><strong>Level:</strong> <span style="color: ${getRiskColor(risks.flood.riskLevel)};">${risks.flood.riskLevel.toUpperCase()}</span></p>
                <p><strong>Score:</strong> ${risks.flood.riskScore}/100</p>
                <p><strong>Factors:</strong></p>
                <ul style="margin: 0.5rem 0 0 1.5rem;">
                    ${risks.flood.factors.map(f => `<li>${f}</li>`).join('')}
                </ul>
            </div>
        </div>

        <div style="background: rgba(59, 130, 246, 0.1); padding: 1rem; border-radius: 8px; border-left: 3px solid #3b82f6;">
            <p style="margin: 0; font-size: 0.9rem;">
                <strong>📡 Data Source:</strong> NASA POWER API<br>
                <strong>📅 Period:</strong> ${analysis.dateRange.start} to ${analysis.dateRange.end}<br>
                <strong>📍 Location:</strong> ${analysis.location.lat.toFixed(4)}, ${analysis.location.lon.toFixed(4)}
            </p>
        </div>
    `;

    document.body.appendChild(panel);
}

// Helper function to format date for POWER API (YYYYMMDD)
function formatDateForPower(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
}

// Helper function to get risk color
function getRiskColor(riskLevel) {
    const colors = {
        critical: '#e74c3c',
        high: '#f39c12',
        moderate: '#f1c40f',
        low: '#27ae60'
    };
    return colors[riskLevel] || '#888';
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        z-index: 10001;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Toggle Suitability Panel
function toggleSuitabilityPanel() {
    const controls = document.getElementById('suitabilityControls');
    const button = document.querySelector('.suitability-toggle-btn');
    
    if (controls.style.display === 'none') {
        controls.style.display = 'block';
        button.classList.add('active');
        button.innerHTML = '<span class="btn-icon">🎯</span> Hide Suitability Analysis';
        
        // Enable map click for analysis
        enableSuitabilityMapClick();
    } else {
        controls.style.display = 'none';
        button.classList.remove('active');
        button.innerHTML = '<span class="btn-icon">🎯</span> Suitability Analysis';
        
        // Disable map click
        disableSuitabilityMapClick();
    }
}

// Enable map click for suitability analysis
function enableSuitabilityMapClick() {
    if (!nationalMap) return;
    
    nationalMap.on('click', handleSuitabilityMapClick);
    nationalMap.getContainer().style.cursor = 'crosshair';
    showNotification('Click on the map to analyze a point', 'info');
}

// Disable map click
function disableSuitabilityMapClick() {
    if (!nationalMap) return;
    
    nationalMap.off('click', handleSuitabilityMapClick);
    nationalMap.getContainer().style.cursor = '';
}

// Handle map click for suitability analysis
async function handleSuitabilityMapClick(e) {
    const lat = e.latlng.lat;
    const lon = e.latlng.lng;
    const objectType = document.getElementById('objectTypeSelect').value;
    
    // Determine city name based on coordinates
    let cityName = 'Kazakhstan';
    if (lat > 42 && lat < 44 && lon > 76 && lon < 78) {
        cityName = 'Almaty';
    } else if (lat > 50 && lat < 52 && lon > 70 && lon < 72) {
        cityName = 'Astana';
    }
    
    if (analysisMode === 'single') {
        // Single point analysis
        showLoadingIndicator('Analyzing point...');
        
        try {
            const analysis = await suitabilityAnalyzer.analyzePoint(lat, lon, objectType, cityName);
            hideLoadingIndicator();
            
            // Add marker
            clearAnalysisMarkers();
            const marker = L.marker([lat, lon], {
                icon: L.divIcon({
                    className: 'analysis-marker',
                    html: `<div style="
                        background-color: ${analysis.result.color};
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        border: 4px solid white;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 16px;
                        font-weight: bold;
                        color: white;
                    ">${Math.round(analysis.result.score)}</div>`,
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                })
            }).addTo(nationalMap);
            
            analysisMarkers.push(marker);
            
            // Show results
            displaySuitabilityResults(analysis);
        } catch (error) {
            console.error('Error analyzing point:', error);
            hideLoadingIndicator();
            showNotification('Error analyzing point', 'error');
        }
    } else if (analysisMode === 'compare') {
        // Comparison mode - add point to list
        if (selectedPoints.length >= 2) {
            showNotification('Maximum 2 points for comparison. Remove a point or click "Compare"', 'error');
            return;
        }
        
        selectedPoints.push({ lat, lon, cityName });
        
        // Add marker
        const marker = L.marker([lat, lon], {
            icon: L.divIcon({
                className: 'analysis-marker',
                html: `<div style="
                    background-color: #3b82f6;
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                    font-weight: bold;
                    color: white;
                ">${selectedPoints.length}</div>`,
                iconSize: [35, 35],
                iconAnchor: [17.5, 17.5]
            })
        }).addTo(nationalMap);
        
        analysisMarkers.push(marker);
        updatePointsList();
        
        // Enable compare button if 2 points selected
        const compareBtn = document.getElementById('compareAnalyzeBtn');
        if (selectedPoints.length === 2) {
            compareBtn.disabled = false;
            compareBtn.textContent = 'Compare Points';
            showNotification('Two points selected! Click "Compare Points"', 'success');
        } else {
            compareBtn.textContent = `Compare Points (select ${2 - selectedPoints.length} more)`;
        }
    }
}

// Clear analysis markers
function clearAnalysisMarkers() {
    analysisMarkers.forEach(marker => {
        if (nationalMap) {
            nationalMap.removeLayer(marker);
        }
    });
    analysisMarkers = [];
}

// Update points list
function updatePointsList() {
    const container = document.getElementById('pointsContainer');
    container.innerHTML = selectedPoints.map((point, index) => `
        <div class="point-item">
            <span>📍 Point ${index + 1}: ${point.cityName} (${point.lat.toFixed(4)}, ${point.lon.toFixed(4)})</span>
            <button onclick="removePoint(${index})" class="remove-btn">✕</button>
        </div>
    `).join('');
}

// Remove point
function removePoint(index) {
    selectedPoints.splice(index, 1);
    if (analysisMarkers[index]) {
        nationalMap.removeLayer(analysisMarkers[index]);
        analysisMarkers.splice(index, 1);
    }
    updatePointsList();
    
    // Update compare button
    const compareBtn = document.getElementById('compareAnalyzeBtn');
    if (selectedPoints.length === 2) {
        compareBtn.disabled = false;
        compareBtn.textContent = 'Compare Points';
    } else {
        compareBtn.disabled = true;
        compareBtn.textContent = `Compare Points (select ${2 - selectedPoints.length} more)`;
    }
}

// Set analysis mode
function setAnalysisMode(mode) {
    analysisMode = mode;
    
    // Update button states
    document.getElementById('singleModeBtn').classList.toggle('active', mode === 'single');
    document.getElementById('compareModeBtn').classList.toggle('active', mode === 'compare');
    
    // Show/hide points list
    document.getElementById('selectedPointsList').style.display = mode === 'compare' ? 'block' : 'none';
    
    // Clear selections
    if (mode === 'single') {
        selectedPoints = [];
        clearAnalysisMarkers();
        const container = document.getElementById('pointsContainer');
        if (container) container.innerHTML = '';
    }
    
    showNotification(
        mode === 'single' ? 'Mode: single point analysis' : 'Mode: compare 2 points',
        'info'
    );
}

// Analyze selected points (for comparison)
async function analyzeSelectedPoints() {
    if (selectedPoints.length !== 2) {
        showNotification('Select exactly 2 points for comparison', 'error');
        return;
    }
    
    showLoadingIndicator('Analyzing and comparing points...');
    
    try {
        const objectType = document.getElementById('objectTypeSelect').value;
        const comparison = await suitabilityAnalyzer.comparePoints(selectedPoints, objectType);
        
        hideLoadingIndicator();
        
        // Update markers with scores
        comparison.analyses.forEach((analysis, index) => {
            if (analysisMarkers[index]) {
                nationalMap.removeLayer(analysisMarkers[index]);
            }
            
            const marker = L.marker([analysis.location.lat, analysis.location.lon], {
                icon: L.divIcon({
                    className: 'analysis-marker',
                    html: `<div style="
                        background-color: ${analysis.result.color};
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        border: 4px solid white;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 16px;
                        font-weight: bold;
                        color: white;
                    ">${Math.round(analysis.result.score)}</div>`,
                    iconSize: [40, 40],
                    iconAnchor: [20, 20]
                })
            }).addTo(nationalMap);
            
            analysisMarkers[index] = marker;
        });
        
        // Show comparison results
        displayComparisonResults(comparison);
    } catch (error) {
        console.error('Error comparing points:', error);
        hideLoadingIndicator();
        showNotification('Error comparing points', 'error');
    }
}

// Display suitability results (single point)
function displaySuitabilityResults(analysis) {
    // Remove existing panel
    const existingPanel = document.querySelector('.suitability-panel');
    if (existingPanel) existingPanel.remove();
    
    const panel = document.createElement('div');
    panel.className = 'suitability-panel';
    
    const { result, objectTypeInfo, location, components } = analysis;
    
    panel.innerHTML = `
        <div class="suitability-header">
            <h2>🎯 Suitability Analysis - ${objectTypeInfo.name}</h2>
            <button class="close-btn" onclick="this.parentElement.parentElement.remove()">✕</button>
        </div>
        
        <div class="suitability-content">
            <div class="location-info">
                <p><strong>📍 Location:</strong> ${location.cityName}</p>
                <p><strong>Coordinates:</strong> ${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}</p>
                <p class="type-desc">${objectTypeInfo.description}</p>
            </div>
            
            <div class="score-display" style="background: linear-gradient(135deg, ${result.color}22 0%, ${result.color}44 100%); border: 2px solid ${result.color};">
                <div class="score-circle" style="border-color: ${result.color};">
                    <div class="score-value" style="color: ${result.color};">${result.score.toFixed(0)}</div>
                    <div class="score-label">out of 100</div>
                </div>
                <div class="score-category">
                    <h3 style="color: ${result.color};">${result.category.icon} ${result.category.name}</h3>
                    <p style="color: #ccc;">${result.category.en}</p>
                </div>
            </div>
            
            <div class="components-section">
                <h3>📊 Analysis Components</h3>
                <div class="components-grid">
                    ${Object.entries(result.components).map(([key, score]) => {
                        const info = suitabilityAnalyzer.getComponentInfo(key);
                        const weight = result.weights[key];
                        return `
                            <div class="component-card">
                                <div class="component-header">
                                    <span class="component-icon">${info.icon}</span>
                                    <span class="component-name">${info.name}</span>
                                    <span class="component-weight">${(weight * 100).toFixed(0)}%</span>
                                </div>
                                <div class="component-score">
                                    <div class="score-bar">
                                        <div class="score-fill" style="width: ${score}%; background: ${score > 70 ? '#27ae60' : score > 40 ? '#f39c12' : '#e74c3c'};"></div>
                                    </div>
                                    <span class="score-text">${score.toFixed(1)}/100</span>
                                </div>
                                <p class="component-desc">${info.description}</p>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
            
            <div class="factors-section">
                ${result.topFactors.length > 0 ? `
                <div class="top-factors">
                    <h3>✅ Strengths</h3>
                    ${result.topFactors.map(factor => {
                        const info = suitabilityAnalyzer.getComponentInfo(factor.name);
                        return `
                            <div class="factor-item good">
                                <strong>${info.icon} ${info.name}:</strong> ${factor.score.toFixed(1)}/100
                            </div>
                        `;
                    }).join('')}
                </div>
                ` : ''}
                
                ${result.bottomFactors.length > 0 ? `
                <div class="bottom-factors">
                    <h3>⚠️ Problem Areas</h3>
                    ${result.bottomFactors.map(factor => {
                        const info = suitabilityAnalyzer.getComponentInfo(factor.name);
                        return `
                            <div class="factor-item bad">
                                <strong>${info.icon} ${info.name}:</strong> ${factor.score.toFixed(1)}/100
                            </div>
                        `;
                    }).join('')}
                </div>
                ` : ''}
            </div>
            
            <div class="explanation-section">
                <h3>💡 Detailed Analysis</h3>
                <div class="explanation-text">${analysis.explanation}</div>
            </div>
        </div>
    `;
    
    document.body.appendChild(panel);
}

// Display comparison results (2 points)
function displayComparisonResults(comparison) {
    // Remove existing panel
    const existingPanel = document.querySelector('.suitability-panel');
    if (existingPanel) existingPanel.remove();
    
    const panel = document.createElement('div');
    panel.className = 'suitability-panel';
    
    const { analyses, best, worst, average } = comparison;
    const objectTypeInfo = analyses[0].objectTypeInfo;
    
    panel.innerHTML = `
        <div class="suitability-header">
            <h2>📊 Point Comparison - ${objectTypeInfo.name}</h2>
            <button class="close-btn" onclick="this.parentElement.parentElement.remove()">✕</button>
        </div>
        
        <div class="suitability-content">
            <div class="comparison-summary">
                <h3>🎯 Summary</h3>
                <p><strong>Average Score:</strong> ${average.toFixed(1)}/100</p>
                <p><strong>Best Point:</strong> Point ${analyses.indexOf(best) + 1} (${best.result.score.toFixed(1)}/100)</p>
                <p><strong>Worst Point:</strong> Point ${analyses.indexOf(worst) + 1} (${worst.result.score.toFixed(1)}/100)</p>
            </div>
            
            <div class="comparison-table-wrapper">
                <table class="comparison-results-table">
                    <thead>
                        <tr>
                            <th>Parameter</th>
                            <th>Point 1</th>
                            <th>Point 2</th>
                            <th>Better</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>Overall Score</strong></td>
                            <td style="color: ${analyses[0].result.color};">${analyses[0].result.score.toFixed(1)}</td>
                            <td style="color: ${analyses[1].result.color};">${analyses[1].result.score.toFixed(1)}</td>
                            <td>${analyses[0].result.score > analyses[1].result.score ? '✅ Point 1' : '✅ Point 2'}</td>
                        </tr>
                        ${Object.keys(analyses[0].result.components).map(key => {
                            const info = suitabilityAnalyzer.getComponentInfo(key);
                            const score1 = analyses[0].result.components[key];
                            const score2 = analyses[1].result.components[key];
                            return `
                                <tr>
                                    <td>${info.icon} ${info.name}</td>
                                    <td>${score1.toFixed(1)}</td>
                                    <td>${score2.toFixed(1)}</td>
                                    <td>${score1 > score2 ? 'Point 1' : score2 > score1 ? 'Point 2' : 'Equal'}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="best-worst-comparison">
                <div class="best-point">
                    <h3>🏆 Best Point: Point ${analyses.indexOf(best) + 1}</h3>
                    <p><strong>Location:</strong> ${best.location.cityName}</p>
                    <p><strong>Coordinates:</strong> ${best.location.lat.toFixed(4)}, ${best.location.lon.toFixed(4)}</p>
                    <p><strong>Score:</strong> <span style="color: ${best.result.color}; font-size: 1.5rem; font-weight: bold;">${best.result.score.toFixed(1)}/100</span></p>
                    <p><strong>Category:</strong> ${best.result.category.icon} ${best.result.category.name}</p>
                </div>
                
                <div class="worst-point">
                    <h3>⚠️ Worst Point: Point ${analyses.indexOf(worst) + 1}</h3>
                    <p><strong>Location:</strong> ${worst.location.cityName}</p>
                    <p><strong>Coordinates:</strong> ${worst.location.lat.toFixed(4)}, ${worst.location.lon.toFixed(4)}</p>
                    <p><strong>Score:</strong> <span style="color: ${worst.result.color}; font-size: 1.5rem; font-weight: bold;">${worst.result.score.toFixed(1)}/100</span></p>
                    <p><strong>Category:</strong> ${worst.result.category.icon} ${worst.result.category.name}</p>
                </div>
            </div>
            
            <div class="explanation-section">
                <h3>💡 Recommendation</h3>
                <p style="font-size: 1.1rem; padding: 1rem; background: rgba(39, 174, 96, 0.1); border-left: 4px solid #27ae60; border-radius: 8px;">
                    <strong>Conclusion:</strong> Point ${analyses.indexOf(best) + 1} is better suited for constructing "${objectTypeInfo.name}" 
                    with an advantage of ${(best.result.score - worst.result.score).toFixed(1)} points.
                </p>
            </div>
        </div>
    `;
    
    document.body.appendChild(panel);
}

// Export functions for external use
window.switchToAlmaty = switchToAlmaty;
window.getNASAEarthData = getNASAEarthData;
window.refreshAllData = refreshAllData;
window.toggleNASALayer = toggleNASALayer;
window.toggleSuitabilityPanel = toggleSuitabilityPanel;
window.setAnalysisMode = setAnalysisMode;
window.removePoint = removePoint;
window.analyzeSelectedPoints = analyzeSelectedPoints;

