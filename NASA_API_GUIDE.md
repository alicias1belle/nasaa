# NASA API Integration Guide

## Обзор

Приложение теперь интегрировано с полным набором NASA Earth Observation APIs для получения реальных данных о климате, растительности, пожарах, качестве воздуха и демографии.

## Подключенные NASA API

### 1. NASA POWER API ✅
**Назначение:** Климатические данные (температура, осадки, влажность, скорость ветра)

**Endpoint:**
```
https://power.larc.nasa.gov/api/temporal/daily/point
```

**Параметры:**
- `T2M` - Температура на высоте 2м (°C)
- `PRECTOTCORR` - Скорректированные осадки (mm/day)
- `RH` - Относительная влажность (%)
- `WS2M` - Скорость ветра на 2м (m/s)

**Использование в приложении:**
```javascript
// Получить данные за последние 30 дней
const analysis = await nasaAPIIntegration.getLocationAnalysis(lat, lon, startDate, endDate);
```

**Как получить API ключ:**
1. Перейдите на https://api.nasa.gov/
2. Заполните форму регистрации
3. Получите API ключ на email
4. Замените в `script.js`: `const API_KEY = "ваш_ключ_здесь";`

---

### 2. NASA GIBS (Global Imagery Browse Services) ✅
**Назначение:** Визуализация спутниковых данных в виде тайлов

**Доступные слои:**

#### NDVI (Vegetation Index)
- **Слой:** `MODIS_Terra_NDVI_8Day`
- **Описание:** Индекс растительности (зелёность)
- **Обновление:** Каждые 8 дней
- **Использование:** Оценка здоровья растительности

#### Fire Hotspots
- **Слой:** `MODIS_Aqua_Thermal_Anomalies_All`
- **Описание:** Тепловые аномалии и пожары
- **Обновление:** Ежедневно
- **Использование:** Мониторинг пожаров

#### True Color
- **Слой:** `MODIS_Terra_CorrectedReflectance_TrueColor`
- **Описание:** Спутниковые снимки в естественных цветах
- **Обновление:** Ежедневно
- **Использование:** Визуальный анализ территории

#### AOD (Aerosol Optical Depth)
- **Слой:** `MODIS_Combined_Value_Added_AOD`
- **Описание:** Аэрозольная оптическая толщина (качество воздуха)
- **Обновление:** Ежедневно
- **Использование:** Мониторинг загрязнения воздуха

**Endpoint:**
```
https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/{layer}/default/{date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg
```

**Использование:**
```javascript
// Добавить NDVI слой
nasaAPIIntegration.addNDVILayer(map, '2024-09-01', 0.7);

// Добавить слой пожаров
nasaAPIIntegration.addFireLayer(map, '2024-09-01', 0.8);
```

**Авторизация:** Не требуется для просмотра тайлов

---

### 3. SEDAC WMS (Socioeconomic Data and Applications Center) ✅
**Назначение:** Социально-экономические данные

**Доступные слои:**

#### Population Density
- **Слой:** `gpw-v4:gpw_v4_population_density_rev11_2020`
- **Описание:** Плотность населения (чел/км²)
- **Год:** 2020
- **Использование:** Анализ демографии

#### Urban Extent
- **Слой:** `grump-v1:grump_v1_urban_extents`
- **Описание:** Границы городских территорий
- **Использование:** Планирование застройки

**Endpoint:**
```
https://sedac.ciesin.columbia.edu/geoserver/wms
```

**Использование:**
```javascript
// Добавить слой плотности населения
nasaAPIIntegration.addPopulationLayer(map, 0.6);

// Добавить слой городских границ
nasaAPIIntegration.addUrbanExtentLayer(map, 0.5);
```

**Авторизация:** Не требуется для WMS просмотра

---

## Как использовать в приложении

### 1. Интерактивное добавление слоёв

В боковой панели "🛰️ NASA Sources" кликните на любой источник данных:

- **NASA POWER** - Откроет панель с климатическими данными
- **GIBS NDVI** - Добавит/уберёт слой растительности
- **GIBS Fire Hotspots** - Добавит/уберёт слой пожаров
- **GIBS True Color** - Добавит/уберёт спутниковые снимки
- **GIBS AOD** - Добавит/уберёт слой качества воздуха
- **SEDAC Population** - Добавит/уберёт слой плотности населения

### 2. Программное использование

```javascript
// Инициализация
const nasaAPI = new NASAAPIIntegration('ваш_api_ключ');

// Получить климатические данные
const powerData = await nasaAPI.fetchPowerDaily(43.2389, 76.8897, '20240801', '20240831');

// Рассчитать индексы
const indices = nasaAPI.calculateClimateIndices(powerData);

// Оценить риски
const droughtRisk = nasaAPI.calculateDroughtRisk(powerData);
const floodRisk = nasaAPI.calculateFloodRisk(powerData);

// Добавить слои на карту
nasaAPI.addNDVILayer(map, '2024-09-01');
nasaAPI.addFireLayer(map, '2024-09-01');
nasaAPI.addPopulationLayer(map);
```

---

## Расчёт рисков

### Drought Risk (Риск засухи)
**Факторы:**
- Низкие осадки (< 300mm/год) → +30 баллов
- Высокая температура (> 25°C) → +25 баллов
- Низкая влажность (< 40%) → +20 баллов
- Отрицательный тренд осадков → +25 баллов

**Уровни:**
- Critical: ≥70 баллов
- High: 50-69 баллов
- Moderate: 30-49 баллов
- Low: <30 баллов

### Flood Risk (Риск наводнения)
**Факторы:**
- Высокие осадки (> 800mm/год) → +35 баллов
- Экстремальные осадки (> 100mm/день) → +30 баллов
- Положительный тренд осадков → +20 баллов
- Высокая влажность (> 70%) → +15 баллов

**Уровни:** Аналогично засухе

---

## Ограничения и рекомендации

### Rate Limits
- **NASA POWER:** ~1000 запросов/час (с API ключом)
- **GIBS:** Без ограничений (публичные тайлы)
- **SEDAC WMS:** Без ограничений для просмотра

### Кэширование
Приложение автоматически кэширует данные на 24 часа:
```javascript
// Очистить кэш
nasaAPIIntegration.clearCache();

// Проверить статистику кэша
const stats = nasaAPIIntegration.getCacheStats();
```

### CORS
- **POWER API:** ✅ Работает напрямую из браузера
- **GIBS:** ✅ Публичные тайлы, CORS не проблема
- **SEDAC WMS:** ✅ Работает напрямую

### Для продвинутых данных

Некоторые NASA данные требуют Earthdata Login:
- Landsat/Sentinel полные архивы
- ECOSTRESS (температура поверхности высокого разрешения)
- SMAP (влажность почвы)

**Решение:** Используйте серверный прокси (Node.js/Python) для запросов с авторизацией.

---

## Google Earth Engine (опционально)

Для получения численных значений NDVI по точке рекомендуется использовать Google Earth Engine:

1. Зарегистрируйтесь на https://earthengine.google.com/
2. Создайте серверный скрипт (Python/Node.js)
3. Используйте Earth Engine API для запросов

**Пример (Python):**
```python
import ee
ee.Initialize()

point = ee.Geometry.Point([76.8897, 43.2389])
ndvi = ee.ImageCollection('MODIS/006/MOD13A2') \
    .filterDate('2024-01-01', '2024-09-01') \
    .select('NDVI') \
    .mean() \
    .reduceRegion(ee.Reducer.mean(), point, 250)

print(ndvi.getInfo())
```

---

## Примеры использования

### Пример 1: Анализ климата для точки
```javascript
async function analyzeLocation(lat, lon) {
    const today = new Date();
    const endDate = formatDateForPower(today);
    const startDate = formatDateForPower(new Date(today - 365*24*60*60*1000)); // 1 год назад
    
    const analysis = await nasaAPIIntegration.getLocationAnalysis(lat, lon, startDate, endDate);
    
    console.log('Temperature mean:', analysis.climateIndices.temperature.mean);
    console.log('Drought risk:', analysis.risks.drought.riskLevel);
    console.log('Flood risk:', analysis.risks.flood.riskLevel);
}
```

### Пример 2: Добавление всех NASA слоёв
```javascript
function addAllNASALayers(map) {
    const date = '2024-09-01';
    
    // Визуальные слои
    nasaAPIIntegration.addTrueColorLayer(map, date, 0.8);
    nasaAPIIntegration.addNDVILayer(map, date, 0.6);
    nasaAPIIntegration.addFireLayer(map, date, 0.9);
    nasaAPIIntegration.addAODLayer(map, date, 0.5);
    
    // Социально-экономические слои
    nasaAPIIntegration.addPopulationLayer(map, 0.5);
}
```

### Пример 3: Сравнение двух локаций
```javascript
async function compareLocations(lat1, lon1, lat2, lon2) {
    const startDate = '20240101';
    const endDate = '20240831';
    
    const [analysis1, analysis2] = await Promise.all([
        nasaAPIIntegration.getLocationAnalysis(lat1, lon1, startDate, endDate),
        nasaAPIIntegration.getLocationAnalysis(lat2, lon2, startDate, endDate)
    ]);
    
    console.log('Location 1 drought risk:', analysis1.risks.drought.riskScore);
    console.log('Location 2 drought risk:', analysis2.risks.drought.riskScore);
    
    return analysis1.risks.drought.riskScore < analysis2.risks.drought.riskScore ? 
        'Location 1 is better' : 'Location 2 is better';
}
```

---

## Troubleshooting

### Проблема: "POWER API error: 403"
**Решение:** Замените DEMO_KEY на ваш личный API ключ

### Проблема: GIBS слои не загружаются
**Решение:** 
1. Проверьте формат даты (YYYY-MM-DD)
2. Убедитесь, что дата не в будущем
3. Некоторые слои доступны только с определённых дат

### Проблема: SEDAC WMS медленно загружается
**Решение:** Это нормально для WMS. Уменьшите opacity или используйте меньший zoom level.

### Проблема: CORS ошибки
**Решение:** Запускайте приложение через HTTP сервер:
```bash
python start.py
# или
python -m http.server 8000
```

---

## Полезные ссылки

- **NASA POWER API:** https://power.larc.nasa.gov/docs/
- **NASA GIBS:** https://wiki.earthdata.nasa.gov/display/GIBS
- **SEDAC:** https://sedac.ciesin.columbia.edu/
- **NASA API Portal:** https://api.nasa.gov/
- **Earthdata Login:** https://urs.earthdata.nasa.gov/
- **Google Earth Engine:** https://earthengine.google.com/

---

## Контакты и поддержка

Для вопросов по NASA APIs:
- NASA POWER: https://power.larc.nasa.gov/contact/
- GIBS: gibs@lists.nasa.gov
- SEDAC: ciesin.info@ciesin.columbia.edu

---

**Дата обновления:** 2025-10-05
**Версия:** 1.0
