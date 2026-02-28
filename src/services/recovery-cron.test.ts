import { describe, it, expect, mock, beforeEach } from 'bun:test';
import { DateTime } from 'luxon';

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
    const testDate = DateTime.fromISO('2026-03-01');

    const mockSendEmail = mock(() => Promise.resolve({ ok: true }));
    const mockCreate = mock(() => Promise.resolve({}));
    let callCount = 0;

    mock.module('./email', () => ({
      sendBirthdayEmail: mockSendEmail,
    }));

    mock.module('../lib/prisma', () => ({
      prisma: {
        user: {
          findMany: mock(() => {
            callCount++;
            if (callCount === 1) return Promise.resolve([mockUser]);
            return Promise.resolve([]);
          }),
        },
        birthdaySent: { findMany: mock(() => Promise.resolve([])), create: mockCreate },
      },
    }));

    const { recoveryCronJob } = await import('./recovery-cron');
    await recoveryCronJob(testDate);

    expect(mockSendEmail).toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalled();
  });

  it('should skip user when birthday already sent', async () => {
    const testDate = DateTime.fromISO('2026-03-01');

    const mockSendEmail = mock(() => Promise.resolve({ ok: true }));
    let callCount = 0;

    mock.module('./email', () => ({
      sendBirthdayEmail: mockSendEmail,
    }));

    mock.module('../lib/prisma', () => ({
      prisma: {
        user: {
          findMany: mock(() => {
            callCount++;
            if (callCount === 1) return Promise.resolve([mockUser]);
            return Promise.resolve([]);
          }),
        },
        birthdaySent: { 
          findMany: mock(() => Promise.resolve([{ userId: 1 }])),
        },
      },
    }));

    const { recoveryCronJob } = await import('./recovery-cron');
    await recoveryCronJob(testDate);

    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it('should record failed status when email fails', async () => {
    const testDate = DateTime.fromISO('2026-03-01');

    const mockSendEmail = mock(() => Promise.resolve({ ok: false }));
    const mockCreate = mock(() => Promise.resolve({}));
    let callCount = 0;

    mock.module('./email', () => ({
      sendBirthdayEmail: mockSendEmail,
    }));

    mock.module('../lib/prisma', () => ({
      prisma: {
        user: {
          findMany: mock(() => {
            callCount++;
            if (callCount === 1) return Promise.resolve([mockUser]);
            return Promise.resolve([]);
          }),
        },
        birthdaySent: { findMany: mock(() => Promise.resolve([])), create: mockCreate },
      },
    }));

    const { recoveryCronJob } = await import('./recovery-cron');
    await recoveryCronJob(testDate);

    expect(mockSendEmail).toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalled();
  });
});
