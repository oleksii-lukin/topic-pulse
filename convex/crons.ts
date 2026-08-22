import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// 12.1 Event Maintenance - Runs every minute
crons.interval(
  "event-maintenance",
  { minutes: 1 },
  internal.events.handleEventMaintenance
);

// 12.2 Session Cleanup - Runs every 15 minutes
crons.interval(
  "cleanup-stale-sessions",
  { minutes: 15 },
  internal.sessions.cleanup
);

// 12.3 Holiday Generation - Runs on the 1st of every month
crons.monthly(
  "generate-upcoming-holidays",
  { day: 1, hourUTC: 0, minuteUTC: 0 },
  internal.data.holidayGenerator.generateNextYear
);

// 12.4 Temporary Interest Cleanup - Runs daily
crons.daily(
  "cleanup-temporary-interests",
  { hourUTC: 2, minuteUTC: 0 }, // Run at 2 AM UTC
  internal.users.cleanupTemporaryInterests
);

// Queue matching - Runs every 10 seconds
crons.interval(
  "match-users",
  { seconds: 10 },
  internal.queue.matchUsers
);

// Bot Orchestrator - Runs every 5 minutes
crons.interval(
  "bot-orchestrator",
  { minutes: 5 },
  internal.botOrchestrator.botOrchestratorTick
);

export default crons;
