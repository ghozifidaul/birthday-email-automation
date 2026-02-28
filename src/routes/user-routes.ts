import { Hono } from 'hono';
import { userRepository } from '../repositories';
import { UserInput } from '../@types';

const app = new Hono();

app.get('/', async (c) => {
  const limit = Math.min(Number(c.req.query('limit')) || 50, 100);
  const cursor = Number(c.req.query('cursor')) || undefined;

  try {
    const { users, nextCursor } = await userRepository.findMany({ limit, cursor });
    return c.json({ users, nextCursor }, 200);
  } catch (error) {
    console.error('Failed to get users:', error);
    return c.json({ error: 'Failed to get users' }, 500);
  }
});

app.post('/', async (c) => {
  const body = await c.req.json<UserInput>();
  const { firstName, lastName, birthday, timezone, email, location } = body;

  if (!firstName || !lastName || !birthday || !timezone || !email) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  try {
    const bdayDate = new Date(birthday);
    const user = await userRepository.create({
      firstName,
      lastName,
      birthday: bdayDate,
      timezone,
      email,
      location,
    });

    return c.json({ message: 'success', user }, 201);
  } catch (error) {
    console.error('Failed to create user:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

app.delete('/:id', async (c) => {
  const id = Number(c.req.param('id'));

  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400);
  }

  try {
    await userRepository.delete(id);
    return c.json({ message: 'success' }, 200);
  } catch (error) {
    console.error('Failed to delete user:', error);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

app.put('/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const body = await c.req.json<UserInput>();

  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400);
  }

  if (!body.firstName || !body.lastName || !body.birthday || !body.timezone || !body.email) {
    return c.json({ error: 'Missing required fields' }, 400);
  }

  try {
    const user = await userRepository.update(id, {
      firstName: body.firstName,
      lastName: body.lastName,
      birthday: new Date(body.birthday),
      timezone: body.timezone,
      email: body.email,
      location: body.location,
    });

    return c.json({ message: 'success', user }, 200);
  } catch (error) {
    console.error('Failed to update user:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

export default app;
