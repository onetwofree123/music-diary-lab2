# Music Diary

Учебное SPA-приложение музыкального дневника на React и TypeScript. Данные треков и записей дневника загружаются из локального mock REST API на JSON Server.

## Запуск

Требуется установленный Node.js и npm.

1. Открой терминал в папке проекта `music-diary-lab2` и установи зависимости:

   ```powershell
   npm.cmd install
   ```

2. Запусти mock API в первом терминале:

   ```powershell
   npm.cmd run api
   ```

   API доступно по адресу `http://localhost:3001`.

3. Во втором терминале, также из папки проекта, запусти клиент:

   ```powershell
   npm.cmd run dev
   ```

   Vite выведет адрес приложения, обычно `http://localhost:5173`.

Оба сервера должны оставаться запущенными в отдельных терминалах. Остановка через `Ctrl+C`.

## Проверки и команды

```powershell
npm.cmd run build
npm.cmd run lint
```

Другие npm-скрипты: `dev`, `preview`, `api`.

## REST API

Данные JSON Server хранятся в `db.json`.

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/tracks` | Получить список треков |
| GET | `/tracks/:id` | Получить один трек |
| GET | `/entries` | Получить записи дневника |
| POST | `/entries` | Создать запись дневника |
| PUT | `/entries/:id` | Полностью обновить запись дневника |
| DELETE | `/entries/:id` | Удалить запись дневника |

Базовый адрес API по умолчанию — `http://localhost:3001`. Чтобы задать другой адрес, создай `.env.local` в корне проекта:

```text
VITE_API_URL=http://localhost:3001
```

## Основные маршруты приложения

- `/` — главная;
- `/tracks` — коллекция;
- `/tracks/:id` — детали трека;
- `/diary` — записи дневника;
- `/memories` — воспоминания;
- `/stats` — статистика;
- `/profile` — профиль.
