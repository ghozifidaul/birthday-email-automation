import { Hono } from 'hono';
import './services/birthday-cron';
import './services/recovery-cron';
import { prisma } from './lib/prisma';
import { UserInput } from './@types/index';

const app = new Hono();

app.get('/', (c) => {
  return c.text('Hello Hono!');
});

app.get('/users', async (c) => {
  const limit = Math.min(Number(c.req.query('limit')) || 50, 100);
  const cursor = Number(c.req.query('cursor')) || undefined;

  try {
    const users = await prisma.user.findMany({
      take: limit,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      orderBy: { id: 'asc' },
    });

    const nextCursor = users.length === limit ? users[users.length - 1].id : null;

    return c.json({ users, nextCursor }, 200);
  } catch (error) {
    console.error('Failed to get users:', error);
    return c.json({ error: 'Failed to get users' }, 500);
  }
})

app.post('/user', async (c) => {
  const body = await c.req.json<UserInput>();
  const { firstName, lastName, birthday, timezone, email, location } = body;

  if (!firstName || !lastName || !birthday || !timezone || !email) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  try {
    const bdayDate = new Date(birthday);
    const user = await prisma.user.create({
      data: {
        first_name: firstName,
        last_name: lastName,
        birthday_date: bdayDate,
        timezone,
        email,
        location,
      }
    });

    return c.json({ message: 'success', user }, 201);
  } catch (error) {
    console.error('Failed to create user:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

app.delete('/user/:id', async (c) => {
  const id = Number(c.req.param('id'));

  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400);
  }

  try {
    await prisma.user.delete({
      where: { id },
    });

    return c.json({ message: 'success' }, 200);
  } catch (error) {
    console.error('Failed to delete user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

app.put('/user/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json<UserInput>();

  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400);
  }

  if (!body.firstName || !body.lastName || !body.birthday || !body.timezone || !body.email) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: {
        first_name: body.firstName,
        last_name: body.lastName,
        birthday_date: body.birthday,
        timezone: body.timezone,
        email: body.email,
        location: body.location,
      }
    });

    return c.json({ message: 'success', user }, 200);
  } catch (error) {
    console.error('Failed to update user:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

export default app
