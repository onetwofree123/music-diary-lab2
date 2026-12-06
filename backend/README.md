# Music Diary API

NestJS REST API for the music diary. Tracks, diary entries, and the personal collection are stored in PostgreSQL. The profile is served separately by JSON Server.

## Requirements

- Node.js and npm
- A running PostgreSQL server
- The `music_diary` database with the lab schema and initial data

## Environment

Create a local `.env` file next to `package.json`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=music_diary_app
DB_PASSWORD=your-local-password
DB_NAME=music_diary
```

Keep the real password private. Do not commit `.env` to Git.

## Run

```powershell
npm.cmd install
npm.cmd run start:dev
```

The API listens on `http://localhost:3000` by default. Set `PORT` to use another port. Swagger UI is available at `/api/docs`.

## Checks

```powershell
npm.cmd run build
npm.cmd run lint
npm.cmd test
npm.cmd run test:e2e
```
