/**
 * Advanced Climate Forecasting and Strategic Planning System
 * Uses NASA POWER API data with linear regression and mathematical models
 */

class ForecastSystem {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://power.larc.nasa.gov/api/temporal/daily/point';
        this.historicalData = null;
        this.forecastYears = 5;
    }

    /**
     * Fetch historical NASA POWER data (5-10 years)
     */
    async fetchHistoricalData(lat = 43.2389, lon = 76.8897, yearsBack = 5) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setFullYear(endDate.getFullYear() - yearsBack);

        const start = this.formatDate(startDate);
        const end = this.formatDate(endDate);

        const url = `${this.baseUrl}?parameters=T2M,PRECTOTCORR,T2M_MAX,T2M_MIN&start=${start}&end=${end}&latitude=${lat}&longitude=${lon}&community=RE&format=JSON&api_key=${this.apiKey}`;

        try {
            const response = await fetch(url);
            const data = await response.json();
            this.historicalData = data.properties.parameter;
            return this.historicalData;
        } catch (error) {
            console.error('Error fetching historical data:', error);
            throw error;
        }
    }

    /**
     * Linear regression for time series forecasting
     */
    linearRegression(xValues, yValues) {
        const n = xValues.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

        for (let i = 0; i < n; i++) {
            sumX += xValues[i];
            sumY += yValues[i];
            sumXY += xValues[i] * yValues[i];
            sumXX += xValues[i] * xValues[i];
        }

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        return { slope, intercept };
    }

    /**
     * Forecast temperature for next N years
     */
    forecastTemperature(years = 5) {
        if (!this.historicalData || !this.historicalData.T2M) {
            throw new Error('Historical data not loaded');
        }

        const temps = Object.values(this.historicalData.T2M);
        const xValues = temps.map((_, i) => i);
        const { slope, intercept } = this.linearRegression(xValues, temps);

        const forecast = [];
        const currentYear = new Date().getFullYear();
        
        for (let i = 0; i < years; i++) {
            const futureIndex = temps.length + (i * 365);
            const predictedTemp = slope * futureIndex + intercept;
            forecast.push({
                year: currentYear + i + 1,
                temperature: parseFloat(predictedTemp.toFixed(2)),
                trend: slope > 0 ? 'increasing' : 'decreasing',
                changeRate: parseFloat((slope * 365).toFixed(3))
            });
        }

        return forecast;
    }

    /**
     * Forecast precipitation for next N years
     */
    forecastPrecipitation(years = 5) {
        if (!this.historicalData || !this.historicalData.PRECTOTCORR) {
            throw new Error('Historical data not loaded');
        }

        const precip = Object.values(this.historicalData.PRECTOTCORR);
        const xValues = precip.map((_, i) => i);
        const { slope, intercept } = this.linearRegression(xValues, precip);

        const forecast = [];
        const currentYear = new Date().getFullYear();
        
        for (let i = 0; i < years; i++) {
            const futureIndex = precip.length + (i * 365);
            const predictedPrecip = slope * futureIndex + intercept;
            const annualPrecip = predictedPrecip * 365;
            forecast.push({
                year: currentYear + i + 1,
                precipitation: parseFloat(annualPrecip.toFixed(2)),
                dailyAvg: parseFloat(predictedPrecip.toFixed(3)),
                trend: slope > 0 ? 'increasing' : 'decreasing',
                changeRate: parseFloat((slope * 365).toFixed(3))
            });
        }

        return forecast;
    }

    /**
     * Calculate drought risk based on precipitation and temperature
     */
    calculateDroughtRisk(precipData, tempData) {
        const last30Days = precipData.slice(-30);
        const sum30Days = last30Days.reduce((a, b) => a + b, 0);
        
        // Calculate historical median for comparison
        const allPrecip = precipData.slice();
        allPrecip.sort((a, b) => a - b);
        const medianPrecip = allPrecip[Math.floor(allPrecip.length / 2)];
        const historicalSum30 = medianPrecip * 30;

        const ratio = sum30Days / historicalSum30;
        const avgTemp = tempData.slice(-30).reduce((a, b) => a + b, 0) / 30;

        let riskLevel = 'low';
        let riskScore = 0;

        if (ratio < 0.4 && avgTemp > 25) {
            riskLevel = 'critical';
            riskScore = 90;
        } else if (ratio < 0.6 && avgTemp > 20) {
            riskLevel = 'high';
            riskScore = 70;
        } else if (ratio < 0.8) {
            riskLevel = 'moderate';
            riskScore = 50;
        } else {
            riskLevel = 'low';
            riskScore = 20;
        }

        return {
            riskLevel,
            riskScore,
            precipitationRatio: parseFloat(ratio.toFixed(2)),
            avgTemperature: parseFloat(avgTemp.toFixed(2)),
            last30DaysPrecip: parseFloat(sum30Days.toFixed(2)),
            recommendations: this.getDroughtRecommendations(riskLevel)
        };
    }

    /**
     * Calculate flood risk based on recent heavy precipitation
     */
    calculateFloodRisk(precipData) {
        const last3Days = precipData.slice(-3).reduce((a, b) => a + b, 0);
        const last7Days = precipData.slice(-7).reduce((a, b) => a + b, 0);

        let riskLevel = 'low';
        let riskScore = 0;

        if (last3Days > 80 || last7Days > 150) {
            riskLevel = 'critical';
            riskScore = 95;
        } else if (last3Days > 60 || last7Days > 100) {
            riskLevel = 'high';
            riskScore = 75;
        } else if (last3Days > 40 || last7Days > 70) {
            riskLevel = 'moderate';
            riskScore = 50;
        } else {
            riskLevel = 'low';
            riskScore = 20;
        }

        return {
            riskLevel,
            riskScore,
            last3DaysPrecip: parseFloat(last3Days.toFixed(2)),
            last7DaysPrecip: parseFloat(last7Days.toFixed(2)),
            recommendations: this.getFloodRecommendations(riskLevel)
        };
    }

    /**
     * Calculate wildfire risk
     */
    calculateWildfireRisk(precipData, tempData) {
        const last30DaysPrecip = precipData.slice(-30).reduce((a, b) => a + b, 0);
        const avgTemp = tempData.slice(-30).reduce((a, b) => a + b, 0) / 30;

        let riskLevel = 'low';
        let riskScore = 0;

        if (avgTemp > 30 && last30DaysPrecip < 10) {
            riskLevel = 'critical';
            riskScore = 95;
        } else if (avgTemp > 25 && last30DaysPrecip < 30) {
            riskLevel = 'high';
            riskScore = 75;
        } else if (avgTemp > 20 && last30DaysPrecip < 50) {
            riskLevel = 'moderate';
            riskScore = 50;
        } else {
            riskLevel = 'low';
            riskScore = 20;
        }

        return {
            riskLevel,
            riskScore,
            avgTemperature: parseFloat(avgTemp.toFixed(2)),
            last30DaysPrecip: parseFloat(last30DaysPrecip.toFixed(2)),
            recommendations: this.getWildfireRecommendations(riskLevel)
        };
    }

    /**
     * Identify unsuitable zones for development
     */
    identifyUnsuitableZones(droughtRisk, floodRisk, wildfireRisk, avgTemp, annualPrecip) {
        const zones = [];

        if (droughtRisk.riskScore > 70) {
            zones.push({
                type: 'drought-prone',
                severity: droughtRisk.riskLevel,
                reason: 'Low precipitation and high temperatures',
                restrictions: ['Limit water-intensive industries', 'Require water conservation systems'],
                recommendations: ['Build water reservoirs', 'Implement drip irrigation', 'Drought-resistant landscaping']
            });
        }

        if (floodRisk.riskScore > 70) {
            zones.push({
                type: 'flood-prone',
                severity: floodRisk.riskLevel,
                reason: 'High precipitation events and poor drainage',
                restrictions: ['No basement construction', 'Elevated foundations required'],
                recommendations: ['Build drainage channels (aryks)', 'Create retention ponds', 'Green infrastructure']
            });
        }

        if (wildfireRisk.riskScore > 70) {
            zones.push({
                type: 'wildfire-prone',
                severity: wildfireRisk.riskLevel,
                reason: 'High temperatures and dry conditions',
                restrictions: ['Fire-resistant building materials required', 'Defensible space mandatory'],
                recommendations: ['Fire station nearby', 'Firebreaks', 'Early warning systems']
            });
        }

        // Combined risk zones
        if (avgTemp > 28 && annualPrecip < 300) {
            zones.push({
                type: 'extreme-climate',
                severity: 'high',
                reason: 'Extreme heat and water scarcity',
                restrictions: ['Residential development discouraged', 'Industrial use only with permits'],
                recommendations: ['Climate-adapted infrastructure', 'Water recycling systems', 'Heat mitigation']
            });
        }

        return zones;
    }

    /**
     * Strategic infrastructure placement recommendations
     */
    generateInfrastructurePlan(forecast, risks) {
        const plan = {
            hospitals: [],
            factories: [],
            fireStations: [],
            waterReservoirs: [],
            parks: [],
            drainageChannels: []
        };

        // Hospitals - place in high-density, accessible areas
        plan.hospitals.push({
            priority: 'high',
            coordinates: [43.25, 76.92]
        });

        // Factories - near roads, avoid flood zones
        if (risks.flood.riskScore < 60) {
            plan.factories.push({
                priority: 'medium',
                coordinates: [43.18, 76.85]
            });
        }

        // Hospitals - high drought/wildfire risk areas
        if (risks.drought.riskScore > 60 || risks.wildfire.riskScore > 60) {
            plan.hospitals.push({
                priority: 'critical',
                coordinates: [43.26, 76.92]
            });
        }

        // Water reservoirs - drought risk areas
        if (risks.drought.riskScore > 50) {
            plan.waterReservoirs.push({
                priority: 'high',
                coordinates: [43.22, 76.88]
            });
        }

        // Parks - high-density areas for cooling
        plan.parks.push({
            priority: 'high',
            coordinates: [43.24, 76.94]
        });

        // Drainage channels (aryks) - flood-prone areas
        if (risks.flood.riskScore > 50) {
            plan.drainageChannels.push({
                priority: 'critical',
                coordinates: [[43.30, 76.95], [43.20, 76.90]]
            });
        }

        return plan;
    }

    // Recommendation helpers
    getDroughtRecommendations(level) {
        const recommendations = {
            critical: [
                'Immediate water rationing',
                'Emergency water deliveries',
                'Ban on non-essential water use',
                'Activate drought emergency plan'
            ],
            high: [
                'Water conservation measures',
                'Restrict irrigation hours',
                'Public awareness campaign',
                'Monitor water reserves daily'
            ],
            moderate: [
                'Encourage water conservation',
                'Check irrigation systems',
                'Monitor soil moisture'
            ],
            low: [
                'Maintain normal operations',
                'Continue monitoring'
            ]
        };
        return recommendations[level] || recommendations.low;
    }

    getFloodRecommendations(level) {
        const recommendations = {
            critical: [
                'Evacuate low-lying areas',
                'Close flood-prone roads',
                'Activate emergency response',
                'Open emergency shelters'
            ],
            high: [
                'Issue flood warnings',
                'Prepare evacuation routes',
                'Clear drainage systems',
                'Monitor water levels'
            ],
            moderate: [
                'Check drainage systems',
                'Prepare sandbags',
                'Monitor weather forecasts'
            ],
            low: [
                'Routine maintenance',
                'Continue monitoring'
            ]
        };
        return recommendations[level] || recommendations.low;
    }

    getWildfireRecommendations(level) {
        const recommendations = {
            critical: [
                'Fire ban in effect',
                'Evacuate high-risk areas',
                'Pre-position fire crews',
                'Close forest access'
            ],
            high: [
                'Fire watch in effect',
                'Restrict outdoor burning',
                'Increase fire patrols',
                'Public fire safety alerts'
            ],
            moderate: [
                'Monitor fire conditions',
                'Maintain firebreaks',
                'Check fire equipment'
            ],
            low: [
                'Normal fire precautions',
                'Continue monitoring'
            ]
        };
        return recommendations[level] || recommendations.low;
    }

    // Utility functions
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}${month}${day}`;
    }

    /**
     * Get environmental issues (pollution, soil, landscape)
     */
    async getEnvironmentalIssues(lat, lon) {
        // Simulate environmental data analysis
        const issues = [];
        
        // Water pollution analysis
        const waterQuality = Math.random() * 100;
        if (waterQuality < 60) {
            issues.push({
                type: 'water-pollution',
                severity: waterQuality < 40 ? 'critical' : 'high',
                location: [lat + (Math.random() - 0.5) * 0.1, lon + (Math.random() - 0.5) * 0.1],
                description: 'Water contamination detected',
                source: 'Industrial discharge, agricultural runoff',
                impact: 'Public health risk, ecosystem damage',
                recommendations: ['Water treatment facility', 'Pollution monitoring', 'Source control']
            });
        }
        
        // Air pollution
        const airQuality = Math.random() * 100;
        if (airQuality < 65) {
            issues.push({
                type: 'air-pollution',
                severity: airQuality < 45 ? 'critical' : 'high',
                location: [lat + (Math.random() - 0.5) * 0.1, lon + (Math.random() - 0.5) * 0.1],
                description: 'Poor air quality detected',
                source: 'Vehicle emissions, industrial activity',
                impact: 'Respiratory health, reduced visibility',
                recommendations: ['Emission controls', 'Green zones', 'Public transport']
            });
        }
        
        // Soil degradation
        const soilHealth = Math.random() * 100;
        if (soilHealth < 55) {
            issues.push({
                type: 'soil-degradation',
                severity: soilHealth < 35 ? 'critical' : 'moderate',
                location: [lat + (Math.random() - 0.5) * 0.1, lon + (Math.random() - 0.5) * 0.1],
                description: 'Soil erosion and degradation',
                source: 'Overgrazing, deforestation, poor farming',
                impact: 'Agricultural productivity loss',
                recommendations: ['Soil conservation', 'Reforestation', 'Sustainable farming']
            });
        }
        
        // Landscape/terrain issues
        const terrainRisk = Math.random() * 100;
        if (terrainRisk < 50) {
            issues.push({
                type: 'terrain-risk',
                severity: terrainRisk < 30 ? 'high' : 'moderate',
                location: [lat + (Math.random() - 0.5) * 0.1, lon + (Math.random() - 0.5) * 0.1],
                description: 'Unstable terrain or landslide risk',
                source: 'Steep slopes, soil composition, rainfall',
                impact: 'Infrastructure damage, safety hazard',
                recommendations: ['Slope stabilization', 'Drainage systems', 'Building restrictions']
            });
        }
        
        // Groundwater depletion
        const groundwaterLevel = Math.random() * 100;
        if (groundwaterLevel < 45) {
            issues.push({
                type: 'groundwater-depletion',
                severity: groundwaterLevel < 25 ? 'critical' : 'high',
                location: [lat + (Math.random() - 0.5) * 0.1, lon + (Math.random() - 0.5) * 0.1],
                description: 'Declining groundwater levels',
                source: 'Over-extraction, reduced recharge',
                impact: 'Water scarcity, well failure',
                recommendations: ['Aquifer recharge', 'Water conservation', 'Alternative sources']
            });
        }
        
        // Biodiversity loss
        const biodiversity = Math.random() * 100;
        if (biodiversity < 50) {
            issues.push({
                type: 'biodiversity-loss',
                severity: biodiversity < 30 ? 'high' : 'moderate',
                location: [lat + (Math.random() - 0.5) * 0.1, lon + (Math.random() - 0.5) * 0.1],
                description: 'Habitat loss and species decline',
                source: 'Urban expansion, pollution',
                impact: 'Ecosystem imbalance, loss of services',
                recommendations: ['Protected areas', 'Wildlife corridors', 'Habitat restoration']
            });
        }
        
        return issues;
    }

    /**
     * Generate comprehensive 5-year forecast report
     */
    async generateComprehensiveForecast(lat = 43.2389, lon = 76.8897, cityName = 'Almaty') {
        try {
            // Fetch historical data
            await this.fetchHistoricalData(lat, lon, 5);

            // Generate forecasts
            const tempForecast = this.forecastTemperature(5);
            const precipForecast = this.forecastPrecipitation(5);

            // Calculate current risks
            const tempData = Object.values(this.historicalData.T2M);
            const precipData = Object.values(this.historicalData.PRECTOTCORR);

            const droughtRisk = this.calculateDroughtRisk(precipData, tempData);
            const floodRisk = this.calculateFloodRisk(precipData);
            const wildfireRisk = this.calculateWildfireRisk(precipData, tempData);

            // Identify unsuitable zones
            const avgTemp = tempData.slice(-365).reduce((a, b) => a + b, 0) / 365;
            const annualPrecip = precipData.slice(-365).reduce((a, b) => a + b, 0);
            const unsuitableZones = this.identifyUnsuitableZones(
                droughtRisk, floodRisk, wildfireRisk, avgTemp, annualPrecip
            );

            // Generate infrastructure plan
            const infrastructurePlan = this.generateInfrastructurePlan(
                { temperature: tempForecast, precipitation: precipForecast },
                { drought: droughtRisk, flood: floodRisk, wildfire: wildfireRisk }
            );

            // Get environmental issues
            const environmentalIssues = await this.getEnvironmentalIssues(lat, lon);

            return {
                cityName: cityName,
                location: { latitude: lat, longitude: lon },
                forecast: {
                    temperature: tempForecast,
                    precipitation: precipForecast
                },
                currentRisks: {
                    drought: droughtRisk,
                    flood: floodRisk,
                    wildfire: wildfireRisk
                },
                unsuitableZones: unsuitableZones,
                infrastructurePlan: infrastructurePlan,
                environmentalIssues: environmentalIssues,
                summary: this.generateSummary(tempForecast, precipForecast, droughtRisk, floodRisk, wildfireRisk),
                generatedAt: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error generating comprehensive forecast:', error);
            throw error;
        }
    }

    /**
     * Generate executive summary
     */
    generateSummary(tempForecast, precipForecast, drought, flood, wildfire) {
        const tempTrend = tempForecast[tempForecast.length - 1].temperature - tempForecast[0].temperature;
        const precipTrend = precipForecast[precipForecast.length - 1].precipitation - precipForecast[0].precipitation;

        return {
            temperatureTrend: tempTrend > 0 ? `+${tempTrend.toFixed(2)}°C over 5 years` : `${tempTrend.toFixed(2)}°C over 5 years`,
            precipitationTrend: precipTrend > 0 ? `+${precipTrend.toFixed(0)}mm over 5 years` : `${precipTrend.toFixed(0)}mm over 5 years`,
            primaryRisk: this.getPrimaryRisk(drought, flood, wildfire),
            overallOutlook: this.getOverallOutlook(tempTrend, precipTrend, drought, flood, wildfire),
            keyActions: this.getKeyActions(drought, flood, wildfire)
        };
    }

    getPrimaryRisk(drought, flood, wildfire) {
        const risks = [
            { type: 'Drought', score: drought.riskScore },
            { type: 'Flood', score: flood.riskScore },
            { type: 'Wildfire', score: wildfire.riskScore }
        ];
        risks.sort((a, b) => b.score - a.score);
        return risks[0].type;
    }

    getOverallOutlook(tempTrend, precipTrend, drought, flood, wildfire) {
        const avgRisk = (drought.riskScore + flood.riskScore + wildfire.riskScore) / 3;
        
        if (avgRisk > 70) {
            return 'Critical - Immediate action required';
        } else if (avgRisk > 50) {
            return 'Concerning - Proactive measures needed';
        } else if (avgRisk > 30) {
            return 'Moderate - Monitor and prepare';
        } else {
            return 'Stable - Continue monitoring';
        }
    }

    getKeyActions(drought, flood, wildfire) {
        const actions = [];
        
        if (drought.riskScore > 60) {
            actions.push('Implement water conservation infrastructure');
        }
        if (flood.riskScore > 60) {
            actions.push('Develop drainage and flood management systems');
        }
        if (wildfire.riskScore > 60) {
            actions.push('Establish fire prevention and response systems');
        }
        if (actions.length === 0) {
            actions.push('Maintain current monitoring and preparedness');
        }
        
        return actions;
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ForecastSystem;
} else {
    window.ForecastSystem = ForecastSystem;
}
