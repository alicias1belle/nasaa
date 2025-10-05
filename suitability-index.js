/**
 * Suitability Index Calculation System
 * Calculates location suitability for different types of construction
 * Based on 6 components: H, E, A, S, I, N
 */

class SuitabilityAnalyzer {
    constructor() {
        // Component weights for different object types
        this.objectTypeWeights = {
            school: {
                name: 'School',
                icon: '🏫',
                weights: { H: 0.10, E: 0.20, A: 0.30, S: 0.10, I: 0.25, N: 0.05 },
                description: 'Educational facility requires good accessibility and ecology'
            },
            hospital: {
                name: 'Hospital',
                icon: '🏥',
                weights: { H: 0.08, E: 0.25, A: 0.35, S: 0.07, I: 0.20, N: 0.05 },
                description: 'Medical facility requires excellent accessibility and ecology'
            },
            factory: {
                name: 'Factory',
                icon: '🏭',
                weights: { H: 0.05, E: 0.10, A: 0.25, S: 0.35, I: 0.15, N: 0.10 },
                description: 'Industrial facility requires safety and transport accessibility'
            },
            residential: {
                name: 'Residential Complex',
                icon: '🏘️',
                weights: { H: 0.20, E: 0.25, A: 0.20, S: 0.10, I: 0.20, N: 0.05 },
                description: 'Residential complex requires balance of all factors'
            },
            business: {
                name: 'Business Center',
                icon: '🏢',
                weights: { H: 0.10, E: 0.15, A: 0.35, S: 0.15, I: 0.20, N: 0.05 },
                description: 'Business center requires excellent accessibility and infrastructure'
            },
            park: {
                name: 'Park',
                icon: '🌳',
                weights: { H: 0.15, E: 0.35, A: 0.15, S: 0.05, I: 0.10, N: 0.20 },
                description: 'Park requires good ecology and natural conditions'
            }
        };

        // Normalization bounds for metrics
        this.bounds = {
            pm25: { min: 0, max: 100 },
            no2: { min: 0, max: 80 },
            ndvi: { min: 0, max: 1 },
            noise: { min: 30, max: 90 },
            popDensity: { min: 0, max: 20000 },
            buildingDensity: { min: 0, max: 1 },
            distClinic: { min: 0, max: 3000 },
            distSchool: { min: 0, max: 2000 },
            distStop: { min: 0, max: 500 },
            crimeRate: { min: 0, max: 50 },
            distIndustrial: { min: 0, max: 5000 },
            floodRisk: { min: 0, max: 1 },
            poiCount: { min: 0, max: 50 },
            utilityAccess: { min: 0, max: 1 },
            slope: { min: 0, max: 45 },
            extremeWeather: { min: 0, max: 1 }
        };
    }

    /**
     * Normalize value to [0, 1] range
     * @param {number} value - Raw value
     * @param {string} metric - Metric name
     * @param {boolean} inverse - If true, lower is better
     */
    normalize(value, metric, inverse = false) {
        const bounds = this.bounds[metric];
        if (!bounds) return 0.5; // Default if bounds not defined
        
        let normalized = (value - bounds.min) / (bounds.max - bounds.min);
        normalized = Math.max(0, Math.min(1, normalized)); // Clamp to [0, 1]
        
        return inverse ? 1 - normalized : normalized;
    }

    /**
     * Simulate environmental data for a point
     * In production, this would fetch real data from APIs/databases
     */
    async getPointData(lat, lon, cityName = 'Almaty') {
        // Simulate data collection with some randomness and city-specific patterns
        const isAlmaty = cityName === 'Almaty';
        const baseAirQuality = isAlmaty ? 45 : 35; // Almaty has worse air quality
        const baseGreenness = isAlmaty ? 0.4 : 0.5; // Astana has more green spaces
        
        // Add some spatial variation based on coordinates
        const latVariation = (lat - (isAlmaty ? 43.2 : 51.1)) * 100;
        const lonVariation = (lon - (isAlmaty ? 76.8 : 71.4)) * 100;
        
        return {
            // Housing / Density (H)
            popDensity: Math.max(0, 5000 + Math.random() * 10000 + latVariation * 50),
            buildingDensity: Math.max(0, Math.min(1, 0.3 + Math.random() * 0.4)),
            
            // Ecology (E)
            pm25: Math.max(0, baseAirQuality + Math.random() * 30 - lonVariation * 2),
            no2: Math.max(0, 25 + Math.random() * 30),
            ndvi: Math.max(0, Math.min(1, baseGreenness + Math.random() * 0.3 - Math.abs(latVariation) * 0.01)),
            noise: Math.max(30, 50 + Math.random() * 30),
            
            // Accessibility (A)
            distClinic: Math.max(0, 500 + Math.random() * 2000),
            distSchool: Math.max(0, 300 + Math.random() * 1500),
            distStop: Math.max(0, 50 + Math.random() * 400),
            
            // Safety (S)
            crimeRate: Math.max(0, 5 + Math.random() * 20),
            distIndustrial: Math.max(0, 1000 + Math.random() * 3000),
            floodRisk: Math.max(0, Math.min(1, 0.1 + Math.random() * 0.4)),
            
            // Infrastructure (I)
            poiCount: Math.floor(5 + Math.random() * 30),
            utilityAccess: Math.max(0, Math.min(1, 0.7 + Math.random() * 0.3)),
            
            // Nature (N)
            slope: Math.max(0, Math.random() * 20),
            extremeWeather: Math.max(0, Math.min(1, 0.2 + Math.random() * 0.3))
        };
    }

    /**
     * Calculate component scores
     */
    calculateComponents(data) {
        // H - Housing / Density (lower is better)
        const H_popDensity = this.normalize(data.popDensity, 'popDensity', true);
        const H_buildingDensity = this.normalize(data.buildingDensity, 'buildingDensity', true);
        const H = (H_popDensity * 0.6 + H_buildingDensity * 0.4);
        
        // E - Ecology (lower pollution, higher greenness is better)
        const E_pm25 = this.normalize(data.pm25, 'pm25', true);
        const E_no2 = this.normalize(data.no2, 'no2', true);
        const E_ndvi = this.normalize(data.ndvi, 'ndvi', false);
        const E_noise = this.normalize(data.noise, 'noise', true);
        const E = (E_pm25 * 0.5 + E_no2 * 0.2 + E_ndvi * 0.2 + E_noise * 0.1);
        
        // A - Accessibility (shorter distance is better)
        const A_clinic = this.normalize(data.distClinic, 'distClinic', true);
        const A_school = this.normalize(data.distSchool, 'distSchool', true);
        const A_stop = this.normalize(data.distStop, 'distStop', true);
        const A = (A_clinic * 0.4 + A_school * 0.3 + A_stop * 0.3);
        
        // S - Safety (lower crime, farther from industrial, lower flood risk is better)
        const S_crime = this.normalize(data.crimeRate, 'crimeRate', true);
        const S_industrial = this.normalize(data.distIndustrial, 'distIndustrial', false);
        const S_flood = this.normalize(data.floodRisk, 'floodRisk', true);
        const S = (S_crime * 0.4 + S_industrial * 0.3 + S_flood * 0.3);
        
        // I - Infrastructure (more POI, better utility access is better)
        const I_poi = this.normalize(data.poiCount, 'poiCount', false);
        const I_utility = this.normalize(data.utilityAccess, 'utilityAccess', false);
        const I = (I_poi * 0.6 + I_utility * 0.4);
        
        // N - Nature (lower slope, lower extreme weather is better)
        const N_slope = this.normalize(data.slope, 'slope', true);
        const N_weather = this.normalize(data.extremeWeather, 'extremeWeather', true);
        const N = (N_slope * 0.6 + N_weather * 0.4);
        
        return {
            H: { score: H, metrics: { popDensity: H_popDensity, buildingDensity: H_buildingDensity } },
            E: { score: E, metrics: { pm25: E_pm25, no2: E_no2, ndvi: E_ndvi, noise: E_noise } },
            A: { score: A, metrics: { clinic: A_clinic, school: A_school, stop: A_stop } },
            S: { score: S, metrics: { crime: S_crime, industrial: S_industrial, flood: S_flood } },
            I: { score: I, metrics: { poi: I_poi, utility: I_utility } },
            N: { score: N, metrics: { slope: N_slope, weather: N_weather } }
        };
    }

    /**
     * Calculate suitability index for a specific object type
     */
    calculateSuitability(components, objectType = 'residential') {
        const weights = this.objectTypeWeights[objectType].weights;
        
        const suitabilityScore = 
            weights.H * components.H.score +
            weights.E * components.E.score +
            weights.A * components.A.score +
            weights.S * components.S.score +
            weights.I * components.I.score +
            weights.N * components.N.score;
        
        const finalScore = suitabilityScore * 100; // Scale to 0-100
        
        return {
            score: finalScore,
            category: this.getCategory(finalScore),
            color: this.getColor(finalScore),
            components: {
                H: components.H.score * 100,
                E: components.E.score * 100,
                A: components.A.score * 100,
                S: components.S.score * 100,
                I: components.I.score * 100,
                N: components.N.score * 100
            },
            weights: weights,
            topFactors: this.getTopFactors(components, weights),
            bottomFactors: this.getBottomFactors(components, weights)
        };
    }

    /**
     * Get category based on score
     */
    getCategory(score) {
        if (score >= 80) return { name: 'Recommended', en: 'Recommended', icon: '✅' };
        if (score >= 60) return { name: 'Conditionally Suitable', en: 'Conditionally Suitable', icon: '⚠️' };
        if (score >= 40) return { name: 'Moderate', en: 'Moderate', icon: '🟡' };
        return { name: 'Not Recommended', en: 'Not Recommended', icon: '❌' };
    }

    /**
     * Get color based on score
     */
    getColor(score) {
        if (score >= 80) return '#27ae60'; // Green
        if (score >= 60) return '#f39c12'; // Orange
        if (score >= 40) return '#e67e22'; // Dark orange
        return '#e74c3c'; // Red
    }

    /**
     * Get top contributing factors
     */
    getTopFactors(components, weights) {
        const factors = [];
        for (const [key, component] of Object.entries(components)) {
            factors.push({
                name: key,
                contribution: component.score * weights[key] * 100,
                score: component.score * 100
            });
        }
        return factors.sort((a, b) => b.contribution - a.contribution).slice(0, 3);
    }

    /**
     * Get bottom contributing factors (problems)
     */
    getBottomFactors(components, weights) {
        const factors = [];
        for (const [key, component] of Object.entries(components)) {
            if (component.score < 0.5) { // Only show problematic factors
                factors.push({
                    name: key,
                    contribution: component.score * weights[key] * 100,
                    score: component.score * 100
                });
            }
        }
        return factors.sort((a, b) => a.score - b.score).slice(0, 3);
    }

    /**
     * Get component name and description
     */
    getComponentInfo(componentKey) {
        const info = {
            H: { name: 'Housing Density', en: 'Housing Density', icon: '🏘️', description: 'Population and building density' },
            E: { name: 'Ecology', en: 'Ecology', icon: '🌿', description: 'Air quality, greenness, noise' },
            A: { name: 'Accessibility', en: 'Accessibility', icon: '🚇', description: 'Proximity to services and transport' },
            S: { name: 'Safety', en: 'Safety', icon: '🛡️', description: 'Crime, risks, industrial zones' },
            I: { name: 'Infrastructure', en: 'Infrastructure', icon: '🏗️', description: 'Social facilities, utilities' },
            N: { name: 'Nature', en: 'Nature', icon: '⛰️', description: 'Terrain, climate, risks' }
        };
        return info[componentKey] || { name: componentKey, en: componentKey, icon: '❓', description: '' };
    }

    /**
     * Generate explanation text
     */
    generateExplanation(result, objectType, rawData) {
        const typeInfo = this.objectTypeWeights[objectType];
        let explanation = `Analysis for object type "${typeInfo.name}":\n\n`;
        
        explanation += `Final Index: ${result.score.toFixed(1)}/100 - ${result.category.name}\n\n`;
        
        if (result.topFactors.length > 0) {
            explanation += `✅ Strengths:\n`;
            result.topFactors.forEach(factor => {
                const info = this.getComponentInfo(factor.name);
                explanation += `  ${info.icon} ${info.name}: ${factor.score.toFixed(1)}/100\n`;
            });
            explanation += `\n`;
        }
        
        if (result.bottomFactors.length > 0) {
            explanation += `⚠️ Problem Areas:\n`;
            result.bottomFactors.forEach(factor => {
                const info = this.getComponentInfo(factor.name);
                explanation += `  ${info.icon} ${info.name}: ${factor.score.toFixed(1)}/100\n`;
            });
            explanation += `\n`;
        }
        
        // Specific recommendations
        explanation += this.generateRecommendations(result, objectType, rawData);
        
        return explanation;
    }

    /**
     * Generate specific recommendations
     */
    generateRecommendations(result, objectType, rawData) {
        let recommendations = `💡 Recommendations:\n`;
        
        if (result.components.E < 50) {
            recommendations += `  • Improve ecology: plant trees, control emissions\n`;
        }
        if (result.components.A < 50) {
            recommendations += `  • Improve accessibility: new transport stops, roads\n`;
        }
        if (result.components.H > 70 && objectType === 'residential') {
            recommendations += `  • High density: consider less dense areas\n`;
        }
        if (result.components.S < 50) {
            recommendations += `  • Improve safety: lighting, video surveillance\n`;
        }
        if (rawData.floodRisk > 0.5) {
            recommendations += `  • Flood risk: drainage systems, aryks\n`;
        }
        if (rawData.slope > 15) {
            recommendations += `  • Steep slope: reinforcement, terracing\n`;
        }
        
        if (result.score >= 80) {
            recommendations += `\n✅ Location is excellent for construction!`;
        } else if (result.score >= 60) {
            recommendations += `\n⚠️ Location is suitable with improvements.`;
        } else {
            recommendations += `\n❌ Recommended to consider alternative locations.`;
        }
        
        return recommendations;
    }

    /**
     * Analyze a specific point
     */
    async analyzePoint(lat, lon, objectType = 'residential', cityName = 'Almaty') {
        // Get raw data for the point
        const rawData = await this.getPointData(lat, lon, cityName);
        
        // Calculate component scores
        const components = this.calculateComponents(rawData);
        
        // Calculate suitability for the object type
        const result = this.calculateSuitability(components, objectType);
        
        // Generate explanation
        const explanation = this.generateExplanation(result, objectType, rawData);
        
        return {
            location: { lat, lon, cityName },
            objectType: objectType,
            objectTypeInfo: this.objectTypeWeights[objectType],
            rawData: rawData,
            components: components,
            result: result,
            explanation: explanation,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Compare multiple points
     */
    async comparePoints(points, objectType = 'residential') {
        const analyses = [];
        for (const point of points) {
            const analysis = await this.analyzePoint(point.lat, point.lon, objectType, point.cityName);
            analyses.push(analysis);
        }
        
        // Sort by score
        analyses.sort((a, b) => b.result.score - a.result.score);
        
        return {
            objectType: objectType,
            analyses: analyses,
            best: analyses[0],
            worst: analyses[analyses.length - 1],
            average: analyses.reduce((sum, a) => sum + a.result.score, 0) / analyses.length
        };
    }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SuitabilityAnalyzer;
} else {
    window.SuitabilityAnalyzer = SuitabilityAnalyzer;
}
