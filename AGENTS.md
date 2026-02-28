# AGENTS.md

Guidelines for agentic coding agents working in this repository.

## Project Overview

- **Runtime**: Bun
- **Framework**: Hono (Node.js web framework)
- **Language**: TypeScript (strict mode)
- **Database**: Prisma with PostgreSQL

## Build & Test Commands

```bash
bun run dev              # Run with hot reload
bun test                 # Run all tests
bun test src/index.test  # Run single test file
bun test -t "name"       # Run test by name pattern
bun test --watch         # Watch mode
bun test --coverage      # With coverage
tsc --noEmit             # TypeScript check
```

## Code Style

### TypeScript
- Use `strict: true` (enabled in tsconfig.json)
- Explicit return types for public functions
- Avoid `any`; use `unknown` when type is unknown
- Prefer interfaces over types for object shapes
- Use generics for reusable components

```typescript
interface User {
  id: string;
  name: string;
  birthDate: Date;
}

function getUserById(id: string): User | null { }
```

### Imports
- Use absolute imports (no relative `../../`)
- Order: external libraries, internal modules, types
- Named imports over default when possible

```typescript
import { Hono } from 'hono';
import { prisma } from './lib/prisma';
import { type UserInput } from './@types';
```

### Naming
| Element | Convention | Example |
|---------|------------|---------|
| Variables/Functions | camelCase | `getUserById` |
| Classes/Interfaces | PascalCase | `UserService` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_RETRIES` |
| Files | kebab-case | `user-service.ts` |
| Test files | `.test.ts` suffix | `user.service.test.ts` |
| Prisma fields | snake_case | `first_name`, `birthday_date` |

### Formatting
- 2 spaces for indentation
- Max line length: 100 characters
- Semicolons at statement end
- Single quotes for strings
- Trailing commas in multiline objects/arrays

### Error Handling
- Try-catch for sync operations that may throw
- `.catch()` for promise chains
- Create custom error classes for domain errors
- Log errors with context using `console.error`
- Return proper HTTP error responses

```typescript
class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

try {
  await riskyOperation();
} catch (error) {
  if (error instanceof ValidationError) {
    return c.json({ error: error.message }, 400);
  }
  console.error('Failed to:', error);
  return c.json({ error: 'Internal server error' }, 500);
}
```

## Hono Framework

```typescript
app.get('/users/:id', async (c) => {
  const id = c.req.param('id');
  const user = await getUser(id);
  return c.json(user);
});

app.post('/users', async (c) => {
  const body = await c.req.json<UserInput>();
  return c.json({ user }, 201);
});
```

- Use `c.text()`, `c.json()`, `c.html()` for responses
- Access params via `c.req.param()`, `c.req.query()`
- Access body via `c.req.json()` or `c.req.parseBody()`
- Use middleware for cross-cutting concerns
- Return status codes explicitly: `c.json(data, 200)`

## Prisma Patterns

- Use singleton pattern for PrismaClient (see `src/lib/prisma.ts`)
- Prisma fields use snake_case in database, convert to camelCase in types
- Always wrap Prisma calls in try-catch for error handling
- Use `.catch()` for promise-based Prisma operations

```typescript
import { prisma } from './lib/prisma';

async function getUser(id: number) {
  try {
    return await prisma.user.findUnique({ where: { id } });
  } catch (error) {
    console.error('Database error:', error);
    return null;
  }
}
```

## Cron & Scheduled Jobs

- Use `croner` package for scheduled tasks
- Export cron functions for testing
- Run cron jobs at module level for standalone scripts

```typescript
import { Cron } from 'croner';

const job = new Cron('0 9 * * *', async () => {
  await birthdayCronJob();
});
```

## Testing (bun:test)

```typescript
import { describe, it, expect, mock, beforeEach } from 'bun:test';

describe('GET /users', () => {
  beforeEach(() => mock.restore());

  it('should return users array', async () => {
    mock.module('./lib/prisma', () => ({
      prisma: { user: { findMany: mock(() => Promise.resolve([mockUser])) } },
    }));

    const app = await setupApp();
    const res = await app.request('/users');

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.users).toHaveLength(1);
  });
});
```

- Write tests for all business logic
- Use descriptive names: `should return user when valid id`
- Follow AAA: Arrange, Act, Assert
- Mock external dependencies with `mock.module()`
- Test both success and error cases

## File Organization

```
src/
├── index.ts          # App entry point
├── index.test.ts    # Tests
├── lib/             # Database & utilities
├── services/        # Business logic (email, cron)
├── utils/           # Helper functions
├── @types/          # TypeScript definitions
```

## Environment Variables

- Never commit secrets to version control
- Use `.env` for local development
- Document required vars in `.env.example`
- Access via `Bun.env.VARIABLE_NAME`

## Git Conventions

- Meaningful commit messages
- Atomic commits (one logical change)
- Feature branches for new features
- Run tests before committing
