export const MAIN_SLOTS = [
  { id: 'pulse-0', label: '00:00 – 06:00', startHour: 0, endHour: 6 },
  { id: 'pulse-1', label: '06:00 – 12:00', startHour: 6, endHour: 12 },
  { id: 'pulse-2', label: '12:00 – 18:00', startHour: 12, endHour: 18 },
  { id: 'pulse-3', label: '18:00 – 00:00', startHour: 18, endHour: 24 },
] as const;

export const MODIFIER_SLOTS = Array.from({ length: 12 }, (_, i) => {
  const hour = i * 2;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    id: `mod-${i}`,
    label: `${pad(hour)}:00`,
    hour,
    endHour: hour + 2,
  };
});

export const SESSION_DURATION_MIN = 30;
export const SESSIONS_PER_PULSE = (6 * 60) / SESSION_DURATION_MIN; // 12

// Bypass time restrictions for admin during debugging
// Set NEXT_PUBLIC_BYPASS_TIME_RESTRICTIONS=true in .env.local to enable
// TODO: remove env var and set to false before production deployment
export const BYPASS_TIME_RESTRICTIONS_FOR_ADMIN =
  process.env.NEXT_PUBLIC_BYPASS_TIME_RESTRICTIONS === 'true';
