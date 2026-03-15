import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// 12.1 Topic Generation - Runs every 6 hours
crons.interval(
  "generate-pulse-topics",
  { hours: 6 },
  internal.events.generateNewCycle
);

// 12.2 Secret Modifier Reveal - Runs every 2 hours
crons.interval(
  "reveal-secret-modifier",
  { hours: 2 },
  internal.events.revealModifier
);

// 12.4 Session Cleanup - Runs every 15 minutes
crons.interval(
  "cleanup-stale-sessions",
  { minutes: 15 },
  internal.sessions.cleanup
);

export default crons;
