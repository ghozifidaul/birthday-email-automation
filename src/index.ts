import { Hono } from 'hono';
import './services/birthday-cron';
import './services/recovery-cron';
import userRoutes from './routes/user-routes';

const app = new Hono();

app.get('/', (c) => {
  return c.text('Hello Hono!');
});

app.route('/users', userRoutes);

export default app;
