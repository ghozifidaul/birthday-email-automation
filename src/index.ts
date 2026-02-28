import { Hono } from 'hono';
import { prisma } from './lib/prisma';
import { startCronJob } from './lib/cron';
import { UserInput } from './@types/index';
import { convertToUTC } from './utils/date-utils';

const app = new Hono();

app.get('/', (c) => {
  return c.text('Hello Hono!');
});

app.get('/users', async (c) => {
  try {
    const users = await prisma.user.findMany();
    return c.json({ users }, 200);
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
    const date = convertToUTC(birthday, timezone);
    console.log(date);
    // const user = await prisma.user.create({
    //   data: {
    //     first_name: firstName,
    //     last_name: lastName,
    //     birthday_date: convertToUTC(birthday, timezone),
    //     timezone,
    //     email,
    //     location,
    //   }
    // });

    return c.json({ message: 'success' }, 201);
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
        birthday_date: convertToUTC(body.birthday, body.timezone),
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

startCronJob();
