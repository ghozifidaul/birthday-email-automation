import { Cron } from 'croner';
import { DateTime } from 'luxon';
import { userRepository, birthdaySentRepository } from '../repositories';
import { sendBirthdayEmail } from './email';

const RECOVERY_DAYS = Number(Bun.env.RECOVERY_WINDOW_DAYS) || 3;
const BATCH_SIZE = 100;

export async function recoveryCronJob(now?: DateTime) {
  const today = now || DateTime.now();
  const currentYear = today.year;

  const daysToCheck = Array.from(
    { length: RECOVERY_DAYS + 1 },
    (_, i) => today.minus({ days: i })
  );

  const sentUserIds = await birthdaySentRepository.findSentUserIdsByYear(currentYear);

  for (const date of daysToCheck) {
    const checkDay = date.day;
    const checkMonth = date.month;

    let cursor: number | undefined;

    do {
      const { users } = await userRepository.findMany({
        limit: BATCH_SIZE,
        cursor,
      });

      if (users.length === 0) break;

      const filteredUsers = users.filter((user) => {
        const userBdayInTz = DateTime.fromJSDate(user.birthday_date).setZone(user.timezone);
        return userBdayInTz.day === checkDay && userBdayInTz.month === checkMonth;
      });

      const emailPromises = filteredUsers
        .filter((user) => !sentUserIds.has(user.id))
        .map(async (user) => {
          const fullName = `${user.first_name} ${user.last_name}`;
          const res = await sendBirthdayEmail({
            email: user.email,
            fullName,
          });

          return birthdaySentRepository.create({
            userId: user.id,
            year: currentYear,
            status: res.ok ? 'SENT' : 'FAILED',
          });
        });

      await Promise.allSettled(emailPromises);
      cursor = users[users.length - 1].id;
    } while (cursor);
  }
}

new Cron('5 9 * * *', async () => {
  await recoveryCronJob();
});
