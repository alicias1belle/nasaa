/**
 * Soil Suitability Analysis Module
 * Анализ пригодности почв на основе NASA данных
 * 
 * Источники данных:
 * - NASA SMAP (Soil Moisture Active Passive) - влажность почвы
 * - Copernicus Land Cover - землепользование
 * - MODIS Surface Reflectance - засоление и деградация
 * - SRTM DEM - рельеф и эрозия
 */

class SoilAnalyzer {
    constructor() {
        this.cache = new Map();
        
        // Веса компонентов для расчёта SSI
        this.weights = {
            moisture: 0.30,      // M - влажность почвы
            fertility: 0.25,     // F - плодородие
            permeability: 0.20,  // P - проницаемость
            erosion: 0.15,       // E - эрозионный риск
            salinity: 0.10       // S - засоление
        };
    }

    /**
     * Рассчитать индекс пригодности почв (SSI)
     * SSI = (0.3×M) + (0.25×F) + (0.2×P) + (0.15×E) + (0.1×S)
     */
    async analyzeSoil(lat, lon, cityName = 'Almaty') {
        const cacheKey = `soil_${lat}_${lon}`;
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            // Получить данные из разных источников
            const [moisture, landCover, surfaceData, elevation] = await Promise.all([
                this.getSoilMoisture(lat, lon),
                this.getLandCover(lat, lon),
                this.getSurfaceReflectance(lat, lon),
                this.getElevationData(lat, lon)
            ]);

            // Рассчитать компоненты
            const M = this.calculateMoistureScore(moisture);
            const F = this.calculateFertilityScore(surfaceData.ndvi, landCover);
            const P = this.calculatePermeabilityScore(landCover, moisture);
            const E = this.calculateErosionRisk(elevation.slope, moisture.precipitation);
            const S = this.calculateSalinityScore(surfaceData.salinity);

            // Рассчитать SSI
            const ssi = (
                this.weights.moisture * M +
                this.weights.fertility * F +
                this.weights.permeability * P +
                this.weights.erosion * E +
                this.weights.salinity * S
            );

            const result = {
                location: { lat, lon, cityName },
                ssi: ssi,
                category: this.getSSICategory(ssi),
                components: {
                    moisture: { score: M, value: moisture.value, unit: 'm³/m³' },
                    fertility: { score: F, ndvi: surfaceData.ndvi },
                    permeability: { score: P, type: landCover.type },
                    erosion: { score: E, slope: elevation.slope, risk: this.getErosionLevel(E) },
                    salinity: { score: S, value: surfaceData.salinity }
                },
                rawData: {
                    moisture,
                    landCover,
                    surfaceData,
                    elevation
                },
                recommendations: this.generateRecommendations(ssi, { M, F, P, E, S }),
                timestamp: new Date().toISOString()
            };

            this.cache.set(cacheKey, result);
            return result;

        } catch (error) {
            console.error('Error analyzing soil:', error);
            // Fallback к симулированным данным
            return this.getSimulatedSoilData(lat, lon, cityName);
        }
    }

    /**
     * Получить данные влажности почвы (SMAP)
     */
    async getSoilMoisture(lat, lon) {
        // TODO: Интеграция с NASA SMAP API
        // https://smap.jpl.nasa.gov/data/
        
        // Симуляция данных
        const baseValue = 0.15 + Math.random() * 0.25; // 0.15-0.40 m³/m³
        
        return {
            value: baseValue,
            depth: '0-5cm',
            precipitation: 300 + Math.random() * 400, // mm/year
            source: 'SMAP (simulated)',
            date: new Date().toISOString()
        };
    }

    /**
     * Получить данные о землепользовании (Copernicus)
     */
    async getLandCover(lat, lon) {
        // TODO: Интеграция с Copernicus Land Cover
        // https://land.copernicus.eu/
        
        const types = [
            { type: 'vegetation', permeability: 0.8, fertility: 0.7 },
            { type: 'bare_soil', permeability: 0.6, fertility: 0.4 },
            { type: 'urban', permeability: 0.2, fertility: 0.1 },
            { type: 'water', permeability: 1.0, fertility: 0.0 },
            { type: 'sand', permeability: 0.9, fertility: 0.2 }
        ];
        
        const selected = types[Math.floor(Math.random() * types.length)];
        
        return {
            ...selected,
            source: 'Copernicus (simulated)'
        };
    }

    /**
     * Получить данные отражения поверхности (MODIS)
     */
    async getSurfaceReflectance(lat, lon) {
        // TODO: Интеграция с MODIS Surface Reflectance
        
        return {
            ndvi: 0.3 + Math.random() * 0.5, // 0.3-0.8
            salinity: Math.random() * 0.3, // 0-0.3 (низкое-высокое)
            organicMatter: 0.02 + Math.random() * 0.06, // 2-8%
            source: 'MODIS (simulated)'
        };
    }

    /**
     * Получить данные рельефа (SRTM)
     */
    async getElevationData(lat, lon) {
        // TODO: Интеграция с SRTM DEM
        // https://www2.jpl.nasa.gov/srtm/
        
        return {
            elevation: 600 + Math.random() * 500, // 600-1100m для Алматы
            slope: Math.random() * 15, // 0-15 градусов
            aspect: Math.random() * 360, // направление склона
            source: 'SRTM (simulated)'
        };
    }

    /**
     * Рассчитать балл влажности (0-1)
     */
    calculateMoistureScore(moisture) {
        // Оптимальная влажность: 0.20-0.35 m³/m³
        const optimal = 0.275;
        const value = moisture.value;
        
        if (value >= 0.20 && value <= 0.35) {
            return 1.0; // Оптимально
        } else if (value < 0.10) {
            return 0.2; // Слишком сухо
        } else if (value > 0.45) {
            return 0.3; // Переувлажнение
        } else {
            // Линейная интерполяция
            const distance = Math.abs(value - optimal);
            return Math.max(0, 1 - distance * 3);
        }
    }

    /**
     * Рассчитать балл плодородия (0-1)
     */
    calculateFertilityScore(ndvi, landCover) {
        // Высокий NDVI = хорошая растительность = плодородная почва
        const ndviScore = Math.max(0, Math.min(1, ndvi));
        const landScore = landCover.fertility;
        
        return (ndviScore * 0.6 + landScore * 0.4);
    }

    /**
     * Рассчитать балл проницаемости (0-1)
     */
    calculatePermeabilityScore(landCover, moisture) {
        // Хорошая проницаемость предотвращает заболачивание
        const baseScore = landCover.permeability;
        
        // Корректировка на влажность
        if (moisture.value > 0.40) {
            return baseScore * 0.7; // Риск заболачивания
        }
        
        return baseScore;
    }

    /**
     * Рассчитать эрозионный риск (0-1, где 1 = низкий риск)
     */
    calculateErosionRisk(slope, precipitation) {
        // Высокий склон + высокие осадки = высокий риск эрозии
        
        let risk = 1.0;
        
        // Влияние склона
        if (slope > 10) {
            risk -= 0.3;
        } else if (slope > 5) {
            risk -= 0.15;
        }
        
        // Влияние осадков
        if (precipitation > 600) {
            risk -= 0.2;
        } else if (precipitation > 400) {
            risk -= 0.1;
        }
        
        return Math.max(0, risk);
    }

    /**
     * Рассчитать балл засоления (0-1, где 1 = нет засоления)
     */
    calculateSalinityScore(salinity) {
        // Низкое засоление = хорошо
        return Math.max(0, 1 - salinity * 3);
    }

    /**
     * Определить категорию SSI
     */
    getSSICategory(ssi) {
        if (ssi > 0.75) {
            return {
                level: 'high',
                name: 'Высокая пригодность',
                icon: '🟩',
                color: '#27ae60',
                description: 'Почвы стабильные, плодородные'
            };
        } else if (ssi >= 0.45) {
            return {
                level: 'medium',
                name: 'Средняя пригодность',
                icon: '🟨',
                color: '#f39c12',
                description: 'Есть риски эрозии или засоления'
            };
        } else {
            return {
                level: 'low',
                name: 'Низкая пригодность',
                icon: '🟥',
                color: '#e74c3c',
                description: 'Деградация, засуха, загрязнение'
            };
        }
    }

    /**
     * Получить уровень эрозии
     */
    getErosionLevel(erosionScore) {
        if (erosionScore > 0.8) return 'Низкий';
        if (erosionScore > 0.5) return 'Средний';
        return 'Высокий';
    }

    /**
     * Сгенерировать рекомендации
     */
    generateRecommendations(ssi, components) {
        const recommendations = [];

        if (ssi > 0.75) {
            recommendations.push({
                type: 'construction',
                icon: '🏗️',
                text: 'Подходит для строительства',
                priority: 'high'
            });
            recommendations.push({
                type: 'greening',
                icon: '🌳',
                text: 'Отлично для озеленения',
                priority: 'high'
            });
        } else if (ssi >= 0.45) {
            if (components.E < 0.5) {
                recommendations.push({
                    type: 'erosion',
                    icon: '⛰️',
                    text: 'Требуется противоэрозионная защита',
                    priority: 'high'
                });
            }
            if (components.S < 0.5) {
                recommendations.push({
                    type: 'salinity',
                    icon: '💧',
                    text: 'Рекомендуется промывка почв от солей',
                    priority: 'medium'
                });
            }
            if (components.M < 0.5) {
                recommendations.push({
                    type: 'irrigation',
                    icon: '🚿',
                    text: 'Необходима система орошения',
                    priority: 'medium'
                });
            }
            recommendations.push({
                type: 'bioremediation',
                icon: '🌱',
                text: 'Рекомендуется биоремедиация',
                priority: 'medium'
            });
        } else {
            recommendations.push({
                type: 'prohibition',
                icon: '🚫',
                text: 'Строительство не рекомендуется',
                priority: 'critical'
            });
            recommendations.push({
                type: 'restoration',
                icon: '♻️',
                text: 'Требуется восстановление почв',
                priority: 'critical'
            });
            
            if (components.F < 0.3) {
                recommendations.push({
                    type: 'vegetation',
                    icon: '🌾',
                    text: 'Посадка устойчивых трав',
                    priority: 'high'
                });
            }
            if (components.M < 0.3) {
                recommendations.push({
                    type: 'drainage',
                    icon: '🌊',
                    text: 'Арычная система для водоснабжения',
                    priority: 'high'
                });
            }
        }

        return recommendations;
    }

    /**
     * Прогноз изменения SSI на 5 лет
     */
    async forecastSSI(lat, lon, years = 5) {
        const current = await this.analyzeSoil(lat, lon);
        
        // Получить исторические данные (симуляция)
        const historical = await this.getHistoricalSSI(lat, lon);
        
        // Рассчитать тренд
        const trend = this.calculateTrend(historical);
        
        // Прогноз
        const forecast = [];
        const currentYear = new Date().getFullYear();
        
        for (let i = 0; i <= years; i++) {
            const year = currentYear + i;
            const ssi = i === 0 ? current.ssi : current.ssi + (trend * i);
            
            forecast.push({
                year,
                ssi: Math.max(0, Math.min(1, ssi)),
                category: this.getSSICategory(ssi)
            });
        }
        
        // Определить прогноз
        const delta = trend * years;
        let prediction;
        
        if (delta < -0.05) {
            prediction = {
                type: 'degradation',
                icon: '📉',
                text: 'Прогноз деградации',
                color: '#e74c3c'
            };
        } else if (delta > 0.05) {
            prediction = {
                type: 'improvement',
                icon: '📈',
                text: 'Прогноз улучшения',
                color: '#27ae60'
            };
        } else {
            prediction = {
                type: 'stable',
                icon: '➡️',
                text: 'Стабильное состояние',
                color: '#3498db'
            };
        }

        return {
            current: current,
            forecast: forecast,
            trend: trend,
            delta: delta,
            prediction: prediction,
            recommendations: this.getForecastRecommendations(prediction.type, current)
        };
    }

    /**
     * Получить исторические данные SSI
     */
    async getHistoricalSSI(lat, lon) {
        // TODO: Реальные исторические данные
        // Симуляция: данные за последние 5 лет
        const data = [];
        const currentYear = new Date().getFullYear();
        
        for (let i = 5; i >= 0; i--) {
            data.push({
                year: currentYear - i,
                ssi: 0.5 + (Math.random() - 0.5) * 0.3 // 0.35-0.65
            });
        }
        
        return data;
    }

    /**
     * Рассчитать тренд
     */
    calculateTrend(data) {
        if (data.length < 2) return 0;
        
        const n = data.length;
        const xMean = (n - 1) / 2;
        const yMean = data.reduce((sum, d) => sum + d.ssi, 0) / n;
        
        let numerator = 0;
        let denominator = 0;
        
        for (let i = 0; i < n; i++) {
            numerator += (i - xMean) * (data[i].ssi - yMean);
            denominator += (i - xMean) ** 2;
        }
        
        return denominator === 0 ? 0 : numerator / denominator;
    }

    /**
     * Рекомендации на основе прогноза
     */
    getForecastRecommendations(type, current) {
        const recommendations = [];
        
        if (type === 'degradation') {
            recommendations.push('⚠️ Без мер восстановления индекс снизится');
            recommendations.push('🌱 Провести мелиорацию');
            recommendations.push('🌳 Восстановить растительность');
            recommendations.push('💧 Улучшить водоснабжение');
            recommendations.push('🚫 Ограничить нагрузку на почвы');
        } else if (type === 'improvement') {
            recommendations.push('✅ Продолжать текущие меры');
            recommendations.push('📈 Ожидается улучшение состояния');
            recommendations.push('🌿 Расширить озеленение');
        } else {
            recommendations.push('➡️ Поддерживать текущее состояние');
            recommendations.push('👀 Регулярный мониторинг');
        }
        
        return recommendations;
    }

    /**
     * Симулированные данные (fallback)
     */
    getSimulatedSoilData(lat, lon, cityName) {
        const ssi = 0.4 + Math.random() * 0.4; // 0.4-0.8
        
        return {
            location: { lat, lon, cityName },
            ssi: ssi,
            category: this.getSSICategory(ssi),
            components: {
                moisture: { score: 0.6, value: 0.25, unit: 'm³/m³' },
                fertility: { score: 0.5, ndvi: 0.45 },
                permeability: { score: 0.7, type: 'vegetation' },
                erosion: { score: 0.6, slope: 5, risk: 'Средний' },
                salinity: { score: 0.8, value: 0.1 }
            },
            rawData: null,
            recommendations: this.generateRecommendations(ssi, {
                M: 0.6, F: 0.5, P: 0.7, E: 0.6, S: 0.8
            }),
            timestamp: new Date().toISOString(),
            simulated: true
        };
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SoilAnalyzer;
} else {
    window.SoilAnalyzer = SoilAnalyzer;
}
