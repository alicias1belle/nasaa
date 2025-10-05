/**
 * NASA Earth Observation Data Integration Module
 * Provides functions to access and process NASA satellite data for urban planning
 */

class NASADataIntegration {
    constructor() {
        this.apiBaseUrl = 'https://api.nasa.gov';
        this.apiKey = 'DEMO_KEY'; // Replace with actual API key
        this.dataCache = new Map();
        this.cacheExpiry = 24 * 60 * 60 * 1000; // 24 hours
    }

    /**
     * Get MODIS Aerosol Optical Depth data for air quality assessment
     * @param {Array} coordinates - [latitude, longitude]
     * @param {string} startDate - Start date in YYYY-MM-DD format
     * @param {string} endDate - End date in YYYY-MM-DD format
     * @returns {Promise<Object>} AOD data and air quality metrics
     */
    async getAirQualityData(coordinates, startDate, endDate) {
        const cacheKey = `air_quality_${coordinates.join('_')}_${startDate}_${endDate}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.dataCache.get(cacheKey);
        }

        try {
            // Simulate NASA API call for MODIS AOD data
            const mockData = {
                coordinates: coordinates,
                dateRange: { start: startDate, end: endDate },
                aod: {
                    mean: 0.35,
                    max: 0.65,
                    min: 0.15,
                    trend: 'decreasing'
                },
                airQuality: {
                    aqi: 85,
                    category: 'Moderate',
                    pm25: 28,
                    pm10: 45,
                    no2: 12
                },
                healthImpact: {
                    riskLevel: 'Moderate',
                    recommendations: [
                        'Sensitive groups should limit outdoor activities',
                        'Consider air purifiers in indoor spaces',
                        'Monitor air quality alerts'
                    ]
                },
                dataSource: 'MODIS Terra/Aqua',
                lastUpdate: new Date().toISOString()
            };

            this.dataCache.set(cacheKey, mockData);
            return mockData;
        } catch (error) {
            console.error('Error fetching air quality data:', error);
            throw new Error('Failed to retrieve air quality data');
        }
    }

    /**
     * Get vegetation health data using NDVI from MODIS
     * @param {Array} coordinates - [latitude, longitude]
     * @param {string} startDate - Start date in YYYY-MM-DD format
     * @param {string} endDate - End date in YYYY-MM-DD format
     * @returns {Promise<Object>} NDVI data and vegetation health metrics
     */
    async getVegetationData(coordinates, startDate, endDate) {
        const cacheKey = `vegetation_${coordinates.join('_')}_${startDate}_${endDate}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.dataCache.get(cacheKey);
        }

        try {
            const mockData = {
                coordinates: coordinates,
                dateRange: { start: startDate, end: endDate },
                ndvi: {
                    mean: 0.65,
                    max: 0.85,
                    min: 0.35,
                    trend: 'stable'
                },
                vegetationHealth: {
                    status: 'Good',
                    coverage: '75%',
                    biomass: 'High',
                    stress: 'Low'
                },
                recommendations: [
                    'Maintain current green space coverage',
                    'Consider expanding urban forests',
                    'Monitor for drought stress'
                ],
                dataSource: 'MODIS Terra',
                lastUpdate: new Date().toISOString()
            };

            this.dataCache.set(cacheKey, mockData);
            return mockData;
        } catch (error) {
            console.error('Error fetching vegetation data:', error);
            throw new Error('Failed to retrieve vegetation data');
        }
    }

    /**
     * Get land surface temperature data from MODIS
     * @param {Array} coordinates - [latitude, longitude]
     * @param {string} startDate - Start date in YYYY-MM-DD format
     * @param {string} endDate - End date in YYYY-MM-DD format
     * @returns {Promise<Object>} LST data and temperature analysis
     */
    async getTemperatureData(coordinates, startDate, endDate) {
        const cacheKey = `temperature_${coordinates.join('_')}_${startDate}_${endDate}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.dataCache.get(cacheKey);
        }

        try {
            const mockData = {
                coordinates: coordinates,
                dateRange: { start: startDate, end: endDate },
                lst: {
                    mean: 15.2,
                    max: 28.5,
                    min: -5.3,
                    trend: 'increasing',
                    rate: '+0.8°C per decade'
                },
                urbanHeatIsland: {
                    intensity: 'Moderate',
                    hotspots: [
                        { coordinates: [43.25, 76.95], intensity: 'High' },
                        { coordinates: [43.20, 76.90], intensity: 'Medium' }
                    ]
                },
                recommendations: [
                    'Implement green roof programs',
                    'Increase urban tree canopy',
                    'Develop cooling infrastructure'
                ],
                dataSource: 'MODIS Terra',
                lastUpdate: new Date().toISOString()
            };

            this.dataCache.set(cacheKey, mockData);
            return mockData;
        } catch (error) {
            console.error('Error fetching temperature data:', error);
            throw new Error('Failed to retrieve temperature data');
        }
    }

    /**
     * Get precipitation data from GPM
     * @param {Array} coordinates - [latitude, longitude]
     * @param {string} startDate - Start date in YYYY-MM-DD format
     * @param {string} endDate - End date in YYYY-MM-DD format
     * @returns {Promise<Object>} Precipitation data and flood risk assessment
     */
    async getPrecipitationData(coordinates, startDate, endDate) {
        const cacheKey = `precipitation_${coordinates.join('_')}_${startDate}_${endDate}`;
        
        if (this.isCacheValid(cacheKey)) {
            return this.dataCache.get(cacheKey);
        }

        try {
            const mockData = {
                coordinates: coordinates,
                dateRange: { start: startDate, end: endDate },
                precipitation: {
                    total: 450,
                    monthly: [25, 30, 45, 60, 55, 40, 35, 30, 25, 20, 15, 10],
                    trend: 'decreasing',
                    rate: '-2.5mm per year'
                },
                floodRisk: {
                    level: 'Moderate',
                    factors: [
                        'Urban development in floodplains',
                        'Insufficient drainage infrastructure',
                        'Climate change impacts'
                    ]
                },
                recommendations: [
                    'Improve stormwater management',
                    'Implement green infrastructure',
                    'Develop flood early warning systems'
                ],
                dataSource: 'NASA GPM',
                lastUpdate: new Date().toISOString()
            };

            this.dataCache.set(cacheKey, mockData);
            return mockData;
        } catch (error) {
            console.error('Error fetching precipitation data:', error);
            throw new Error('Failed to retrieve precipitation data');
        }
    }

    /**
     * Get comprehensive environmental data for a specific location
     * @param {Array} coordinates - [latitude, longitude]
     * @param {string} startDate - Start date in YYYY-MM-DD format
     * @param {string} endDate - End date in YYYY-MM-DD format
     * @returns {Promise<Object>} Combined environmental data
     */
    async getComprehensiveData(coordinates, startDate, endDate) {
        try {
            const [airQuality, vegetation, temperature, precipitation] = await Promise.all([
                this.getAirQualityData(coordinates, startDate, endDate),
                this.getVegetationData(coordinates, startDate, endDate),
                this.getTemperatureData(coordinates, startDate, endDate),
                this.getPrecipitationData(coordinates, startDate, endDate)
            ]);

            return {
                coordinates: coordinates,
                dateRange: { start: startDate, end: endDate },
                airQuality: airQuality,
                vegetation: vegetation,
                temperature: temperature,
                precipitation: precipitation,
                overallHealth: this.calculateOverallHealth(airQuality, vegetation, temperature, precipitation),
                recommendations: this.generateComprehensiveRecommendations(airQuality, vegetation, temperature, precipitation),
                lastUpdate: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error fetching comprehensive data:', error);
            throw new Error('Failed to retrieve comprehensive environmental data');
        }
    }

    /**
     * Calculate overall environmental health score
     * @param {Object} airQuality - Air quality data
     * @param {Object} vegetation - Vegetation data
     * @param {Object} temperature - Temperature data
     * @param {Object} precipitation - Precipitation data
     * @returns {Object} Overall health assessment
     */
    calculateOverallHealth(airQuality, vegetation, temperature, precipitation) {
        const scores = {
            airQuality: this.scoreAirQuality(airQuality.aqi),
            vegetation: this.scoreVegetation(vegetation.ndvi.mean),
            temperature: this.scoreTemperature(temperature.lst.mean),
            precipitation: this.scorePrecipitation(precipitation.precipitation.total)
        };

        const overallScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / Object.keys(scores).length;

        return {
            score: Math.round(overallScore),
            category: this.getHealthCategory(overallScore),
            breakdown: scores,
            trends: {
                airQuality: airQuality.aod.trend,
                vegetation: vegetation.ndvi.trend,
                temperature: temperature.lst.trend,
                precipitation: precipitation.precipitation.trend
            }
        };
    }

    /**
     * Generate comprehensive recommendations based on all data sources
     * @param {Object} airQuality - Air quality data
     * @param {Object} vegetation - Vegetation data
     * @param {Object} temperature - Temperature data
     * @param {Object} precipitation - Precipitation data
     * @returns {Array} Comprehensive recommendations
     */
    generateComprehensiveRecommendations(airQuality, vegetation, temperature, precipitation) {
        const recommendations = [];

        // Air quality recommendations
        if (airQuality.aqi > 100) {
            recommendations.push({
                category: 'Air Quality',
                priority: 'High',
                action: 'Implement air pollution control measures',
                stakeholders: ['Environmental Department', 'Industrial Companies', 'City Council']
            });
        }

        // Vegetation recommendations
        if (vegetation.ndvi.mean < 0.5) {
            recommendations.push({
                category: 'Green Space',
                priority: 'High',
                action: 'Increase urban green space coverage',
                stakeholders: ['Parks Department', 'City Planning', 'Environmental Groups']
            });
        }

        // Temperature recommendations
        if (temperature.lst.mean > 20) {
            recommendations.push({
                category: 'Urban Heat',
                priority: 'Medium',
                action: 'Develop urban cooling strategies',
                stakeholders: ['City Planning', 'Architecture Department', 'Environmental Groups']
            });
        }

        // Precipitation recommendations
        if (precipitation.precipitation.total < 300) {
            recommendations.push({
                category: 'Water Management',
                priority: 'High',
                action: 'Implement water conservation measures',
                stakeholders: ['Water Department', 'Agriculture Department', 'City Council']
            });
        }

        return recommendations;
    }

    // Helper methods for scoring
    scoreAirQuality(aqi) {
        if (aqi <= 50) return 100;
        if (aqi <= 100) return 80;
        if (aqi <= 150) return 60;
        if (aqi <= 200) return 40;
        return 20;
    }

    scoreVegetation(ndvi) {
        if (ndvi >= 0.7) return 100;
        if (ndvi >= 0.5) return 80;
        if (ndvi >= 0.3) return 60;
        if (ndvi >= 0.1) return 40;
        return 20;
    }

    scoreTemperature(lst) {
        if (lst >= 10 && lst <= 20) return 100;
        if (lst >= 5 && lst <= 25) return 80;
        if (lst >= 0 && lst <= 30) return 60;
        return 40;
    }

    scorePrecipitation(total) {
        if (total >= 500) return 100;
        if (total >= 400) return 80;
        if (total >= 300) return 60;
        if (total >= 200) return 40;
        return 20;
    }

    getHealthCategory(score) {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Moderate';
        if (score >= 20) return 'Poor';
        return 'Critical';
    }

    // Cache management
    isCacheValid(key) {
        const cached = this.dataCache.get(key);
        if (!cached) return false;
        return (Date.now() - cached.timestamp) < this.cacheExpiry;
    }

    clearCache() {
        this.dataCache.clear();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NASADataIntegration;
} else {
    window.NASADataIntegration = NASADataIntegration;
}
