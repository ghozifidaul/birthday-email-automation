import { Cron } from 'croner';
import { userRepository, birthdaySentRepository } from '../repositories';
import birthdayCheck from '../utils/birthday-check';
import { sendBirthdayEmail } from './email';

const BATCH_SIZE = 100;

export async function birthdayCronJob() {
  const currentYear = new Date().getFullYear();
  let cursor: number | undefined;

  const sentUserIds = await birthdaySentRepository.findSentUserIdsByYear(currentYear);

  do {
    const { users } = await userRepository.findMany({
      limit: BATCH_SIZE,
      cursor,
    });

    if (users.length === 0) break;

    const emailPromises = users.map(async (user) => {
      const check = await birthdayCheck({
        user,
        alreadySentThisYear: sentUserIds.has(user.id),
      });

      if (check) {
        const fullName = `${user.first_name} ${user.last_name}`;
        const res = await sendBirthdayEmail({ email: user.email, fullName });

        return birthdaySentRepository.create({
          userId: user.id,
          year: currentYear,
          status: res.ok ? 'SENT' : 'FAILED',
        });
      }
      return null;
    });

    await Promise.allSettled(emailPromises);
    cursor = users[users.length - 1].id;
  } while (cursor);
}

new Cron('0 * * * *', async () => {
  await birthdayCronJob();
});
