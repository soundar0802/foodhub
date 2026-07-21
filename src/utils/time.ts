export type DayKey = 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

export interface DayHours {
  open: string;
  close: string;
}

export type WeeklyHours = Record<DayKey, DayHours>;

export interface OpenStatus {
  isOpen: boolean;
  today: DayHours;
}

const DAY_KEYS_BY_INDEX: DayKey[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

const RESTAURANT_TIME_ZONE = 'Europe/London';

/**
 * A Date whose Y/M/D/H/M/S getters match the current wall-clock time in the
 * restaurant's timezone (Europe/London), regardless of the device's own
 * timezone. Only use the component getters (getHours, getDay, ...) — its
 * underlying UTC timestamp is meaningless.
 */
export function getUkNow(reference: Date = new Date()): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: RESTAURANT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(reference);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '0';
  let hour = parseInt(get('hour'), 10);
  if (hour === 24) hour = 0;

  return new Date(
    parseInt(get('year'), 10),
    parseInt(get('month'), 10) - 1,
    parseInt(get('day'), 10),
    hour,
    parseInt(get('minute'), 10),
    parseInt(get('second'), 10),
  );
}

export function getDayKey(date: Date): DayKey {
  return DAY_KEYS_BY_INDEX[date.getDay()];
}

export function getHoursForDate(weeklyHours: WeeklyHours, date: Date): DayHours {
  return weeklyHours[getDayKey(date)];
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

export function addMonths(base: Date, months: number): Date {
  const next = new Date(base);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseTimeToMinutes(time: string): number {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (!match) return 0;
  const [, hStr, mStr, period] = match;
  let hours = parseInt(hStr, 10) % 12;
  if (period.toUpperCase() === 'PM') hours += 12;
  return hours * 60 + parseInt(mStr, 10);
}

export function formatMinutesToTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours24 = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
}

export function buildTimeSlots(hours: DayHours, stepMinutes = 30): string[] {
  const start = parseTimeToMinutes(hours.open);
  let end = parseTimeToMinutes(hours.close);
  if (end <= start) end += 24 * 60;
  const slots: string[] = [];
  for (let t = start; t < end; t += stepMinutes) {
    slots.push(formatMinutesToTime(t));
  }
  return slots;
}

export function getOpenStatus(weeklyHours: WeeklyHours, now: Date = getUkNow()): OpenStatus {
  const today = getHoursForDate(weeklyHours, now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const openMin = parseTimeToMinutes(today.open);
  let closeMin = parseTimeToMinutes(today.close);
  if (closeMin <= openMin) closeMin += 24 * 60;
  const isOpen = nowMinutes >= openMin && nowMinutes < closeMin;
  return { isOpen, today };
}
