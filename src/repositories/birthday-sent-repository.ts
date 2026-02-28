import { prisma } from '../lib/prisma';

export type SendStatus = 'SENT' | 'FAILED';

export const birthdaySentRepository = {
  async findSentUserIdsByYear(year: number): Promise<Set<number>> {
    const records = await prisma.birthdaySent.findMany({
      where: { year, send_status: 'SENT' },
      select: { userId: true },
    });
    return new Set(records.map((r) => r.userId));
  },

  async create(data: {
    userId: number;
    year: number;
    status: SendStatus;
  }): Promise<void> {
    await prisma.birthdaySent.create({
      data: {
        userId: data.userId,
        year: data.year,
        send_status: data.status,
      },
    });
  },

  async findByUserAndYear(userId: number, year: number) {
    return prisma.birthdaySent.findFirst({
      where: { userId, year, send_status: 'SENT' },
    });
  },
};
