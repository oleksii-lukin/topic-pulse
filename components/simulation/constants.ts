export interface CandidateProfile {
  name: string;
  bio: string;
  cefrLevel: string;
  eloRating: number;
  interests: string[];
  suggestedBehaviorRule: string;
  avatarSeed: string;
}

export const cronStateColors: Record<string, string> = {
  success: 'text-green-500 bg-green-500/10 border-green-500/30',
  failed: 'text-red-500 bg-red-500/10 border-red-500/30',
  inProgress: 'text-blue-500 bg-blue-500/10 border-blue-500/30 animate-pulse',
  pending: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
  canceled: 'text-muted-foreground bg-muted/50 border-muted',
};

export const actionTypeLabels: Record<string, { label: string; color: string }> = {
  enroll: { label: 'Enrolled', color: 'bg-blue-500/10 text-blue-600 border-blue-500/30' },
  unenroll: { label: 'Unenrolled', color: 'bg-orange-500/10 text-orange-600 border-orange-500/30' },
  queue_join: { label: 'Queue Joins', color: 'bg-purple-500/10 text-purple-600 border-purple-500/30' },
  queue_matched: { label: 'Queue Matched', color: 'bg-green-500/10 text-green-600 border-green-500/30' },
  event_registration: { label: 'Registrations', color: 'bg-teal-500/10 text-teal-600 border-teal-500/30' },
  session_created: { label: 'Sessions', color: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/30' },
  bot_online: { label: 'Went Online', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' },
  bot_offline: { label: 'Went Offline', color: 'bg-gray-500/10 text-gray-600 border-gray-500/30' },
  tick: { label: 'Ticks', color: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/30' },
  rule_executed: { label: 'Rules Exec', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30' },
  error: { label: 'Errors', color: 'bg-red-500/10 text-red-600 border-red-500/30' },
};

export const actionBadgeColors: Record<string, string> = {
  enroll: 'bg-blue-500/10 text-blue-600 border-blue-500/30',
  unenroll: 'bg-orange-500/10 text-orange-600 border-orange-500/30',
  queue_join: 'bg-purple-500/10 text-purple-600 border-purple-500/30',
  queue_leave: 'bg-purple-500/10 text-purple-600 border-purple-500/30',
  queue_matched: 'bg-green-500/10 text-green-600 border-green-500/30',
  event_registration: 'bg-teal-500/10 text-teal-600 border-teal-500/30',
  session_created: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/30',
  session_completed: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/30',
  bot_online: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
  bot_offline: 'bg-gray-500/10 text-gray-600 border-gray-500/30',
  tick: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/30',
  rule_executed: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30',
  run_start: 'bg-blue-500/10 text-blue-600 border-blue-500/30',
  run_stop: 'bg-red-500/10 text-red-600 border-red-500/30',
  run_reset: 'bg-red-500/10 text-red-600 border-red-500/30',
  error: 'bg-red-500/10 text-red-600 border-red-500/30',
};

export const allActionTypes = Object.keys(actionBadgeColors);
