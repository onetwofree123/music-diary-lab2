# Music Diary

Учебное SPA-приложение музыкального дневника на React и TypeScript. Каталог треков, записи дневника и личная коллекция обслуживаются NestJS REST API; профиль пока использует JSON Server.

## Запуск

Требуется установленный Node.js и npm.

1. Открой терминал в папке проекта `music-diary-lab2` и установи frontend-зависимости:

   ```powershell
   npm.cmd install
   ```

2. Установи backend-зависимости в отдельном терминале:

   ```powershell
   cd backend
   npm.cmd install
   ```

3. Запусти JSON Server из корня проекта в отдельном терминале:

   ```powershell
   npm.cmd run api
   ```

   Он обслуживает профиль по адресу `http://localhost:3001`.

4. Запусти NestJS из папки `backend`:

   ```powershell
   npm.cmd run start:dev
   ```

   API доступно по адресу `http://localhost:3000`; Swagger UI — `http://localhost:3000/api/docs`.

5. Запусти frontend из корня проекта:

   ```powershell
   npm.cmd run dev
   ```

   Vite выведет адрес приложения, обычно `http://localhost:5173`.

Frontend, NestJS и JSON Server должны оставаться запущенными в отдельных терминалах. JSON Server пока нужен только для профиля. Остановка через `Ctrl+C`.

## Проверки и команды

```powershell
npm.cmd run build
npm.cmd run lint
```

Другие npm-скрипты: `dev`, `preview`, `api`.

## REST API

### NestJS (`http://localhost:3000`)

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/tracks` | Получить список треков |
| GET | `/tracks/:id` | Получить один трек |
| POST | `/tracks` | Создать трек |
| GET | `/collection` | Получить личную коллекцию |
| POST | `/collection` | Добавить трек в коллекцию |
| DELETE | `/collection/:trackId` | Удалить трек из коллекции |
| GET | `/entries` | Получить записи дневника |
| GET | `/entries/:id` | Получить запись дневника |
| POST | `/entries` | Создать запись дневника |
| PATCH | `/entries/:id` | Обновить запись дневника |
| DELETE | `/entries/:id` | Удалить запись дневника |

Swagger UI доступен по адресу `http://localhost:3000/api/docs`. Треки, записи и коллекция хранятся в памяти backend и сбрасываются при его перезапуске; начальные данные загружаются при старте.

### JSON Server (`http://localhost:3001`)

Данные JSON Server хранятся в `db.json`. Файл `routes.json` задаёт rewrite для `/profile`, который обращается к ресурсу `/profiles/1`.

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/profile` | Получить профиль |
| PUT | `/profile` | Сохранить профиль |

Дневниковая запись хранит связь с треком через `trackId`; название и исполнитель берутся из каталога.

Чтобы задать адреса API, создай `.env.local` в корне проекта:

```text
VITE_NEST_API_URL=http://localhost:3000
VITE_JSON_SERVER_URL=http://localhost:3001
```

## Основные маршруты приложения

- `/` — главная;
- `/collection` — личная коллекция;
- `/tracks/:id` — детали трека;
- `/diary` — записи дневника;
- `/memories` — воспоминания;
- `/profile` — профиль.
