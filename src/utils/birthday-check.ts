import { DateTime } from "luxon";
import { User } from "../../generated/prisma/client";

interface BdayCheck {
  user: User;
  alreadySentThisYear?: boolean;
}

async function birthdayCheck({ user, alreadySentThisYear }: BdayCheck) {
  const today = DateTime.now().setZone(user.timezone);

  const bdayDate = DateTime.fromJSDate(user.birthday_date).setZone(
    user.timezone,
  );

  if (
    today.hour >= 9 &&
    today.hour < 10 &&
    bdayDate.day === today.day &&
    bdayDate.month === today.month &&
    !alreadySentThisYear
  ) {
    return true;
  }

  return false;
}

export default birthdayCheck;
