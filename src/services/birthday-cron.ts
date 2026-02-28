import { Cron } from 'croner';
import { prisma } from "../lib/prisma";
import birthdayCheck from "../utils/birthday-check";
import { sendBirthdayEmail } from "./email";

const BATCH_SIZE = 100;

export async function birthdayCronJob() {
  const currentYear = new Date().getFullYear();
  let cursor: number | undefined;

  const sentRecords = await prisma.birthdaySent.findMany({
    where: { year: currentYear, send_status: 'SENT' },
    select: { userId: true },
  });
  const sentUserIds = new Set(sentRecords.map(r => r.userId));

  do {
    const users = await prisma.user.findMany({
      take: BATCH_SIZE,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
    });

    if (users.length === 0) break;

    const emailPromises = users.map(async (user) => {
      const check = await birthdayCheck({ 
        user, 
        alreadySentThisYear: sentUserIds.has(user.id) 
      });

      if (check) {
        const fullName = `${user.first_name} ${user.last_name}`;
        const res = await sendBirthdayEmail({ email: user.email, fullName });

        return prisma.birthdaySent.create({
          data: {
            userId: user.id,
            year: currentYear,
            send_status: res.ok ? "SENT" : "FAILED",
          },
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
