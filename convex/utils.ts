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
    .withIndex("by_clerk_id", (q: any) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user || user.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  return user;
}
