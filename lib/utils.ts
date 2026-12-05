// Formats the calendar date as written, so "2025-12-31T23:30:00-08:00" stays
// December 31 instead of becoming January 1 in UTC.
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}

const plurals = new Intl.PluralRules("en-US");
const numbers = new Intl.NumberFormat("en-US");

// "1 project", "1,284 projects". The locale is fixed so the server and the
// browser render the same text.
export function count(n: number, one: string, other = `${one}s`) {
  return `${numbers.format(n)} ${plurals.select(n) === "one" ? one : other}`;
}
