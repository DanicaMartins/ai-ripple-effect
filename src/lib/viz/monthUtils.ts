export function monthToDate(month: string): Date {
  return new Date(`${month}-01T12:00:00`);
}

export function formatMonthLabel(month: string): string {
  const [y, mo] = month.split("-");
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${names[Number(mo) - 1]} ${y}`;
}

export function formatMonthShort(month: string): string {
  const [y, m] = month.split("-");
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${names[Number(m) - 1]} ${y.slice(2)}`;
}

export function monthInRange(
  month: string,
  range: { startMonth: string; endMonth: string } | null,
): boolean {
  if (!range) return true;
  return month >= range.startMonth && month <= range.endMonth;
}

export function nearestMonthFromX(
  months: string[],
  clientX: number,
  svgLeft: number,
  dateToX: (d: Date) => number,
  threshold = 48,
): string | null {
  const svgX = clientX - svgLeft;
  let closest: { month: string; dist: number } | null = null;
  for (const month of months) {
    const mx = dateToX(monthToDate(month));
    const dist = Math.abs(mx - svgX);
    if (!closest || dist < closest.dist) {
      closest = { month, dist };
    }
  }
  return closest && closest.dist < threshold ? closest.month : null;
}

export type BrushRange = {
  startMonth: string;
  endMonth: string;
} | null;
