import { prisma } from "../lib/prisma";
import birthdayCheck from "../utils/birthday-check";
import { sendBirthdayEmail } from "./email";

export async function birtdayCronJob() {
  const users = await prisma.user.findMany();

  for (const user of users) {
    const check = await birthdayCheck({ user });

    if (check) {
      const fullName = `${user.first_name} ${user.last_name}`;
      const res = await sendBirthdayEmail({ email: user.email, fullName });

      if (res.ok) {
        await prisma.birthdaySent.create({
          data: {
            userId: user.id,
            year: new Date().getFullYear(),
          },
        });
      }
    }
  }
}

birtdayCronJob();
