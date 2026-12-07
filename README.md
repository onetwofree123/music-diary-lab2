# Music Diary

Учебное SPA-приложение музыкального дневника на React и TypeScript. NestJS REST API хранит данные в PostgreSQL, поддерживает регистрацию и вход; записи дневника, коллекция и профиль разделены по аккаунтам.

## Карта проекта

```text
music-diary-lab2/
├── backend/                  # NestJS API и работа с PostgreSQL
│   ├── src/
│   │   ├── collection/       # API личной коллекции
│   │   ├── auth/             # Регистрация, вход, токены и защита API
│   │   ├── database/         # Подключение и SQL-миграции PostgreSQL
│   │   ├── entries/          # API записей дневника и DTO
│   │   ├── profile/          # API профиля аккаунта
│   │   ├── tracks/           # API каталога треков
│   │   ├── app.module.ts     # Подключение модулей приложения
│   │   └── main.ts           # Запуск API, валидация и Swagger
│   ├── test/                 # E2E-тесты backend
│   └── .env                  # Локальные настройки БД и токенов, не добавлять в Git
├── frontend/                 # React-приложение
│   ├── public/
│   │   └── assets/images/    # Обложки треков и фото воспоминаний
│   ├── src/
│   │   ├── api/              # HTTP-запросы к backend и авторизация
│   │   ├── components/       # Переиспользуемые UI-компоненты
│   │   ├── context/          # Общее состояние аудиоплеера
│   │   ├── hooks/            # Загрузка данных и состояние страниц
│   │   ├── pages/            # Страницы приложения
│   │   ├── styles/           # Общие стили
│   │   ├── types/            # TypeScript-типы данных
│   │   ├── utils/            # Вспомогательные функции
│   │   ├── App.tsx           # Маршруты и композиция страниц
│   │   └── main.tsx          # Точка входа frontend
│   ├── db.json               # Архив старых данных JSON Server
│   ├── routes.json           # Старые маршруты JSON Server
│   ├── package.json          # Команды и зависимости frontend
│   ├── package-lock.json     # Зафиксированные версии frontend-зависимостей
│   ├── vite.config.ts        # Конфигурация Vite
│   └── tsconfig*.json        # Конфигурация TypeScript frontend
├── .gitignore
└── README.md                 # Запуск и обзор всего проекта
```

Внутри `backend/src` каждый модуль содержит связанные контроллер, сервис, DTO и типы. Внутри frontend папки разделены по назначению: страницы, компоненты, API, хуки, типы и утилиты.

## Запуск

Требуются Node.js, npm и запущенный PostgreSQL. Перед стартом backend создай базу `music_diary` и роль `music_diary_app`.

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
   JWT_SECRET=вставь_случайную_строку_не_короче_32_байт
   ```

   Секрет можно создать командой `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Не добавляй `.env` в Git и не публикуй пароль или JWT-секрет.

4. Создай базовые таблицы и примени миграцию авторизации из `backend`. Запусти команды от владельца БД/таблиц (например, `postgres`); миграция добавляет таблицу аккаунтов и владельца для личных данных:

   ```powershell
   psql -h localhost -p 5432 -U postgres -d music_diary -f .\src\database\schema.sql
   psql -h localhost -p 5432 -U postgres -d music_diary -f .\src\database\migrations\001_auth.sql
   ```

   Потребуется пароль роли `postgres`. Существующие записи и элементы коллекции без владельца будут переданы первому зарегистрированному аккаунту.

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

Frontend и NestJS должны оставаться запущенными в отдельных терминалах. JSON Server больше не нужен для работы приложения; файлы `frontend/db.json` и `frontend/routes.json` оставлены как архив старого профиля. Остановка через `Ctrl+C`.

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

Ручные SQL-запросы для лабораторной №4 находятся в `backend/src/database/queries.sql`. Выполняй запросы по одному в pgAdmin или `psql`; для `INSERT`, `UPDATE` и `DELETE` соблюдай порядок, указанный в файле. Эти три запроса используют временную запись с пометкой `LAB4_SQL_DEMO`.

## REST API

### NestJS (`http://localhost:3000`)

| Метод | Путь | Назначение |
|---|---|---|
| POST | `/auth/register` | Создать аккаунт; email и пароль |
| POST | `/auth/login` | Войти и получить access token |
| GET | `/auth/me` | Получить текущий аккаунт |
| GET | `/tracks` | Получить список треков |
| GET | `/tracks/:id` | Получить один трек |
| POST | `/tracks` | Создать трек (требуется вход) |
| GET | `/collection` | Получить личную коллекцию |
| POST | `/collection` | Добавить трек в коллекцию |
| DELETE | `/collection/:trackId` | Удалить трек из коллекции |
| GET | `/entries` | Получить записи дневника |
| GET | `/entries/:id` | Получить запись дневника |
| POST | `/entries` | Создать запись дневника |
| PATCH | `/entries/:id` | Обновить запись дневника |
| DELETE | `/entries/:id` | Удалить запись дневника |
| GET | `/profile` | Получить свой профиль |
| PATCH | `/profile` | Обновить свой профиль |

Кроме регистрации и входа, endpoints записей, коллекции и профиля требуют `Authorization: Bearer <token>`. Access token хранится в `sessionStorage` браузера и действует 8 часов. Каждый пользователь видит только собственные записи и коллекцию; каталог треков общий. Пароли хранятся в виде хешей scrypt. Swagger UI доступен по адресу `http://localhost:3000/api/docs`. Настройки PostgreSQL и JWT находятся в `backend/.env`; файл содержит секреты и не должен попадать в Git.

Дневниковая запись хранит связь с треком через `trackId`; название и исполнитель берутся из общего каталога.

По умолчанию frontend обращается к NestJS на порту `3000`. Чтобы задать адрес API, создай `frontend/.env.local`:

```text
VITE_NEST_API_URL=http://localhost:3000
```

Если запускаешь NestJS на другом порту, укажи этот же адрес в `VITE_NEST_API_URL`.

## Основные маршруты приложения

- `/` — главная;
- `/collection` — личная коллекция;
- `/tracks/:id` — детали трека;
- `/diary` — записи дневника;
- `/memories` — воспоминания;
- `/profile` — профиль.
