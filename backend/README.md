# Music Diary API

NestJS REST API for the music diary. Tracks, diary entries, and the personal collection are served by this backend.

## Run

```powershell
npm.cmd install
npm.cmd run start:dev
```

The API listens on `http://localhost:3000`; Swagger UI is available at `http://localhost:3000/api/docs`.
The in-memory tracks, entries, and collection reset when the backend restarts.

## Checks

```powershell
npm.cmd run build
npm.cmd run test
npm.cmd run test:e2e
```
