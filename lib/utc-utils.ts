import { Doc } from '@/convex/_generated/dataModel';

type Event = Doc<"events">;

export const getUTCDayStart = (date: Date) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

export const isUTCToday = (date: Date) => {
  const today = getUTCDayStart(new Date());
  return getUTCDayStart(date).getTime() === today.getTime();
};

export const isUTCPastDay = (date: Date) => {
  const today = getUTCDayStart(new Date());
  return getUTCDayStart(date).getTime() < today.getTime();
};

export const pad = (n: number) => String(n % 24).padStart(2, '0');

export const isSlotInPast = (slotHour: number, date: Date) => {
  if (!isUTCToday(date)) return isUTCPastDay(date);
  return slotHour <= new Date().getUTCHours();
};

export const getActiveModifier = (hour: number, modifierEvents: Event[]): Event | null => {
  for (const ev of modifierEvents) {
    const evStartHour = new Date(ev.start).getUTCHours();
    const evEndHour = evStartHour + 2; // modifiers are 2h
    if (hour >= evStartHour && hour < evEndHour) {
      return ev;
    }
  }
  return null;
};
