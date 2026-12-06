# Music Diary

Учебное SPA-приложение музыкального дневника на React и TypeScript. Каталог треков, записи дневника и личная коллекция обслуживаются NestJS REST API; профиль пока использует JSON Server.

## Карта проекта

```text
music-diary-lab2/
├── backend/                  # NestJS API и работа с PostgreSQL
│   ├── src/
│   │   ├── collection/       # API личной коллекции
│   │   ├── database/         # Подключение к PostgreSQL
│   │   ├── entries/          # API записей дневника и DTO
│   │   ├── tracks/           # API каталога треков
│   │   ├── app.module.ts     # Подключение модулей приложения
│   │   └── main.ts           # Запуск API, валидация и Swagger
│   ├── test/                 # E2E-тесты backend
│   └── .env                  # Локальные настройки БД, не добавлять в Git
├── frontend/                 # React-приложение и JSON Server для профиля
│   ├── public/
│   │   └── assets/images/    # Обложки треков и фото воспоминаний
│   ├── src/
│   │   ├── api/              # HTTP-запросы к backend и JSON Server
│   │   ├── components/       # Переиспользуемые UI-компоненты
│   │   ├── context/          # Общее состояние аудиоплеера
│   │   ├── hooks/            # Загрузка данных и состояние страниц
│   │   ├── pages/            # Страницы приложения
│   │   ├── styles/           # Общие стили
│   │   ├── types/            # TypeScript-типы данных
│   │   ├── utils/            # Вспомогательные функции
│   │   ├── App.tsx           # Маршруты и композиция страниц
│   │   └── main.tsx          # Точка входа frontend
│   ├── db.json               # Данные профиля для JSON Server
│   ├── routes.json           # Маршрут /profile для JSON Server
│   ├── package.json          # Команды и зависимости frontend
│   ├── package-lock.json     # Зафиксированные версии frontend-зависимостей
│   ├── vite.config.ts        # Конфигурация Vite
│   └── tsconfig*.json        # Конфигурация TypeScript frontend
├── .gitignore
└── README.md                 # Запуск и обзор всего проекта
```

Внутри `backend/src` каждый модуль содержит связанные контроллер, сервис, DTO и типы. Внутри frontend папки разделены по назначению: страницы, компоненты, API, хуки, типы и утилиты.

## Запуск

Требуются Node.js, npm и запущенный PostgreSQL. Перед стартом backend создай базу `music_diary`, роль `music_diary_app` и таблицы по SQL-схеме лабораторной работы.

1. Открой терминал в папке `frontend` и установи frontend-зависимости:

   ```powershell
   cd frontend
   npm.cmd install
   ```

2. Установи backend-зависимости в отдельном терминале:

   ```powershell
   cd backend
   npm.cmd install
   ```

3. Создай файл `backend/.env` рядом с `backend/package.json`:

   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=music_diary_app
   DB_PASSWORD=укажи_свой_пароль
   DB_NAME=music_diary
   ```

   Не добавляй этот файл в Git и не публикуй пароль.

4. Запусти JSON Server из папки `frontend` в отдельном терминале:

   ```powershell
   cd frontend
   npm.cmd run api
   ```

   Он обслуживает профиль по адресу `http://localhost:3001`.

5. Запусти NestJS из папки `backend`:

   ```powershell
   npm.cmd run start:dev
   ```

   API доступно по адресу `http://localhost:3000`; Swagger UI — `http://localhost:3000/api/docs`.

6. Запусти frontend из папки `frontend`:

   ```powershell
   cd frontend
   npm.cmd run dev
   ```

   Vite выведет адрес приложения, обычно `http://localhost:5173`.

Frontend, NestJS и JSON Server должны оставаться запущенными в отдельных терминалах. JSON Server пока нужен только для профиля. Остановка через `Ctrl+C`.

## Проверки и команды

```powershell
cd frontend
npm.cmd run build
npm.cmd run lint
```

Backend-команды запускай из отдельного терминала в папке `backend`:

```powershell
npm.cmd run build
npm.cmd run lint
npm.cmd test
npm.cmd run test:e2e
```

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

Swagger UI доступен по адресу `http://localhost:3000/api/docs`. Треки, записи дневника и личная коллекция хранятся в PostgreSQL (база `music_diary`) и сохраняются после перезапуска backend. Профиль пока обслуживается JSON Server. Настройки PostgreSQL находятся в `backend/.env`; файл содержит пароль и не должен попадать в Git.

### JSON Server (`http://localhost:3001`)

Данные JSON Server хранятся в `frontend/db.json`. Файл `frontend/routes.json` задаёт rewrite для `/profile`, который обращается к ресурсу `/profiles/1`.

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/profile` | Получить профиль |
| PUT | `/profile` | Сохранить профиль |

Дневниковая запись хранит связь с треком через `trackId`; название и исполнитель берутся из каталога.

По умолчанию frontend обращается к NestJS на порту `3000`, а к JSON Server — на `3001`. Чтобы задать адреса API, создай `frontend/.env.local`:

```text
VITE_NEST_API_URL=http://localhost:3000
VITE_JSON_SERVER_URL=http://localhost:3001
```

Если запускаешь NestJS на другом порту, укажи этот же адрес в `VITE_NEST_API_URL`.

## Основные маршруты приложения

- `/` — главная;
- `/collection` — личная коллекция;
- `/tracks/:id` — детали трека;
- `/diary` — записи дневника;
- `/memories` — воспоминания;
- `/profile` — профиль.
