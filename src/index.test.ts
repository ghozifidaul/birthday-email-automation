import { describe, it, expect, mock, beforeEach } from 'bun:test';

const mockUser = {
  id: 1,
  first_name: 'John',
  last_name: 'Doe',
  birthday_date: new Date('1990-01-15'),
  timezone: 'Asia/Jakarta',
  email: 'john@example.com',
  createdAt: new Date(),
};

let app: any;

const setupApp = async () => {
  const { default: appModule } = await import('./index');
  return appModule;
};

describe('GET /users', () => {
  beforeEach(() => {
    mock.restore();
  });

  it('should return users array', async () => {
    const mockFindMany = mock(() => Promise.resolve([mockUser]));

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          findMany: mockFindMany,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users');

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.users).toHaveLength(1);
    expect(data.users[0].id).toBe(1);
    expect(data.users[0].first_name).toBe('John');
  });

  it('should handle database errors', async () => {
    const mockFindMany = mock(() => Promise.reject(new Error('DB error')));
    const consoleSpy = mock(() => {});
    console.error = consoleSpy;

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          findMany: mockFindMany,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users');

    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('Failed to get users');
  });
});

describe('POST /users', () => {
  beforeEach(() => {
    mock.restore();
  });

  it('should create user with valid input', async () => {
    const mockCreate = mock(() => Promise.resolve(mockUser));

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          create: mockCreate,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        birthday: '1990-01-15',
        timezone: 'Asia/Jakarta',
        email: 'john@example.com',
      }),
    });

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.message).toBe('success');
    expect(data.user.id).toBe(1);
  });

  it('should return 400 with missing fields', async () => {
    const mockCreate = mock(() => Promise.resolve({}));

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          create: mockCreate,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
      }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Missing required fields');
  });

  it('should handle database errors', async () => {
    const mockCreate = mock(() => Promise.reject(new Error('DB error')));
    const consoleSpy = mock(() => {});
    console.error = consoleSpy;

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          create: mockCreate,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        birthday: '1990-01-15',
        timezone: 'Asia/Jakarta',
        email: 'john@example.com',
      }),
    });

    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('Failed to create user');
  });
});

describe('DELETE /users/:id', () => {
  beforeEach(() => {
    mock.restore();
  });

  it('should delete user with valid id', async () => {
    const mockDelete = mock(() => Promise.resolve(mockUser));

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          delete: mockDelete,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users/1', {
      method: 'DELETE',
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.message).toBe('success');
  });

  it('should return 400 with invalid id', async () => {
    const app = await setupApp();
    const res = await app.request('/users/abc', {
      method: 'DELETE',
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Invalid user ID');
  });

  it('should handle database errors', async () => {
    const mockDelete = mock(() => Promise.reject(new Error('DB error')));
    const consoleSpy = mock(() => {});
    console.error = consoleSpy;

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          delete: mockDelete,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users/1', {
      method: 'DELETE',
    });

    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('Failed to delete user');
  });
});

describe('PUT /users/:id', () => {
  beforeEach(() => {
    mock.restore();
  });

  it('should update user with valid input', async () => {
    const mockUpdate = mock(() => Promise.resolve(mockUser));

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          update: mockUpdate,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        birthday: '1990-01-15',
        timezone: 'Asia/Jakarta',
        email: 'john@example.com',
      }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.message).toBe('success');
    expect(data.user.id).toBe(1);
  });

  it('should return 400 with invalid id', async () => {
    const app = await setupApp();
    const res = await app.request('/users/abc', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        birthday: '1990-01-15',
        timezone: 'Asia/Jakarta',
        email: 'john@example.com',
      }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Invalid user ID');
  });

  it('should return 400 with missing fields', async () => {
    const app = await setupApp();
    const res = await app.request('/users/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
      }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe('Missing required fields');
  });

  it('should handle database errors', async () => {
    const mockUpdate = mock(() => Promise.reject(new Error('DB error')));
    const consoleSpy = mock(() => {});
    console.error = consoleSpy;

    mock.module('./lib/prisma', () => ({
      prisma: {
        user: {
          update: mockUpdate,
        },
      },
    }));

    const app = await setupApp();
    const res = await app.request('/users/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'John',
        lastName: 'Doe',
        birthday: '1990-01-15',
        timezone: 'Asia/Jakarta',
        email: 'john@example.com',
      }),
    });

    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBe('Failed to update user');
  });
});
