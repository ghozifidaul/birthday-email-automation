import { Cron } from 'croner';
import { DateTime } from 'luxon';
import { prisma } from '../lib/prisma';
import { sendBirthdayEmail } from './email';

const RECOVERY_DAYS = Number(Bun.env.RECOVERY_WINDOW_DAYS) || 3;

// function getToday(): DateTime {
//   const envDate = Bun.env.CURRENT_DATE;
//   if (envDate) {
//     return DateTime.fromISO(envDate, { zone: 'UTC' });
//   }
//   return DateTime.now().toUTC();
// }

export async function recoveryCronJob() {
  const today = DateTime.now();
  const daysToCheck = Array.from(
    { length: RECOVERY_DAYS + 1 },
    (_, i) => today.minus({ days: i })
  );

  for (const date of daysToCheck) {
    const users = await prisma.user.findMany();
    const currentYear = date.year;

    for (const user of users) {
      const userBdayInTz = DateTime.fromJSDate(user.birthday_date).setZone(
        user.timezone,
      );
      const checkDateInTz = date.setZone(user.timezone);

      if (
        userBdayInTz.day === checkDateInTz.day &&
        userBdayInTz.month === checkDateInTz.month
      ) {
        const existingRecord = await prisma.birthdaySent.findFirst({
          where: {
            userId: user.id,
            year: currentYear,
            send_status: 'SENT',
          },
        });

        if (!existingRecord) {
          const fullName = `${user.first_name} ${user.last_name}`;
          const res = await sendBirthdayEmail({
            email: user.email,
            fullName,
          });

          await prisma.birthdaySent.create({
            data: {
              userId: user.id,
              year: currentYear,
              send_status: res.ok ? 'SENT' : 'FAILED',
            },
          });
        }
      }
    }
  }
}

new Cron('5 9 * * *', async () => {
  await recoveryCronJob();
});
