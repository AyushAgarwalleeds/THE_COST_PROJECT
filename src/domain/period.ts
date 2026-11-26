// Adapted from DiceCodes, src/utils/period.js at a550d9e. See third-party/DiceCodes-MIT.txt.
export function monthRange(year: number, month: number) {
  if (
    !Number.isInteger(year) ||
    year < 1900 ||
    year > 2199 ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  )
    throw Error("Invalid report month.");
  const prefix = year + "-" + String(month).padStart(2, "0") + "-";
  return {
    from: prefix + "01",
    to:
      prefix +
      String(new Date(Date.UTC(year, month, 0)).getUTCDate()).padStart(2, "0"),
  };
}
