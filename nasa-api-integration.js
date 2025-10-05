/**
 * NASA API Integration Module
 * Comprehensive integration of NASA Earth Observation APIs:
 * - NASA POWER API (climate data)
 * - NASA GIBS (tile layers for visualization)
 * - SEDAC WMS (socio-economic data)
 * - Additional data sources
 */

class NASAAPIIntegration {
    constructor(apiKey = 'DEMO_KEY') {
        this.powerApiKey = apiKey;
        this.cache = new Map();
        this.cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours
        
        // GIBS layer configurations
        this.gibsLayers = {
            trueColor: 'MODIS_Terra_CorrectedReflectance_TrueColor',
            ndvi: 'MODIS_Terra_NDVI_8Day',
            viirs: 'VIIRS_SNPP_CorrectedReflectance_TrueColor',
            fires: 'MODIS_Aqua_Thermal_Anomalies_All',
            aod: 'MODIS_Combined_Value_Added_AOD'
        };
        
        // SEDAC WMS layers
        this.sedacLayers = {
            population: 'gpw-v4:gpw_v4_population_density_rev11_2020',
            landcover: 'gpw-v4:gpw_v4_land_water_area_rev11_2020',
            urbanExtent: 'grump-v1:grump_v1_urban_extents'
        };
    }

    /**
     * A) Fetch NASA POWER daily/annual climate data
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @param {string} startDate - Format: YYYYMMDD
     * @param {string} endDate - Format: YYYYMMDD
     * @param {Array} params - Parameters to fetch (default: T2M, PRECTOTCORR, RH, WS2M)
     * @returns {Promise<Object>} Climate data time series
     */
    async fetchPowerDaily(lat, lon, startDate, endDate, params = ['T2M', 'PRECTOTCORR', 'RH', 'WS2M']) {
        const cacheKey = `power_${lat}_${lon}_${startDate}_${endDate}_${params.join(',')}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).data;
        }

        try {
            const url = `https://power.larc.nasa.gov/api/temporal/daily/point?` +
                `parameters=${params.join(',')}&` +
                `community=RE&` +
                `latitude=${lat}&` +
                `longitude=${lon}&` +
                `start=${startDate}&` +
                `end=${endDate}&` +
                `format=JSON&` +
                `api_key=${this.powerApiKey}`;

            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`POWER API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            // Cache the result
            this.cache.set(cacheKey, {
                data: data.properties.parameter,
                timestamp: Date.now()
            });

            return data.properties.parameter;
        } catch (error) {
            console.error('Error fetching POWER data:', error);
            throw error;
        }
    }

    /**
     * Fetch annual/monthly averages from POWER API
     */
    async fetchPowerAnnual(lat, lon, startYear, endYear, params = ['T2M', 'PRECTOTCORR']) {
        const cacheKey = `power_annual_${lat}_${lon}_${startYear}_${endYear}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).data;
        }

        try {
            const url = `https://power.larc.nasa.gov/api/temporal/annual/point?` +
                `parameters=${params.join(',')}&` +
                `community=RE&` +
                `latitude=${lat}&` +
                `longitude=${lon}&` +
                `start=${startYear}&` +
                `end=${endYear}&` +
                `format=JSON&` +
                `api_key=${this.powerApiKey}`;

            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`POWER API error: ${response.status}`);
            }

            const data = await response.json();
            
            this.cache.set(cacheKey, {
                data: data.properties.parameter,
                timestamp: Date.now()
            });

            return data.properties.parameter;
        } catch (error) {
            console.error('Error fetching POWER annual data:', error);
            throw error;
        }
    }

    /**
     * B) Add GIBS tile layer to Leaflet map
     * @param {L.Map} map - Leaflet map instance
     * @param {string} layerName - GIBS layer name
     * @param {string} dateStr - Date in YYYY-MM-DD format
     * @param {Object} options - Additional Leaflet options
     * @returns {L.TileLayer} Leaflet tile layer
     */
    addGIBSTileLayer(map, layerName = 'MODIS_Terra_CorrectedReflectance_TrueColor', dateStr = '2024-09-01', options = {}) {
        const tileUrl = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layerName}/default/${dateStr}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`;
        
        const defaultOptions = {
            attribution: 'NASA GIBS',
            maxZoom: 9,
            tileSize: 256,
            ...options
        };

        const tileLayer = L.tileLayer(tileUrl, defaultOptions);
        
        if (map) {
            tileLayer.addTo(map);
        }
        
        return tileLayer;
    }

    /**
     * Add GIBS NDVI layer
     */
    addNDVILayer(map, dateStr = '2024-09-01', opacity = 0.7) {
        return this.addGIBSTileLayer(map, this.gibsLayers.ndvi, dateStr, { opacity });
    }

    /**
     * Add GIBS Fire/Thermal Anomalies layer
     */
    addFireLayer(map, dateStr = '2024-09-01', opacity = 0.8) {
        return this.addGIBSTileLayer(map, this.gibsLayers.fires, dateStr, { opacity });
    }

    /**
     * Add GIBS True Color layer
     */
    addTrueColorLayer(map, dateStr = '2024-09-01', opacity = 1.0) {
        return this.addGIBSTileLayer(map, this.gibsLayers.trueColor, dateStr, { opacity });
    }

    /**
     * Add GIBS AOD (Aerosol Optical Depth) layer
     */
    addAODLayer(map, dateStr = '2024-09-01', opacity = 0.7) {
        return this.addGIBSTileLayer(map, this.gibsLayers.aod, dateStr, { opacity });
    }

    /**
     * C) Add SEDAC WMS layer to Leaflet map
     * @param {L.Map} map - Leaflet map instance
     * @param {string} layer - SEDAC layer name
     * @param {number} opacity - Layer opacity (0-1)
     * @returns {L.TileLayer.WMS} WMS layer
     */
    addSEDACWMS(map, layer = 'gpw-v4:gpw_v4_population_density_rev11_2020', opacity = 0.6) {
        const url = 'https://sedac.ciesin.columbia.edu/geoserver/wms';
        
        const wmsLayer = L.tileLayer.wms(url, {
            layers: layer,
            format: 'image/png',
            transparent: true,
            attribution: 'SEDAC - NASA',
            opacity: opacity,
            maxZoom: 18
        });

        if (map) {
            wmsLayer.addTo(map);
        }

        return wmsLayer;
    }

    /**
     * Add population density layer
     */
    addPopulationLayer(map, opacity = 0.6) {
        return this.addSEDACWMS(map, this.sedacLayers.population, opacity);
    }

    /**
     * Add urban extent layer
     */
    addUrbanExtentLayer(map, opacity = 0.5) {
        return this.addSEDACWMS(map, this.sedacLayers.urbanExtent, opacity);
    }

    /**
     * Calculate climate indices from POWER data
     * @param {Object} powerData - Raw POWER API data
     * @returns {Object} Calculated indices
     */
    calculateClimateIndices(powerData) {
        const indices = {};

        // Temperature indices
        if (powerData.T2M) {
            const temps = Object.values(powerData.T2M);
            indices.temperature = {
                mean: this.calculateMean(temps),
                max: Math.max(...temps),
                min: Math.min(...temps),
                trend: this.calculateTrend(temps)
            };
        }

        // Precipitation indices
        if (powerData.PRECTOTCORR) {
            const precip = Object.values(powerData.PRECTOTCORR);
            indices.precipitation = {
                total: precip.reduce((sum, val) => sum + val, 0),
                mean: this.calculateMean(precip),
                max: Math.max(...precip),
                trend: this.calculateTrend(precip)
            };
        }

        // Humidity indices
        if (powerData.RH) {
            const humidity = Object.values(powerData.RH);
            indices.humidity = {
                mean: this.calculateMean(humidity),
                max: Math.max(...humidity),
                min: Math.min(...humidity)
            };
        }

        // Wind speed indices
        if (powerData.WS2M) {
            const windSpeed = Object.values(powerData.WS2M);
            indices.windSpeed = {
                mean: this.calculateMean(windSpeed),
                max: Math.max(...windSpeed)
            };
        }

        return indices;
    }

    /**
     * Calculate drought risk based on POWER data
     * @param {Object} powerData - POWER API data
     * @returns {Object} Drought risk assessment
     */
    calculateDroughtRisk(powerData) {
        const indices = this.calculateClimateIndices(powerData);
        
        let riskScore = 0;
        let riskLevel = 'low';
        const factors = [];

        // Low precipitation
        if (indices.precipitation && indices.precipitation.total < 300) {
            riskScore += 30;
            factors.push('Low annual precipitation');
        }

        // High temperature
        if (indices.temperature && indices.temperature.mean > 25) {
            riskScore += 25;
            factors.push('High average temperature');
        }

        // Low humidity
        if (indices.humidity && indices.humidity.mean < 40) {
            riskScore += 20;
            factors.push('Low humidity');
        }

        // Negative precipitation trend
        if (indices.precipitation && indices.precipitation.trend < -0.5) {
            riskScore += 25;
            factors.push('Decreasing precipitation trend');
        }

        // Determine risk level
        if (riskScore >= 70) riskLevel = 'critical';
        else if (riskScore >= 50) riskLevel = 'high';
        else if (riskScore >= 30) riskLevel = 'moderate';
        else riskLevel = 'low';

        return {
            riskScore,
            riskLevel,
            factors,
            indices,
            recommendations: this.getDroughtRecommendations(riskLevel)
        };
    }

    /**
     * Calculate flood risk based on POWER data
     */
    calculateFloodRisk(powerData) {
        const indices = this.calculateClimateIndices(powerData);
        
        let riskScore = 0;
        let riskLevel = 'low';
        const factors = [];

        // High precipitation
        if (indices.precipitation && indices.precipitation.total > 800) {
            riskScore += 35;
            factors.push('High annual precipitation');
        }

        // High max precipitation
        if (indices.precipitation && indices.precipitation.max > 100) {
            riskScore += 30;
            factors.push('Extreme precipitation events');
        }

        // Positive precipitation trend
        if (indices.precipitation && indices.precipitation.trend > 0.5) {
            riskScore += 20;
            factors.push('Increasing precipitation trend');
        }

        // High humidity
        if (indices.humidity && indices.humidity.mean > 70) {
            riskScore += 15;
            factors.push('High humidity levels');
        }

        if (riskScore >= 70) riskLevel = 'critical';
        else if (riskScore >= 50) riskLevel = 'high';
        else if (riskScore >= 30) riskLevel = 'moderate';
        else riskLevel = 'low';

        return {
            riskScore,
            riskLevel,
            factors,
            indices,
            recommendations: this.getFloodRecommendations(riskLevel)
        };
    }

    /**
     * Get comprehensive location analysis
     */
    async getLocationAnalysis(lat, lon, startDate, endDate) {
        try {
            // Fetch POWER data
            const powerData = await this.fetchPowerDaily(lat, lon, startDate, endDate);
            
            // Calculate indices and risks
            const climateIndices = this.calculateClimateIndices(powerData);
            const droughtRisk = this.calculateDroughtRisk(powerData);
            const floodRisk = this.calculateFloodRisk(powerData);

            return {
                location: { lat, lon },
                dateRange: { start: startDate, end: endDate },
                climateIndices,
                risks: {
                    drought: droughtRisk,
                    flood: floodRisk
                },
                rawData: powerData,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error in location analysis:', error);
            throw error;
        }
    }

    /**
     * Create layer control for multiple NASA layers
     */
    createLayerControl(map) {
        const baseLayers = {
            'OpenStreetMap': L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }),
            'Satellite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
                attribution: 'Esri'
            })
        };

        const overlayLayers = {};

        // Add control to map
        const layerControl = L.control.layers(baseLayers, overlayLayers, {
            position: 'topright',
            collapsed: false
        }).addTo(map);

        return layerControl;
    }

    /**
     * Add NASA overlay layers to layer control
     */
    addNASAOverlays(map, layerControl, dateStr = '2024-09-01') {
        const overlays = {
            'NDVI (Vegetation)': this.addNDVILayer(null, dateStr, 0.7),
            'Fire Hotspots': this.addFireLayer(null, dateStr, 0.8),
            'True Color': this.addTrueColorLayer(null, dateStr, 1.0),
            'AOD (Air Quality)': this.addAODLayer(null, dateStr, 0.7),
            'Population Density': this.addPopulationLayer(null, 0.6)
        };

        // Add each overlay to the control
        for (const [name, layer] of Object.entries(overlays)) {
            layerControl.addOverlay(layer, name);
        }

        return overlays;
    }

    // Helper methods
    calculateMean(values) {
        const filtered = values.filter(v => v !== null && v !== undefined && !isNaN(v));
        if (filtered.length === 0) return 0;
        return filtered.reduce((sum, val) => sum + val, 0) / filtered.length;
    }

    calculateTrend(values) {
        const filtered = values.filter(v => v !== null && v !== undefined && !isNaN(v));
        if (filtered.length < 2) return 0;
        
        const n = filtered.length;
        const xMean = (n - 1) / 2;
        const yMean = this.calculateMean(filtered);
        
        let numerator = 0;
        let denominator = 0;
        
        for (let i = 0; i < n; i++) {
            numerator += (i - xMean) * (filtered[i] - yMean);
            denominator += (i - xMean) ** 2;
        }
        
        return denominator === 0 ? 0 : numerator / denominator;
    }

    getDroughtRecommendations(riskLevel) {
        const recommendations = {
            critical: [
                'Implement emergency water conservation measures',
                'Restrict non-essential water use',
                'Develop alternative water sources',
                'Deploy drought-resistant infrastructure'
            ],
            high: [
                'Monitor water resources closely',
                'Implement water-saving technologies',
                'Prepare drought response plans',
                'Increase water storage capacity'
            ],
            moderate: [
                'Maintain water conservation practices',
                'Monitor precipitation patterns',
                'Plan for potential water shortages'
            ],
            low: [
                'Continue regular monitoring',
                'Maintain water infrastructure'
            ]
        };
        return recommendations[riskLevel] || recommendations.low;
    }

    getFloodRecommendations(riskLevel) {
        const recommendations = {
            critical: [
                'Implement emergency flood defenses',
                'Evacuate high-risk areas if necessary',
                'Deploy emergency response teams',
                'Activate flood warning systems'
            ],
            high: [
                'Strengthen drainage systems',
                'Clear water channels and culverts',
                'Prepare emergency response plans',
                'Monitor weather forecasts closely'
            ],
            moderate: [
                'Maintain drainage infrastructure',
                'Monitor precipitation levels',
                'Review flood response procedures'
            ],
            low: [
                'Continue regular monitoring',
                'Maintain flood defenses'
            ]
        };
        return recommendations[riskLevel] || recommendations.low;
    }

    // Cache management
    isCacheValid(key) {
        const cached = this.cache.get(key);
        if (!cached) return false;
        return (Date.now() - cached.timestamp) < this.cacheExpiry;
    }

    clearCache() {
        this.cache.clear();
    }

    getCacheStats() {
        return {
            size: this.cache.size,
            keys: Array.from(this.cache.keys())
        };
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NASAAPIIntegration;
} else {
    window.NASAAPIIntegration = NASAAPIIntegration;
}
