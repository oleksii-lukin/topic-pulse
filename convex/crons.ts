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

export default crons;
