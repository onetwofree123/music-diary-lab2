# Music Diary

Учебное SPA-приложение музыкального дневника на React и TypeScript. NestJS REST API хранит данные в PostgreSQL, поддерживает регистрацию и вход; записи дневника, коллекция и профиль разделены по аккаунтам.

## Карта проекта

```text
music-diary-lab2/
├── backend/                  # NestJS API и работа с PostgreSQL
│   ├── src/
│   │   ├── collection/       # API личной коллекции
│   │   ├── auth/             # Регистрация, вход, токены и защита API
│   │   ├── database/         # Подключение, схема и миграции PostgreSQL
│   │   │   ├── schema.sql
│   │   │   ├── seed.sql
│   │   │   ├── init/
│   │   │   └── migrations/
│   │   ├── entries/          # API записей дневника и DTO
│   │   ├── profile/          # API профиля аккаунта
│   │   ├── tracks/           # API каталога треков
│   │   ├── app.module.ts     # Подключение модулей приложения
│   │   └── main.ts           # Запуск API, валидация и Swagger
│   ├── test/                 # E2E-тесты backend
│   ├── Dockerfile            # Образ NestJS API
│   └── .env                  # Локальные настройки БД и токенов, не добавлять в Git
├── frontend/                 # React-приложение
│   ├── Dockerfile            # Сборка React и Nginx
│   ├── nginx.conf            # Раздача SPA и проксирование API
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
├── postman/
│   └── Music-Diary-Lab5.postman_collection.json
├── docker-compose.yml        # Совместный запуск PostgreSQL, API и frontend
├── .env.example              # Шаблон переменных окружения без секретов
├── .gitignore
└── README.md                 # Запуск и обзор всего проекта
```

Внутри `backend/src` каждый модуль содержит связанные контроллер, сервис, DTO и типы. Внутри frontend папки разделены по назначению: страницы, компоненты, API, хуки, типы и утилиты.

## Локальный запуск через Docker Compose

Требуются Docker Desktop с Compose и Git.

1. В корне проекта создай `.env` из шаблона и замени пароли и JWT-секрет на случайные значения:

   ```powershell
   Copy-Item .env.example .env
   ```

   Для локальной работы можно сгенерировать секреты командами:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Используй разные значения для `DB_PASSWORD`, `POSTGRES_ADMIN_PASSWORD` и `JWT_SECRET`. Не публикуй `.env`.

2. Из корня проекта собери и запусти все сервисы:

   ```powershell
   docker compose up --build -d
   docker compose ps
   ```

   При первом запуске PostgreSQL создаст таблицы, добавит демонстрационный трек и применит миграцию авторизации. База хранится в Docker volume `postgres_data`; это отдельная база внутри Docker, она не изменяет существующий локальный PostgreSQL.

3. Открой frontend по адресу `http://localhost:8080`. Swagger доступен по `http://localhost:8080/api/docs`. Зарегистрируй тестовый аккаунт через приложение. Docker PostgreSQL доступен локально на порту `5433` для подключения pgAdmin; если порт занят, измени `POSTGRES_HOST_PORT` в `.env`.

4. Чтобы остановить сервисы, не удаляя данные:

   ```powershell
   docker compose down
   ```

   Для следующего запуска используй `docker compose up -d`. Не добавляй `-v` к `down`, если хочешь сохранить базу.

Compose настраивает frontend через Nginx reverse proxy: браузер обращается к API по тому же адресу, а Nginx передает запросы контейнеру backend. Для локального запуска `localhost:3000` не требуется.

## Ручной локальный запуск

Для разработки без Docker требуются Node.js, npm и запущенный PostgreSQL. Перед стартом backend создай базу `music_diary` и роль `music_diary_app`.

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

## Проверка API в Postman

Импортируй `postman/Music-Diary-Lab5.postman_collection.json`. Укажи email и пароль зарегистрированного тестового аккаунта в переменных коллекции, затем выполни запросы по порядку. В `02 - Get tracks` возьми существующий ID и укажи его в переменной `trackId`. Запрос входа сохранит токен автоматически, а создание записи — её ID. Коллекция проверяет успешные и ошибочные ответы, включая создание, получение, изменение и удаление записи. Не сохраняй реальные пароли или токены в экспортируемой коллекции.

## Публичное развертывание

Для демонстрации можно разместить backend и frontend на Render, а PostgreSQL — на любом доступном управляемом PostgreSQL-хостинге. Проверь условия бесплатного тарифа до создания ресурсов: планы и ограничения могут меняться. Не публикуй `.env`, пароли, токены или строку подключения.

1. Отправь актуальные изменения проекта в GitHub. Файл `.env` должен оставаться локальным и не попадать в коммит.
2. Создай PostgreSQL-базу. В её SQL Editor выполни по очереди `backend/src/database/schema.sql`, `backend/src/database/migrations/001_auth.sql` и `backend/src/database/seed.sql`.
3. Создай на Render Web Service из этого репозитория. Для backend укажи Docker runtime, корневую папку `backend` и Dockerfile `Dockerfile`. Добавь переменные `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` и `DB_NAME` из настроек базы; для внешней базы с TLS установи `DB_SSL=true`. Создай отдельный случайный `JWT_SECRET` длиной не менее 32 байт. Render задаёт `PORT` автоматически.
4. Дождись, пока backend запустится. Его Swagger будет доступен по адресу `https://<backend-url>/api/docs`.
5. Создай на Render Static Site из того же репозитория: корневая папка `frontend`, команда сборки `npm ci && npm run build`, папка публикации `dist`. Добавь переменную `VITE_NEST_API_URL` со значением `https://<backend-url>` без завершающего слеша. Настрой rewrite `/*` на `/index.html` со статусом `200`, чтобы работали маршруты SPA.
6. После деплоя открой frontend, зарегистрируй отдельный демонстрационный аккаунт и повтори проверки Postman, указав публичный адрес приложения как `baseUrl`.

Учётные данные локальной Docker-базы не переносятся в публичную базу. Free-сервисы могут засыпать или иметь ограничения по времени хранения данных; проверь их поведение и актуальные условия у выбранных провайдеров.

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
