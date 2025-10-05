# 🛠️ Практическое руководство по реализации улучшений

## Начнём с самого важного: Реальная интеграция NASA API

### Шаг 1: Регистрация и получение доступов (1 день)

#### A) NASA Earthdata Login
1. Перейдите на https://urs.earthdata.nasa.gov/users/new
2. Заполните форму регистрации
3. Подтвердите email
4. Сохраните логин и пароль

**Зачем нужно:**
- Доступ к Landsat, Sentinel, MODIS данным
- Скачивание исторических данных
- API для автоматизации

#### B) NASA API Key
1. Перейдите на https://api.nasa.gov/
2. Заполните форму (имя, email)
3. Получите API ключ на email
4. Лимиты: 1000 запросов/час

**Используется для:**
- NASA POWER API
- Другие NASA APIs

#### C) Google Earth Engine (опционально, но рекомендуется)
1. Перейдите на https://earthengine.google.com/signup/
2. Зарегистрируйтесь с Google аккаунтом
3. Укажите цель использования (research/commercial)
4. Дождитесь одобрения (1-3 дня)

**Зачем нужно:**
- Точные значения NDVI по координатам
- Анализ временных рядов
- Машинное обучение на спутниковых данных

#### D) Sentinel Hub (опционально, для коммерческого использования)
1. Перейдите на https://www.sentinel-hub.com/
2. Создайте аккаунт
3. Получите 30-дневный trial
4. Цены: от $0.01 за запрос

**Зачем нужно:**
- Высокое разрешение (10м)
- Быстрый доступ к Sentinel-2
- API для автоматизации

---

### Шаг 2: Замена симулированных данных на реальные (1-2 недели)

#### Файл для изменения: `suitability-index.js`

**Текущий код (симуляция):**
```javascript
async getPointData(lat, lon, cityName = 'Almaty') {
    // Simulate data collection with some randomness
    const isAlmaty = cityName === 'Almaty';
    const baseAirQuality = isAlmaty ? 45 : 35;
    
    return {
        pm25: Math.max(0, baseAirQuality + Math.random() * 30),
        no2: Math.max(0, 25 + Math.random() * 30),
        ndvi: Math.max(0, Math.min(1, 0.4 + Math.random() * 0.3)),
        // ... остальное
    };
}
```

**Новый код (реальные данные):**
```javascript
async getPointData(lat, lon, cityName = 'Almaty') {
    try {
        // 1. Качество воздуха - OpenAQ (бесплатно)
        const airQuality = await this.getAirQualityData(lat, lon);
        
        // 2. NDVI - Google Earth Engine или NASA GIBS
        const ndvi = await this.getNDVIData(lat, lon);
        
        // 3. Население - SEDAC
        const population = await this.getPopulationData(lat, lon);
        
        // 4. Инфраструктура - OpenStreetMap (бесплатно)
        const infrastructure = await this.getOSMData(lat, lon);
        
        // 5. Рельеф - NASA SRTM (бесплатно)
        const terrain = await this.getTerrainData(lat, lon);
        
        return {
            // Экология
            pm25: airQuality.pm25 || 35,
            no2: airQuality.no2 || 25,
            ndvi: ndvi.value || 0.5,
            noise: this.estimateNoise(infrastructure),
            
            // Плотность
            popDensity: population.density || 5000,
            buildingDensity: infrastructure.buildingDensity || 0.3,
            
            // Доступность
            distClinic: infrastructure.nearestClinic || 1000,
            distSchool: infrastructure.nearestSchool || 500,
            distStop: infrastructure.nearestStop || 200,
            
            // Безопасность
            crimeRate: await this.getCrimeData(lat, lon) || 10,
            distIndustrial: infrastructure.nearestIndustrial || 2000,
            floodRisk: terrain.floodRisk || 0.2,
            
            // Инфраструктура
            poiCount: infrastructure.poiCount || 15,
            utilityAccess: infrastructure.utilities || 0.8,
            
            // Природа
            slope: terrain.slope || 5,
            extremeWeather: await this.getWeatherRisk(lat, lon) || 0.3
        };
    } catch (error) {
        console.error('Error fetching real data:', error);
        // Fallback to simulation if API fails
        return this.getSimulatedData(lat, lon, cityName);
    }
}
```

---

### Шаг 3: Реализация источников данных

#### A) OpenAQ - Качество воздуха (БЕСПЛАТНО)

Создайте файл `data-sources/openaq-api.js`:

```javascript
/**
 * OpenAQ API Integration
 * Реальные данные о качестве воздуха с наземных станций
 * API: https://docs.openaq.org/
 */

class OpenAQAPI {
    constructor() {
        this.baseUrl = 'https://api.openaq.org/v2';
        this.cache = new Map();
    }
    
    async getAirQuality(lat, lon, radius = 25000) {
        // Найти ближайшую станцию в радиусе 25км
        const cacheKey = `${lat}_${lon}_${radius}`;
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        try {
            // Получить последние измерения
            const response = await fetch(
                `${this.baseUrl}/latest?` +
                `coordinates=${lat},${lon}&` +
                `radius=${radius}&` +
                `limit=100`
            );
            
            const data = await response.json();
            
            if (!data.results || data.results.length === 0) {
                console.warn('No air quality data found for location');
                return null;
            }
            
            // Агрегировать данные по параметрам
            const measurements = {};
            
            data.results.forEach(result => {
                result.measurements.forEach(m => {
                    if (!measurements[m.parameter]) {
                        measurements[m.parameter] = [];
                    }
                    measurements[m.parameter].push(m.value);
                });
            });
            
            // Вычислить средние значения
            const airQuality = {
                pm25: this.average(measurements.pm25),
                pm10: this.average(measurements.pm10),
                no2: this.average(measurements.no2),
                o3: this.average(measurements.o3),
                so2: this.average(measurements.so2),
                co: this.average(measurements.co),
                timestamp: new Date().toISOString(),
                source: 'OpenAQ',
                stationCount: data.results.length
            };
            
            // Рассчитать AQI
            airQuality.aqi = this.calculateAQI(airQuality);
            airQuality.category = this.getAQICategory(airQuality.aqi);
            
            this.cache.set(cacheKey, airQuality);
            return airQuality;
            
        } catch (error) {
            console.error('OpenAQ API error:', error);
            return null;
        }
    }
    
    average(values) {
        if (!values || values.length === 0) return null;
        return values.reduce((a, b) => a + b, 0) / values.length;
    }
    
    calculateAQI(data) {
        // US EPA AQI calculation
        const aqis = [];
        
        if (data.pm25) aqis.push(this.pm25ToAQI(data.pm25));
        if (data.pm10) aqis.push(this.pm10ToAQI(data.pm10));
        if (data.o3) aqis.push(this.o3ToAQI(data.o3));
        if (data.no2) aqis.push(this.no2ToAQI(data.no2));
        
        return aqis.length > 0 ? Math.max(...aqis) : null;
    }
    
    pm25ToAQI(pm25) {
        // EPA breakpoints for PM2.5
        if (pm25 <= 12.0) return this.linearScale(pm25, 0, 12.0, 0, 50);
        if (pm25 <= 35.4) return this.linearScale(pm25, 12.1, 35.4, 51, 100);
        if (pm25 <= 55.4) return this.linearScale(pm25, 35.5, 55.4, 101, 150);
        if (pm25 <= 150.4) return this.linearScale(pm25, 55.5, 150.4, 151, 200);
        if (pm25 <= 250.4) return this.linearScale(pm25, 150.5, 250.4, 201, 300);
        return this.linearScale(pm25, 250.5, 500.4, 301, 500);
    }
    
    linearScale(value, inMin, inMax, outMin, outMax) {
        return Math.round(((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin);
    }
    
    getAQICategory(aqi) {
        if (aqi <= 50) return 'Good';
        if (aqi <= 100) return 'Moderate';
        if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
        if (aqi <= 200) return 'Unhealthy';
        if (aqi <= 300) return 'Very Unhealthy';
        return 'Hazardous';
    }
}
```

**Использование:**
```javascript
const openaq = new OpenAQAPI();
const airQuality = await openaq.getAirQuality(43.2389, 76.8897);
console.log(`AQI: ${airQuality.aqi} (${airQuality.category})`);
console.log(`PM2.5: ${airQuality.pm25} µg/m³`);
```

---

#### B) Google Earth Engine - NDVI (БЕСПЛАТНО для research)

Создайте файл `data-sources/gee-api.js`:

```javascript
/**
 * Google Earth Engine API Integration
 * Требует серверный компонент (Node.js/Python)
 */

// Backend (Node.js + @google/earthengine)
const ee = require('@google/earthengine');

class GEEService {
    constructor() {
        // Инициализация с service account
        const privateKey = require('./gee-private-key.json');
        ee.data.authenticateViaPrivateKey(privateKey, () => {
            ee.initialize();
        });
    }
    
    async getNDVI(lat, lon, startDate, endDate) {
        // Sentinel-2 NDVI
        const point = ee.Geometry.Point([lon, lat]);
        
        const collection = ee.ImageCollection('COPERNICUS/S2_SR')
            .filterBounds(point)
            .filterDate(startDate, endDate)
            .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20));
        
        // Вычислить NDVI
        const ndvi = collection.map(image => {
            return image.normalizedDifference(['B8', 'B4'])
                .rename('NDVI');
        });
        
        // Средний NDVI за период
        const meanNDVI = ndvi.mean();
        
        // Получить значение для точки
        const value = meanNDVI.reduceRegion({
            reducer: ee.Reducer.mean(),
            geometry: point,
            scale: 10
        }).get('NDVI');
        
        return {
            value: value.getInfo(),
            date: endDate,
            source: 'Sentinel-2',
            resolution: '10m'
        };
    }
    
    async getNDVITimeSeries(lat, lon, startDate, endDate) {
        // Временной ряд NDVI
        const point = ee.Geometry.Point([lon, lat]);
        
        const collection = ee.ImageCollection('COPERNICUS/S2_SR')
            .filterBounds(point)
            .filterDate(startDate, endDate)
            .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20));
        
        const ndviCollection = collection.map(image => {
            const ndvi = image.normalizedDifference(['B8', 'B4']);
            return ndvi.set('system:time_start', image.get('system:time_start'));
        });
        
        // Получить временной ряд
        const timeSeries = ndviCollection.getRegion(point, 10).getInfo();
        
        return timeSeries.slice(1).map(row => ({
            date: new Date(row[3]),
            ndvi: row[4]
        }));
    }
}

// Frontend API wrapper
class GEEAPIWrapper {
    constructor(backendUrl) {
        this.backendUrl = backendUrl;
    }
    
    async getNDVI(lat, lon) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 1); // Последний месяц
        
        const response = await fetch(`${this.backendUrl}/api/gee/ndvi`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                lat, lon,
                startDate: startDate.toISOString().split('T')[0],
                endDate: endDate.toISOString().split('T')[0]
            })
        });
        
        return await response.json();
    }
}
```

**Альтернатива без GEE - использовать GIBS:**
```javascript
// Упрощённый вариант через GIBS (без точных значений)
async getNDVIFromGIBS(lat, lon, date) {
    // GIBS предоставляет только изображения, не значения
    // Можно использовать для визуализации, но не для точных расчётов
    const layer = 'MODIS_Terra_NDVI_8Day';
    const tileUrl = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer}/default/${date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png`;
    
    // Для получения значения нужно:
    // 1. Скачать тайл
    // 2. Извлечь пиксель по координатам
    // 3. Декодировать значение
    
    // Это сложно, лучше использовать GEE или готовые API
}
```

---

#### C) OpenStreetMap - Инфраструктура (БЕСПЛАТНО)

Создайте файл `data-sources/osm-api.js`:

```javascript
/**
 * OpenStreetMap Overpass API Integration
 * Данные об инфраструктуре, POI, дорогах
 */

class OSMOverpassAPI {
    constructor() {
        this.baseUrl = 'https://overpass-api.de/api/interpreter';
        this.cache = new Map();
    }
    
    async getInfrastructure(lat, lon, radius = 1000) {
        const cacheKey = `${lat}_${lon}_${radius}`;
        
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        // Overpass QL query
        const query = `
            [out:json][timeout:25];
            (
                // Медицинские учреждения
                node["amenity"="hospital"](around:${radius},${lat},${lon});
                node["amenity"="clinic"](around:${radius},${lat},${lon});
                node["amenity"="doctors"](around:${radius},${lat},${lon});
                
                // Образование
                node["amenity"="school"](around:${radius},${lat},${lon});
                node["amenity"="kindergarten"](around:${radius},${lat},${lon});
                node["amenity"="university"](around:${radius},${lat},${lon});
                
                // Транспорт
                node["highway"="bus_stop"](around:${radius},${lat},${lon});
                node["railway"="station"](around:${radius},${lat},${lon});
                
                // Промышленность
                node["landuse"="industrial"](around:${radius},${lat},${lon});
                way["landuse"="industrial"](around:${radius},${lat},${lon});
                
                // Здания
                way["building"](around:${radius},${lat},${lon});
                
                // POI
                node["amenity"](around:${radius},${lat},${lon});
            );
            out body;
            >;
            out skel qt;
        `;
        
        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                body: query
            });
            
            const data = await response.json();
            
            // Обработать результаты
            const infrastructure = this.processOSMData(data.elements, lat, lon);
            
            this.cache.set(cacheKey, infrastructure);
            return infrastructure;
            
        } catch (error) {
            console.error('OSM Overpass API error:', error);
            return null;
        }
    }
    
    processOSMData(elements, centerLat, centerLon) {
        const hospitals = [];
        const clinics = [];
        const schools = [];
        const busStops = [];
        const industrial = [];
        const buildings = [];
        const pois = [];
        
        elements.forEach(el => {
            if (el.type === 'node' && el.tags) {
                const dist = this.calculateDistance(centerLat, centerLon, el.lat, el.lon);
                
                if (el.tags.amenity === 'hospital') hospitals.push({ ...el, distance: dist });
                if (el.tags.amenity === 'clinic' || el.tags.amenity === 'doctors') clinics.push({ ...el, distance: dist });
                if (el.tags.amenity === 'school') schools.push({ ...el, distance: dist });
                if (el.tags.highway === 'bus_stop') busStops.push({ ...el, distance: dist });
                if (el.tags.landuse === 'industrial') industrial.push({ ...el, distance: dist });
                if (el.tags.amenity) pois.push({ ...el, distance: dist });
            }
            
            if (el.type === 'way' && el.tags && el.tags.building) {
                buildings.push(el);
            }
        });
        
        // Найти ближайшие объекты
        const nearestClinic = this.findNearest(clinics.concat(hospitals));
        const nearestSchool = this.findNearest(schools);
        const nearestStop = this.findNearest(busStops);
        const nearestIndustrial = this.findNearest(industrial);
        
        return {
            nearestClinic: nearestClinic ? nearestClinic.distance : null,
            nearestSchool: nearestSchool ? nearestSchool.distance : null,
            nearestStop: nearestStop ? nearestStop.distance : null,
            nearestIndustrial: nearestIndustrial ? nearestIndustrial.distance : null,
            poiCount: pois.length,
            buildingCount: buildings.length,
            buildingDensity: this.calculateBuildingDensity(buildings, 1000),
            utilities: this.estimateUtilities(pois)
        };
    }
    
    calculateDistance(lat1, lon1, lat2, lon2) {
        // Haversine formula
        const R = 6371e3; // metres
        const φ1 = lat1 * Math.PI / 180;
        const φ2 = lat2 * Math.PI / 180;
        const Δφ = (lat2 - lat1) * Math.PI / 180;
        const Δλ = (lon2 - lon1) * Math.PI / 180;
        
        const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                  Math.cos(φ1) * Math.cos(φ2) *
                  Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        return R * c;
    }
    
    findNearest(items) {
        if (items.length === 0) return null;
        return items.reduce((nearest, item) => 
            item.distance < nearest.distance ? item : nearest
        );
    }
    
    calculateBuildingDensity(buildings, radius) {
        // Площадь круга
        const area = Math.PI * radius * radius;
        // Плотность = количество зданий / площадь
        return buildings.length / area * 1000000; // на км²
    }
    
    estimateUtilities(pois) {
        // Оценка доступа к коммуникациям на основе POI
        const utilityTypes = ['water', 'electricity', 'gas', 'internet'];
        let score = 0.5; // базовый уровень
        
        // Если есть много POI, значит инфраструктура развита
        if (pois.length > 20) score += 0.2;
        if (pois.length > 50) score += 0.2;
        
        return Math.min(1, score);
    }
}
```

**Использование:**
```javascript
const osm = new OSMOverpassAPI();
const infrastructure = await osm.getInfrastructure(43.2389, 76.8897, 2000);
console.log(`Ближайшая клиника: ${infrastructure.nearestClinic}м`);
console.log(`POI в радиусе: ${infrastructure.poiCount}`);
```

---

### Шаг 4: Интеграция в существующий код

Обновите `suitability-index.js`:

```javascript
class SuitabilityAnalyzer {
    constructor() {
        // ... существующий код ...
        
        // Добавить API клиенты
        this.openaq = new OpenAQAPI();
        this.osm = new OSMOverpassAPI();
        this.gee = new GEEAPIWrapper('http://localhost:3000'); // ваш backend
    }
    
    async getPointData(lat, lon, cityName = 'Almaty') {
        try {
            console.log('Fetching real data for', lat, lon);
            
            // Параллельные запросы
            const [airQuality, infrastructure, ndvi] = await Promise.all([
                this.openaq.getAirQuality(lat, lon).catch(() => null),
                this.osm.getInfrastructure(lat, lon, 2000).catch(() => null),
                this.gee.getNDVI(lat, lon).catch(() => null)
            ]);
            
            // Комбинировать реальные и симулированные данные
            return {
                // Реальные данные (если доступны)
                pm25: airQuality?.pm25 || this.simulatePM25(cityName),
                no2: airQuality?.no2 || this.simulateNO2(cityName),
                ndvi: ndvi?.value || this.simulateNDVI(lat, lon),
                
                distClinic: infrastructure?.nearestClinic || this.simulateDistance(500, 2000),
                distSchool: infrastructure?.nearestSchool || this.simulateDistance(300, 1500),
                distStop: infrastructure?.nearestStop || this.simulateDistance(50, 400),
                distIndustrial: infrastructure?.nearestIndustrial || this.simulateDistance(1000, 3000),
                
                poiCount: infrastructure?.poiCount || this.simulatePOI(),
                buildingDensity: infrastructure?.buildingDensity || this.simulateBuildingDensity(),
                
                // Симулированные данные (пока нет API)
                noise: this.simulateNoise(infrastructure),
                popDensity: this.simulatePopDensity(cityName),
                crimeRate: this.simulateCrimeRate(),
                floodRisk: this.simulateFloodRisk(),
                utilityAccess: infrastructure?.utilities || 0.8,
                slope: this.simulateSlope(),
                extremeWeather: this.simulateWeatherRisk()
            };
            
        } catch (error) {
            console.error('Error fetching real data, using simulation:', error);
            return this.getSimulatedData(lat, lon, cityName);
        }
    }
    
    // Fallback методы симуляции
    simulatePM25(cityName) {
        const base = cityName === 'Almaty' ? 45 : 35;
        return base + Math.random() * 30;
    }
    
    // ... остальные методы симуляции ...
}
```

---

### Шаг 5: Тестирование

Создайте тестовый файл `test-real-data.html`:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Test Real Data Integration</title>
</head>
<body>
    <h1>Test Real NASA Data Integration</h1>
    
    <button onclick="testOpenAQ()">Test OpenAQ</button>
    <button onclick="testOSM()">Test OSM</button>
    <button onclick="testIntegration()">Test Full Integration</button>
    
    <div id="results"></div>
    
    <script src="data-sources/openaq-api.js"></script>
    <script src="data-sources/osm-api.js"></script>
    <script src="suitability-index.js"></script>
    
    <script>
        async function testOpenAQ() {
            const openaq = new OpenAQAPI();
            const data = await openaq.getAirQuality(43.2389, 76.8897);
            document.getElementById('results').innerHTML = 
                `<pre>${JSON.stringify(data, null, 2)}</pre>`;
        }
        
        async function testOSM() {
            const osm = new OSMOverpassAPI();
            const data = await osm.getInfrastructure(43.2389, 76.8897);
            document.getElementById('results').innerHTML = 
                `<pre>${JSON.stringify(data, null, 2)}</pre>`;
        }
        
        async function testIntegration() {
            const analyzer = new SuitabilityAnalyzer();
            const data = await analyzer.getPointData(43.2389, 76.8897, 'Almaty');
            document.getElementById('results').innerHTML = 
                `<pre>${JSON.stringify(data, null, 2)}</pre>`;
        }
    </script>
</body>
</html>
```

---

## Следующие шаги

### Неделя 1: OpenAQ + OSM
- [ ] Реализовать OpenAQAPI
- [ ] Реализовать OSMOverpassAPI
- [ ] Интегрировать в suitability-index.js
- [ ] Протестировать на Алматы и Астане

### Неделя 2: Google Earth Engine (опционально)
- [ ] Настроить GEE service account
- [ ] Создать backend для GEE
- [ ] Реализовать NDVI API
- [ ] Интегрировать в приложение

### Неделя 3: SEDAC + NASA POWER
- [ ] Интегрировать SEDAC population data
- [ ] Улучшить NASA POWER интеграцию
- [ ] Добавить исторические данные
- [ ] Тестирование

### Неделя 4: Полировка и документация
- [ ] Обработка ошибок
- [ ] Кэширование
- [ ] Документация API
- [ ] Примеры использования

---

## Полезные ссылки

### API документация
- OpenAQ: https://docs.openaq.org/
- OSM Overpass: https://wiki.openstreetmap.org/wiki/Overpass_API
- Google Earth Engine: https://developers.google.com/earth-engine
- NASA POWER: https://power.larc.nasa.gov/docs/
- SEDAC: https://sedac.ciesin.columbia.edu/data/

### Примеры кода
- OpenAQ examples: https://github.com/openaq/openaq-api
- Overpass examples: https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_API_by_Example
- GEE examples: https://github.com/google/earthengine-api

### Поддержка
- OpenAQ: info@openaq.org
- OSM: help@openstreetmap.org
- GEE: earthengine-support@google.com

---

**Готово! Начинайте с OpenAQ и OSM - они бесплатны и не требуют сложной настройки.**
