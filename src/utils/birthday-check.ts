import { DateTime } from "luxon";
import { User } from "../../generated/prisma/client";
import { prisma } from "../lib/prisma";

interface BdayCheck {
  user: User;
}

async function birthdayCheck({ user }: BdayCheck) {
  // get today's date in user's timezone
  const today = DateTime.now().setZone(user.timezone);

  // get the user's birthday date in their timezone
  const bdayDate = DateTime.fromJSDate(user.birthday_date).setZone(
    user.timezone,
  );

  const checkBdaySendDB = await prisma.birthdaySent.findFirst({
    where: {
      userId: user.id,
      year: today.year,
      send_status: "SENT",
    },
  });

  /**
   * birthday message can only be sent between 9am and 10am in user's local time.
   */
  if (
    today.hour >= 9 &&
    today.hour < 10 &&
    bdayDate.day === today.day &&
    bdayDate.month === today.month &&
    !checkBdaySendDB
  ) {
    return true;
  }

  return false;
}

export default birthdayCheck;
