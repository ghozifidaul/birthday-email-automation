# AGENTS.md

Guidelines for agentic coding agents working in this repository.

## Project Overview

- **Runtime**: Bun
- **Framework**: Hono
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

### Imports
- Use absolute imports (no relative `../../`)
- Order: external libraries, internal modules, types
- Named imports over default when possible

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
- 2 spaces for indentation, max line length 100
- Semicolons at statement end, single quotes for strings
- Trailing commas in multiline objects/arrays

### Error Handling
- Try-catch for operations that may throw
- Log errors with context using `console.error`
- Return proper HTTP error responses with appropriate status codes

## Hono Framework
```typescript
app.get('/users/:id', async (c) => {
  const id = c.req.param('id');
  const user = await getUser(id);
  return c.json(user);
});
```
- Use `c.text()`, `c.json()`, `c.html()` for responses
- Access params via `c.req.param()`, `c.req.query()`
- Access body via `c.req.json()` or `c.req.parseBody()`

## Repository Pattern
- Create repositories in `src/repositories/` directory
- Export repository as named object with methods
- Convert between camelCase (API) and snake_case (Prisma)

```typescript
export const userRepository = {
  async create(data: { firstName: string; birthday: Date }) {
    return prisma.user.create({
      data: {
        first_name: data.firstName,
        birthday_date: data.birthday,
      },
    });
  },
};
```

## Prisma
- Use singleton pattern for PrismaClient (see `src/lib/prisma.ts`)
- Prisma fields use snake_case in database
- Use `generated/prisma/client` for types

## Cron Jobs
- Use `croner` package for scheduled tasks
- Import at module level to register the job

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

## File Organization
```
src/
├── index.ts              # App entry point
├── index.test.ts        # Tests
├── lib/prisma.ts        # Prisma client singleton
├── services/            # Business logic (email, cron)
├── repositories/        # Data access layer
├── routes/              # API routes
├── utils/               # Helper functions
└── @types/              # TypeScript definitions
```

## Environment Variables
- Never commit secrets to version control
- Use `.env` for local development
- Access via `Bun.env.VARIABLE_NAME`
- Document required vars in `.env.example`

## Git Conventions
- Meaningful commit messages
- Atomic commits (one logical change)
- Feature branches for new features
- Run tests before committing
