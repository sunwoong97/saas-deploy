type DateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

function getDateParts(date: Date, timeZone: string): DateParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const partEntries = formatter
    .formatToParts(date)
    .filter((part) => part.type !== "literal")
    .map((part) => [part.type, part.value] as const);

  const parts = Object.fromEntries(partEntries) as Record<string, string>;

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function getTimeZoneOffsetMilliseconds(date: Date, timeZone: string) {
  const parts = getDateParts(date, timeZone);
  const utcTimestamp = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );

  return utcTimestamp - date.getTime();
}

function getUtcInstantForLocalDateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string,
) {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  const offset = getTimeZoneOffsetMilliseconds(guess, timeZone);

  return new Date(guess.getTime() - offset);
}

export function getLocalDateKey(date: Date, timeZone: string) {
  const parts = getDateParts(date, timeZone);

  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function getCompactLocalDateKey(date: Date, timeZone: string) {
  return getLocalDateKey(date, timeZone).replaceAll("-", "");
}

export function isDateOnLocalDay(
  value: Date | string,
  targetDate: Date,
  timeZone: string,
) {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return getLocalDateKey(date, timeZone) === getLocalDateKey(targetDate, timeZone);
}

export function getUtcDateRangeForLocalDate(date: Date, timeZone: string) {
  const parts = getDateParts(date, timeZone);
  const start = getUtcInstantForLocalDateTime(
    parts.year,
    parts.month,
    parts.day,
    0,
    0,
    0,
    timeZone,
  );
  const nextLocalDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1));
  const end = getUtcInstantForLocalDateTime(
    nextLocalDate.getUTCFullYear(),
    nextLocalDate.getUTCMonth() + 1,
    nextLocalDate.getUTCDate(),
    0,
    0,
    0,
    timeZone,
  );

  return {
    start,
    end,
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  };
}

export function addMonthsToIsoTimestamp(timestamp: string, months: number) {
  const next = new Date(timestamp);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next.toISOString();
}
