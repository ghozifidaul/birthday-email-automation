import { prisma } from '../lib/prisma';
import { User } from '../../generated/prisma/client';

interface FindManyOptions {
  limit?: number;
  cursor?: number;
  orderBy?: 'asc' | 'desc';
}

export const userRepository = {
  async findMany(options: FindManyOptions = {}): Promise<{
    users: User[];
    nextCursor: number | null;
  }> {
    const { limit = 50, cursor, orderBy = 'asc' } = options;

    const users = await prisma.user.findMany({
      take: limit,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      orderBy: { id: orderBy },
    });

    const nextCursor = users.length === limit ? users[users.length - 1].id : null;
    return { users, nextCursor };
  },

  async findById(id: number): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },

  async create(data: {
    firstName: string;
    lastName: string;
    birthday: Date;
    timezone: string;
    email: string;
    location?: string;
  }): Promise<User> {
    return prisma.user.create({
      data: {
        first_name: data.firstName,
        last_name: data.lastName,
        birthday_date: data.birthday,
        timezone: data.timezone,
        email: data.email,
        location: data.location,
      },
    });
  },

  async update(id: number, data: {
    firstName?: string;
    lastName?: string;
    birthday?: Date;
    timezone?: string;
    email?: string;
    location?: string;
  }): Promise<User> {
    const updateData: Record<string, unknown> = {};

    if (data.firstName) updateData.first_name = data.firstName;
    if (data.lastName) updateData.last_name = data.lastName;
    if (data.birthday) updateData.birthday_date = data.birthday;
    if (data.timezone) updateData.timezone = data.timezone;
    if (data.email) updateData.email = data.email;
    if (data.location !== undefined) updateData.location = data.location;

    return prisma.user.update({
      where: { id },
      data: updateData,
    });
  },

  async delete(id: number): Promise<void> {
    await prisma.user.delete({ where: { id } });
  },

  async count(): Promise<number> {
    return prisma.user.count();
  },
};
