import { DateTime } from "luxon";
import { User } from "../../generated/prisma/client";
import { prisma } from "../lib/prisma";

interface BdayCheck {
  user: User;
}

async function birthdayCheck({ user }: BdayCheck) {
  const today = DateTime.now().setZone(user.timezone);
  const bdayDate = DateTime.fromJSDate(user.birthday_date).setZone(user.timezone);

  const checkBdaySendDB = await prisma.birthdaySent.findFirst({
    where: {
      userId: user.id,
      year: today.year,
      send_status: "SENT",
    }
  });

  if (bdayDate.day === today.day && bdayDate.month === today.month && !checkBdaySendDB) {
    return true;
  }

  return false;
}

export default birthdayCheck;
