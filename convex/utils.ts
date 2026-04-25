import { Id } from "./_generated/dataModel";
import { QueryCtx, MutationCtx } from "./_generated/server";

/**
 * Enforces admin-only access for Convex functions.
 * Throws an error if the user is not authenticated or does not have the "admin" role.
 */
export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user || user.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  return user;
}

/**
 * Enforces moderator-or-admin access for Convex functions.
 * Throws an error if the user is not authenticated or does not have at least "moderator" role.
 */
export async function requireModerator(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user || (user.role !== "admin" && user.role !== "moderator")) {
    throw new Error("Forbidden: moderator or admin access required");
  }

  return user;
}

/**
 * Enforces event ownership or admin access for Convex functions.
 * Throws an error if the user is not authenticated, does not own the event, or is not an admin.
 */
export async function requireEventOwner(ctx: QueryCtx | MutationCtx, eventId: Id<"events">) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user) throw new Error("User not found");

  // Admins can access any event
  if (user.role === "admin") return user;

  // Check if user owns the event
  const event = await ctx.db.get(eventId);
  if (!event) throw new Error("Event not found");

  if (!event.ownerId || event.ownerId !== user._id) {
    throw new Error("Forbidden: event owner access required");
  }

  return user;
}
