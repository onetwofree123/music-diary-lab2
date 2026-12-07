# Music Diary API

NestJS REST API for the music diary. PostgreSQL stores the shared track catalog and each account's private diary, collection, and profile.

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
JWT_SECRET=generate-a-random-secret-at-least-32-bytes-long
```

Generate the JWT secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep both secrets private and do not commit `.env` to Git.

## Database migration

After creating the lab tables, apply the auth migration from this directory:

```powershell
psql -h localhost -p 5432 -U postgres -d music_diary -f .\src\database\migrations\001_auth.sql
```

Run the migration as the database/table owner (for example, `postgres`); the app role may not have DDL permissions. It creates the users table and adds owner columns to diary entries and collection items. Existing ownerless personal data is assigned to the first account registered after migration.

## Accounts

Registration is open-ended: users can create their own accounts. Passwords are stored as scrypt hashes. Diary entries, collection items, and profile are private to the authenticated user; the track catalog is shared. Access tokens are bearer tokens stored in the browser session and expire after eight hours.

For production deployment, use HTTPS and add protections such as rate limiting and account recovery before exposing public registration.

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
