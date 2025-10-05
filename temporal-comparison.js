/**
 * Temporal Change Comparison Module
 * Сравнение динамики экологических параметров по годам
 * 
 * Источники данных:
 * - NASA TEMPO - качество воздуха (2020-2025)
 * - NASA SMAP - влажность почв (2015+)
 * - Copernicus ERA5 - температура и осадки
 * - MODIS NDVI - растительность
 * - NASA SEDAC - плотность застройки
 */

class TemporalComparison {
    constructor() {
        this.cache = new Map();
        this.availableYears = [2015, 2018, 2020, 2023, 2024, 2025];
    }

    /**
     * Сравнить два года
     */
    async compareYears(lat, lon, year1, year2, cityName = 'Almaty') {
        const cacheKey = `compare_${lat}_${lon}_${year1}_${year2}`;
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            // Получить данные для обоих годов
            const [data1, data2] = await Promise.all([
                this.getYearData(lat, lon, year1, cityName),
                this.getYearData(lat, lon, year2, cityName)
            ]);

            // Рассчитать изменения
            const changes = this.calculateChanges(data1, data2);
            
            // Определить тренды
            const trends = this.analyzeTrends(changes);
            
            // Генерировать рекомендации
            const recommendations = this.generateRecommendations(changes, trends);

            const result = {
                location: { lat, lon, cityName },
                year1: { year: year1, data: data1 },
                year2: { year: year2, data: data2 },
                changes: changes,
                trends: trends,
                recommendations: recommendations,
                summary: this.generateSummary(changes, year1, year2),
                timestamp: new Date().toISOString()
            };

            this.cache.set(cacheKey, result);
            return result;

        } catch (error) {
            console.error('Error comparing years:', error);
            return this.getSimulatedComparison(lat, lon, year1, year2, cityName);
        }
    }

    /**
     * Получить данные за конкретный год
     */
    async getYearData(lat, lon, year, cityName) {
        // TODO: Интеграция с реальными API
        
        // Симуляция данных с трендом деградации
        const yearsSince2015 = year - 2015;
        const degradationFactor = yearsSince2015 * 0.02; // 2% деградация в год
        
        return {
            year: year,
            airQuality: {
                aqi: 65 + yearsSince2015 * 3 + Math.random() * 10, // Ухудшение
                pm25: 35 + yearsSince2015 * 2 + Math.random() * 5,
                no2: 25 + yearsSince2015 * 1.5 + Math.random() * 3,
                source: 'NASA TEMPO (simulated)'
            },
            soilMoisture: {
                value: Math.max(0.1, 0.30 - degradationFactor + Math.random() * 0.05), // Снижение
                source: 'NASA SMAP (simulated)'
            },
            climate: {
                temperature: 12.5 + yearsSince2015 * 0.15 + Math.random() * 0.5, // Потепление
                precipitation: Math.max(200, 450 - yearsSince2015 * 8 + Math.random() * 50), // Снижение
                source: 'Copernicus ERA5 (simulated)'
            },
            vegetation: {
                ndvi: Math.max(0.2, 0.55 - degradationFactor + Math.random() * 0.05), // Снижение
                coverage: Math.max(20, 45 - yearsSince2015 * 1.5 + Math.random() * 3), // %
                source: 'MODIS NDVI (simulated)'
            },
            urbanization: {
                density: 5000 + yearsSince2015 * 200 + Math.random() * 100, // Рост
                buildingCoverage: 25 + yearsSince2015 * 1.2 + Math.random() * 2, // %
                source: 'NASA SEDAC (simulated)'
            }
        };
    }

    /**
     * Рассчитать изменения между годами
     */
    calculateChanges(data1, data2) {
        const changes = {};
        
        // Качество воздуха
        changes.airQuality = {
            aqi: {
                value1: data1.airQuality.aqi,
                value2: data2.airQuality.aqi,
                absolute: data2.airQuality.aqi - data1.airQuality.aqi,
                percent: ((data2.airQuality.aqi - data1.airQuality.aqi) / data1.airQuality.aqi * 100),
                trend: data2.airQuality.aqi > data1.airQuality.aqi ? 'worse' : 'better'
            },
            pm25: {
                value1: data1.airQuality.pm25,
                value2: data2.airQuality.pm25,
                absolute: data2.airQuality.pm25 - data1.airQuality.pm25,
                percent: ((data2.airQuality.pm25 - data1.airQuality.pm25) / data1.airQuality.pm25 * 100),
                trend: data2.airQuality.pm25 > data1.airQuality.pm25 ? 'worse' : 'better'
            }
        };
        
        // Влажность почв
        changes.soilMoisture = {
            value1: data1.soilMoisture.value,
            value2: data2.soilMoisture.value,
            absolute: data2.soilMoisture.value - data1.soilMoisture.value,
            percent: ((data2.soilMoisture.value - data1.soilMoisture.value) / data1.soilMoisture.value * 100),
            trend: data2.soilMoisture.value < data1.soilMoisture.value ? 'worse' : 'better'
        };
        
        // Климат
        changes.temperature = {
            value1: data1.climate.temperature,
            value2: data2.climate.temperature,
            absolute: data2.climate.temperature - data1.climate.temperature,
            percent: ((data2.climate.temperature - data1.climate.temperature) / data1.climate.temperature * 100),
            trend: data2.climate.temperature > data1.climate.temperature ? 'worse' : 'better'
        };
        
        changes.precipitation = {
            value1: data1.climate.precipitation,
            value2: data2.climate.precipitation,
            absolute: data2.climate.precipitation - data1.climate.precipitation,
            percent: ((data2.climate.precipitation - data1.climate.precipitation) / data1.climate.precipitation * 100),
            trend: data2.climate.precipitation < data1.climate.precipitation ? 'worse' : 'better'
        };
        
        // Растительность
        changes.vegetation = {
            ndvi: {
                value1: data1.vegetation.ndvi,
                value2: data2.vegetation.ndvi,
                absolute: data2.vegetation.ndvi - data1.vegetation.ndvi,
                percent: ((data2.vegetation.ndvi - data1.vegetation.ndvi) / data1.vegetation.ndvi * 100),
                trend: data2.vegetation.ndvi < data1.vegetation.ndvi ? 'worse' : 'better'
            },
            coverage: {
                value1: data1.vegetation.coverage,
                value2: data2.vegetation.coverage,
                absolute: data2.vegetation.coverage - data1.vegetation.coverage,
                percent: ((data2.vegetation.coverage - data1.vegetation.coverage) / data1.vegetation.coverage * 100),
                trend: data2.vegetation.coverage < data1.vegetation.coverage ? 'worse' : 'better'
            }
        };
        
        // Урбанизация
        changes.urbanization = {
            density: {
                value1: data1.urbanization.density,
                value2: data2.urbanization.density,
                absolute: data2.urbanization.density - data1.urbanization.density,
                percent: ((data2.urbanization.density - data1.urbanization.density) / data1.urbanization.density * 100),
                trend: 'neutral' // Рост урбанизации не всегда плохо
            },
            buildingCoverage: {
                value1: data1.urbanization.buildingCoverage,
                value2: data2.urbanization.buildingCoverage,
                absolute: data2.urbanization.buildingCoverage - data1.urbanization.buildingCoverage,
                percent: ((data2.urbanization.buildingCoverage - data1.urbanization.buildingCoverage) / data1.urbanization.buildingCoverage * 100),
                trend: 'neutral'
            }
        };
        
        return changes;
    }

    /**
     * Анализировать тренды
     */
    analyzeTrends(changes) {
        const trends = {
            overall: 'neutral',
            critical: [],
            warnings: [],
            positive: []
        };
        
        let negativeCount = 0;
        let positiveCount = 0;
        
        // Проверить каждый параметр
        Object.entries(changes).forEach(([category, data]) => {
            if (category === 'urbanization') return; // Пропустить урбанизацию
            
            Object.entries(data).forEach(([param, values]) => {
                if (values.trend === 'worse') {
                    negativeCount++;
                    
                    if (Math.abs(values.percent) > 20) {
                        trends.critical.push({
                            category,
                            param,
                            change: values.percent,
                            message: `${this.getParamName(category, param)}: ${values.percent > 0 ? '+' : ''}${values.percent.toFixed(1)}%`
                        });
                    } else if (Math.abs(values.percent) > 10) {
                        trends.warnings.push({
                            category,
                            param,
                            change: values.percent,
                            message: `${this.getParamName(category, param)}: ${values.percent > 0 ? '+' : ''}${values.percent.toFixed(1)}%`
                        });
                    }
                } else if (values.trend === 'better') {
                    positiveCount++;
                    
                    if (Math.abs(values.percent) > 10) {
                        trends.positive.push({
                            category,
                            param,
                            change: values.percent,
                            message: `${this.getParamName(category, param)}: ${values.percent > 0 ? '+' : ''}${values.percent.toFixed(1)}%`
                        });
                    }
                }
            });
        });
        
        // Определить общий тренд
        if (negativeCount > positiveCount * 2) {
            trends.overall = 'degradation';
        } else if (positiveCount > negativeCount * 2) {
            trends.overall = 'improvement';
        } else {
            trends.overall = 'mixed';
        }
        
        return trends;
    }

    /**
     * Получить название параметра
     */
    getParamName(category, param) {
        const names = {
            airQuality: {
                aqi: 'Качество воздуха (AQI)',
                pm25: 'PM2.5'
            },
            soilMoisture: 'Влажность почв',
            temperature: 'Температура',
            precipitation: 'Осадки',
            vegetation: {
                ndvi: 'NDVI',
                coverage: 'Озеленение'
            }
        };
        
        if (typeof names[category] === 'object' && param) {
            return names[category][param] || param;
        }
        return names[category] || category;
    }

    /**
     * Генерировать рекомендации
     */
    generateRecommendations(changes, trends) {
        const recommendations = [];
        
        if (trends.overall === 'degradation') {
            recommendations.push({
                priority: 'critical',
                icon: '🚨',
                text: 'Наблюдается общая деградация экологической ситуации',
                actions: [
                    'Немедленно принять меры по восстановлению',
                    'Ограничить промышленную застройку',
                    'Увеличить озеленение'
                ]
            });
        }
        
        // Специфичные рекомендации
        if (changes.vegetation.ndvi.trend === 'worse' && Math.abs(changes.vegetation.ndvi.percent) > 15) {
            recommendations.push({
                priority: 'high',
                icon: '🌳',
                text: `Озеленение снизилось на ${Math.abs(changes.vegetation.ndvi.percent).toFixed(1)}%`,
                actions: [
                    'Высадить деревья и кустарники',
                    'Создать новые парки',
                    'Восстановить зелёные зоны'
                ]
            });
        }
        
        if (changes.temperature.trend === 'worse' && changes.temperature.absolute > 1.5) {
            recommendations.push({
                priority: 'high',
                icon: '🌡️',
                text: `Температура выросла на ${changes.temperature.absolute.toFixed(1)}°C`,
                actions: [
                    'Увеличить зелёные насаждения для охлаждения',
                    'Создать водные объекты',
                    'Использовать светлые покрытия'
                ]
            });
        }
        
        if (changes.soilMoisture.trend === 'worse' && Math.abs(changes.soilMoisture.percent) > 20) {
            recommendations.push({
                priority: 'high',
                icon: '💧',
                text: `Влажность почв снизилась на ${Math.abs(changes.soilMoisture.percent).toFixed(1)}%`,
                actions: [
                    'Улучшить систему орошения',
                    'Восстановить арычную систему',
                    'Сохранять влагу мульчированием'
                ]
            });
        }
        
        if (changes.airQuality.aqi.trend === 'worse') {
            recommendations.push({
                priority: 'medium',
                icon: '🏭',
                text: `Качество воздуха ухудшилось (AQI +${changes.airQuality.aqi.absolute.toFixed(0)})`,
                actions: [
                    'Ограничить выбросы промышленности',
                    'Развивать общественный транспорт',
                    'Увеличить зелёные насаждения'
                ]
            });
        }
        
        // Позитивные тренды
        if (trends.positive.length > 0) {
            recommendations.push({
                priority: 'info',
                icon: '✅',
                text: 'Есть положительные изменения',
                actions: trends.positive.map(t => `Продолжать: ${t.message}`)
            });
        }
        
        return recommendations;
    }

    /**
     * Генерировать краткую сводку
     */
    generateSummary(changes, year1, year2) {
        const period = year2 - year1;
        const summary = [];
        
        // Основные изменения
        if (changes.vegetation.ndvi.trend === 'worse') {
            summary.push(`Озеленение ↓ на ${Math.abs(changes.vegetation.ndvi.percent).toFixed(1)}%`);
        } else if (changes.vegetation.ndvi.trend === 'better') {
            summary.push(`Озеленение ↑ на ${Math.abs(changes.vegetation.ndvi.percent).toFixed(1)}%`);
        }
        
        if (Math.abs(changes.temperature.absolute) > 0.5) {
            summary.push(`Средняя температура ${changes.temperature.absolute > 0 ? '↑' : '↓'} на ${Math.abs(changes.temperature.absolute).toFixed(1)}°C`);
        }
        
        if (Math.abs(changes.urbanization.density.percent) > 10) {
            summary.push(`Плотность застройки ↑ на ${changes.urbanization.density.percent.toFixed(1)}%`);
        }
        
        if (Math.abs(changes.soilMoisture.percent) > 15) {
            summary.push(`Влажность почв ${changes.soilMoisture.trend === 'worse' ? '↓' : '↑'} на ${Math.abs(changes.soilMoisture.percent).toFixed(1)}%`);
        }
        
        return {
            period: `${year1} → ${year2} (${period} ${period === 1 ? 'год' : period < 5 ? 'года' : 'лет'})`,
            changes: summary,
            overall: this.getOverallSummary(changes)
        };
    }

    /**
     * Получить общую сводку
     */
    getOverallSummary(changes) {
        const negatives = [];
        const positives = [];
        
        Object.entries(changes).forEach(([category, data]) => {
            Object.entries(data).forEach(([param, values]) => {
                if (values.trend === 'worse' && Math.abs(values.percent) > 10) {
                    negatives.push(this.getParamName(category, param));
                } else if (values.trend === 'better' && Math.abs(values.percent) > 10) {
                    positives.push(this.getParamName(category, param));
                }
            });
        });
        
        if (negatives.length > positives.length) {
            return {
                type: 'degradation',
                icon: '📉',
                text: 'Общая тенденция к ухудшению',
                color: '#e74c3c'
            };
        } else if (positives.length > negatives.length) {
            return {
                type: 'improvement',
                icon: '📈',
                text: 'Общая тенденция к улучшению',
                color: '#27ae60'
            };
        } else {
            return {
                type: 'mixed',
                icon: '➡️',
                text: 'Смешанные тенденции',
                color: '#f39c12'
            };
        }
    }

    /**
     * Прогноз на будущее
     */
    async forecastFuture(lat, lon, currentYear, futureYear, cityName) {
        // Получить исторические данные
        const historical = [];
        for (let year = currentYear - 5; year <= currentYear; year++) {
            historical.push(await this.getYearData(lat, lon, year, cityName));
        }
        
        // Рассчитать тренды
        const trends = this.calculateHistoricalTrends(historical);
        
        // Спрогнозировать будущее
        const yearsDiff = futureYear - currentYear;
        const futureData = this.projectFuture(historical[historical.length - 1], trends, yearsDiff);
        
        // Сравнить текущее и будущее
        return await this.compareYears(lat, lon, currentYear, futureYear, cityName);
    }

    /**
     * Рассчитать исторические тренды
     */
    calculateHistoricalTrends(data) {
        // Упрощённая линейная регрессия для каждого параметра
        return {
            temperature: this.linearTrend(data.map(d => d.climate.temperature)),
            precipitation: this.linearTrend(data.map(d => d.climate.precipitation)),
            ndvi: this.linearTrend(data.map(d => d.vegetation.ndvi)),
            soilMoisture: this.linearTrend(data.map(d => d.soilMoisture.value)),
            aqi: this.linearTrend(data.map(d => d.airQuality.aqi))
        };
    }

    /**
     * Линейный тренд
     */
    linearTrend(values) {
        const n = values.length;
        if (n < 2) return 0;
        
        const xMean = (n - 1) / 2;
        const yMean = values.reduce((sum, v) => sum + v, 0) / n;
        
        let numerator = 0;
        let denominator = 0;
        
        for (let i = 0; i < n; i++) {
            numerator += (i - xMean) * (values[i] - yMean);
            denominator += (i - xMean) ** 2;
        }
        
        return denominator === 0 ? 0 : numerator / denominator;
    }

    /**
     * Спрогнозировать будущее
     */
    projectFuture(currentData, trends, years) {
        return {
            ...currentData,
            year: currentData.year + years,
            climate: {
                ...currentData.climate,
                temperature: currentData.climate.temperature + trends.temperature * years,
                precipitation: Math.max(0, currentData.climate.precipitation + trends.precipitation * years)
            },
            vegetation: {
                ...currentData.vegetation,
                ndvi: Math.max(0, Math.min(1, currentData.vegetation.ndvi + trends.ndvi * years))
            },
            soilMoisture: {
                ...currentData.soilMoisture,
                value: Math.max(0, Math.min(1, currentData.soilMoisture.value + trends.soilMoisture * years))
            },
            airQuality: {
                ...currentData.airQuality,
                aqi: Math.max(0, currentData.airQuality.aqi + trends.aqi * years)
            }
        };
    }

    /**
     * Симулированное сравнение (fallback)
     */
    getSimulatedComparison(lat, lon, year1, year2, cityName) {
        const data1 = this.getYearData(lat, lon, year1, cityName);
        const data2 = this.getYearData(lat, lon, year2, cityName);
        
        return Promise.all([data1, data2]).then(([d1, d2]) => {
            const changes = this.calculateChanges(d1, d2);
            const trends = this.analyzeTrends(changes);
            
            return {
                location: { lat, lon, cityName },
                year1: { year: year1, data: d1 },
                year2: { year: year2, data: d2 },
                changes: changes,
                trends: trends,
                recommendations: this.generateRecommendations(changes, trends),
                summary: this.generateSummary(changes, year1, year2),
                simulated: true
            };
        });
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TemporalComparison;
} else {
    window.TemporalComparison = TemporalComparison;
}
