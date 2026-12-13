# PostgreSQL backups

`backup-postgres.ps1` creates a compressed custom-format dump from the running
Docker PostgreSQL container. It checks PostgreSQL readiness and validates each
archive with `pg_restore --list` before counting it as a successful backup.

The scheduled task writes to `Documents\Music Diary Backups`, logs to
`backup.log`, and retains the latest 30 verified `.dump` files. It runs daily at
8:00 PM for the current Windows user. Docker Desktop must be running, and the
user must be logged in; the task is configured not to store account credentials.

To create a backup manually from the repository root:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\backup-postgres.ps1
```

To register the scheduled task on another Windows machine:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\register-backup-task.ps1
```

The archive contains PostgreSQL data only; it does not contain `.env`, Docker
images, or the database role passwords. Keep a separate copy of the project
configuration and test restores into a separate database before relying on a
backup for recovery. The default backup folder is on the same computer, so copy
it periodically to an external drive or a synchronized location for protection
against disk failure.
