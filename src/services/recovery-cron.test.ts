import { describe, it, expect, mock, beforeEach } from 'bun:test';

const mockUser = {
  id: 1,
  first_name: 'John',
  last_name: 'Doe',
  birthday_date: new Date('1990-03-01T00:00:00Z'),
  timezone: 'UTC',
  email: 'john@example.com',
  createdAt: new Date(),
};

describe('recoveryCronJob', () => {
  beforeEach(() => {
    mock.restore();
    delete Bun.env.CURRENT_DATE;
  });

  it('should send birthday email when birthday was missed', async () => {
    Bun.env.CURRENT_DATE = '2026-03-01';

    const mockSendEmail = mock(() => Promise.resolve({ ok: true }));
    const mockFindMany = mock(() => Promise.resolve([mockUser]));
    const mockFindFirst = mock(() => Promise.resolve(null));
    const mockCreate = mock(() => Promise.resolve({}));

    mock.module('./email', () => ({
      sendBirthdayEmail: mockSendEmail,
    }));

    mock.module('../lib/prisma', () => ({
      prisma: {
        user: { findMany: mockFindMany },
        birthdaySent: { findFirst: mockFindFirst, create: mockCreate },
      },
    }));

    const { recoveryCronJob } = await import('./recovery-cron');
    await recoveryCronJob();

    expect(mockSendEmail).toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalled();
  });

  it('should skip user when birthday already sent', async () => {
    Bun.env.CURRENT_DATE = '2026-03-01';

    const mockSendEmail = mock(() => Promise.resolve({ ok: true }));
    const mockFindMany = mock(() => Promise.resolve([mockUser]));
    const mockFindFirst = mock(() =>
      Promise.resolve({ id: 1, send_status: 'SENT' }),
    );

    mock.module('./email', () => ({
      sendBirthdayEmail: mockSendEmail,
    }));

    mock.module('../lib/prisma', () => ({
      prisma: {
        user: { findMany: mockFindMany },
        birthdaySent: { findFirst: mockFindFirst },
      },
    }));

    const { recoveryCronJob } = await import('./recovery-cron');
    await recoveryCronJob();

    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it('should record failed status when email fails', async () => {
    Bun.env.CURRENT_DATE = '2026-03-01';

    const mockSendEmail = mock(() => Promise.resolve({ ok: false }));
    const mockFindMany = mock(() => Promise.resolve([mockUser]));
    const mockFindFirst = mock(() => Promise.resolve(null));
    const mockCreate = mock(() => Promise.resolve({}));

    mock.module('./email', () => ({
      sendBirthdayEmail: mockSendEmail,
    }));

    mock.module('../lib/prisma', () => ({
      prisma: {
        user: { findMany: mockFindMany },
        birthdaySent: { findFirst: mockFindFirst, create: mockCreate },
      },
    }));

    const { recoveryCronJob } = await import('./recovery-cron');
    await recoveryCronJob();

    expect(mockSendEmail).toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalled();
  });
});
