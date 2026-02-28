# Birthday Automation

A Hono-based API server that automatically sends birthday emails to users.

## Tech Stack

- **Runtime**: [Bun](https://bun.sh) - JavaScript runtime
- **Framework**: [Hono](https://hono.dev) - Web framework
- **Language**: TypeScript (strict mode)
- **Database**: Prisma with PostgreSQL

## Prerequisites

- [Bun](https://bun.sh) - Install via: `curl -fsSL https://bun.sh/install | bash`
- [PostgreSQL](https://www.postgresql.org) - Ensure PostgreSQL is running locally or use a cloud provider

## Quick Start

```sh
bun install
bun run dev
```

Open http://localhost:3000

## Folder Structure

```
src/
├── index.ts              # App entry point, registers routes and cron jobs
├── lib/prisma.ts        # Prisma client singleton
├── @types/              # TypeScript type definitions
├── repositories/        # Data access layer
│   ├── user-repository.ts          # User CRUD operations
│   └── birthday-sent-repository.ts # Tracks sent birthday messages
├── routes/              # API routes
│   └── user-routes.ts  # REST endpoints for user management
├── services/            # Business logic
│   ├── email.ts        # Email sending service
│   ├── birthday-cron.ts     # Checks daily for birthdays
│   └── recovery-cron.ts    # Recovers missed birthdays
└── utils/
    └── birthday-check.ts   # Determines if today is user's birthday
```

## How It Works

### Birthday Check Flow

1. **Birthday Cron** (`birthday-cron.ts`) runs hourly at minute 0
   - Fetches all users in batches of 100
   - Checks if today matches each user's birthday (accounting for timezone)
   - Skips users already sent this year (via `BirthdaySent` table)
   - Sends email via external API
   - Records each send attempt in `BirthdaySent` table

2. **Recovery Cron** (`recovery-cron.ts`) runs daily at 9:05 AM
   - Checks previous N days (default: 3, configurable via `RECOVERY_WINDOW_DAYS`)
   - Catches users whose birthday fell during downtime or missed cron runs
   - Respects already-sent status to prevent duplicates

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /users | List users (paginated, cursor-based) |
| POST | /users | Create new user |
| PUT | /users/:id | Update user |
| DELETE | /users/:id | Delete user |

### Database Schema

- **User**: Stores user info including birthday, timezone, email
- **BirthdaySent**: Tracks which users received birthday emails per year (unique constraint on `userId + year`)

## Avoiding Race Conditions & Duplicates

### Duplicate Prevention

1. **Pre-check Before Send**: Before sending, the system checks `BirthdaySent` table for existing `SENT` records for that user/year combination
2. **Unique Database Constraint**: `@@unique([userId, year])` on `BirthdaySent` ensures even if two processes run simultaneously, only one record can exist per user per year
3. **Optimistic Approach**: The cron loads all sent user IDs into memory (`Set<number>`) before processing, avoiding repeated DB queries

### Race Condition Handling

1. **Batched Processing**: Users are processed in batches of 100 with cursor-based pagination, ensuring predictable order
2. **Insert-Then-Record**: Each email send attempt results in a `BirthdaySent` record (either SENT or FAILED status)
3. **Promise.allSettled**: Uses `allSettled` instead of `all` to continue processing even if individual emails fail
4. **Recovery Cron**: Runs daily to catch any missed birthdays from failed cron runs or system downtime

## Scalability

### Horizontal Scaling

- **Stateless Design**: All state is in PostgreSQL, allowing multiple instances
- **Batched Processing**: Cursor-based pagination prevents memory issues with large user bases
- **Independent Jobs**: Birthday and recovery crons run independently

### Database Optimizations

- **Composite Index**: `@@index([birthday_date, timezone])` speeds up birthday queries
- **Unique Constraint**: Prevents duplicate records at DB level
- **Set-Based Lookups**: Loads sent user IDs once per batch, not per user

### Configuration

- `BATCH_SIZE`: Controls how many users are processed per iteration (default: 100)
- `RECOVERY_WINDOW_DAYS`: Days to look back for missed birthdays (default: 3)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `RECOVERY_WINDOW_DAYS` | Days to look back for recovery | 3 |

## Testing

```sh
bun test                 # Run all tests
bun test src/index.test  # Run single test file
bun test -t "name"       # Run test by name pattern
```
