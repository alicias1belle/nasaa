# 🚀 Быстрый старт - NASA API Integration

## Шаг 1: Получите NASA API ключ (5 минут)

1. Откройте https://api.nasa.gov/
2. Заполните форму:
   - First Name
   - Last Name  
   - Email
3. Проверьте email и скопируйте API ключ
4. Откройте `script.js` и замените:
   ```javascript
   const API_KEY = "ваш_ключ_сюда";
   ```

> **Примечание:** Без ключа будет использоваться DEMO_KEY с ограничениями (30 запросов/час)

---

## Шаг 2: Запустите приложение

### Windows:
```bash
python start.py
```

### Linux/Mac:
```bash
python3 start.py
```

Откройте браузер: http://localhost:8000

---

## Шаг 3: Используйте NASA данные

### В интерфейсе:

1. **Климатические данные (POWER API):**
   - Кликните на "NASA POWER" в боковой панели
   - Увидите температуру, осадки, влажность за последние 30 дней
   - Оценка рисков засухи и наводнений

2. **Спутниковые слои (GIBS):**
   - Кликните на "GIBS NDVI" → Увидите растительность (зелёные зоны)
   - Кликните на "GIBS Fire Hotspots" → Увидите пожары (красные точки)
   - Кликните на "GIBS True Color" → Спутниковые снимки
   - Кликните на "GIBS AOD" → Качество воздуха

3. **Демография (SEDAC):**
   - Кликните на "SEDAC Population" → Плотность населения

**Повторный клик убирает слой**

---

## Шаг 4: Программное использование

### Получить климатические данные:
```javascript
// В консоли браузера (F12)
const analysis = await nasaAPIIntegration.getLocationAnalysis(
    43.2389,  // широта Алматы
    76.8897,  // долгота Алматы
    '20240801', // начало
    '20240831'  // конец
);

console.log(analysis);
```

### Добавить слой на карту:
```javascript
// NDVI (растительность)
nasaAPIIntegration.addNDVILayer(nationalMap, '2024-09-01', 0.7);

// Пожары
nasaAPIIntegration.addFireLayer(nationalMap, '2024-09-01', 0.8);

// Население
nasaAPIIntegration.addPopulationLayer(nationalMap, 0.6);
```

---

## Что дальше?

### Расширенное использование:
- Читайте полную документацию: `NASA_API_GUIDE.md`
- Изучите примеры в `nasa-api-integration.js`
- Настройте даты и параметры под ваши нужды

### Добавьте больше данных:
- Google Earth Engine для точных NDVI значений
- Earthdata Login для Landsat/Sentinel
- MERRA-2 для аэрозолей высокого разрешения

---

## Частые вопросы

**Q: Слои не загружаются?**  
A: Проверьте консоль (F12). Возможно, нужен API ключ или дата недоступна.

**Q: POWER API возвращает ошибку?**  
A: Замените DEMO_KEY на ваш личный ключ.

**Q: Как изменить дату слоёв?**  
A: В `script.js` измените `const currentDate = '2024-09-01';`

**Q: Можно ли получить данные за прошлые годы?**  
A: Да! Измените `startDate` и `endDate` в функциях.

**Q: Как сохранить данные?**  
A: Используйте `JSON.stringify(analysis)` и сохраните в файл.

---

## Поддержка

- Документация: `NASA_API_GUIDE.md`
- Примеры кода: `nasa-api-integration.js`
- NASA API: https://api.nasa.gov/

**Готово! Теперь у вас есть доступ ко всем NASA данным! 🛰️🌍**
