import { DateTime } from "luxon";

interface UserBday {
  date: Date;
  timezone: string;
}

export async function displayBdayOnUserLocal({ date, timezone }: UserBday) {
  const bdayConverted = DateTime.fromJSDate(date).setZone(timezone);
  return bdayConverted;
}
