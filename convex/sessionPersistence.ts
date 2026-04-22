import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const joinSession = mutation({
  args: {
    sessionId: v.id('sessions'),
    deviceId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) throw new Error('User not found');

    // Check if user is already in an active session
    if (user.activeSessionId && user.activeSessionId !== args.sessionId) {
      // User is switching sessions, leave the old one
      await leaveSessionInternal(ctx, user._id);
    }

    // Update user's active session and device
    await ctx.db.patch(user._id, {
      activeSessionId: args.sessionId,
      activeDeviceId: args.deviceId,
    });

    // Add user to session participants if not already there
    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error('Session not found');

    const existingParticipant = session.participants.find(p => p.userId === user._id);
    if (!existingParticipant) {
      await ctx.db.patch(args.sessionId, {
        participants: [...session.participants, {
          userId: user._id,
          speakingTime: 0,
        }],
      });
    }

    return { success: true };
  },
});

export const leaveSession = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) return { success: false };

    return await leaveSessionInternal(ctx, user._id);
  },
});

async function leaveSessionInternal(ctx: any, userId: any) {
  const user = await ctx.db.get(userId);
  if (!user) return { success: false };

  const activeSessionId = user.activeSessionId;
  if (!activeSessionId) return { success: true }; // Not in any session

  // Clear user's active session
  await ctx.db.patch(userId, {
    activeSessionId: undefined,
    activeDeviceId: undefined,
  });

  // Remove user from session participants
  const session = await ctx.db.get(activeSessionId);
  if (session) {
    const updatedParticipants = session.participants.filter((p: any) => p.userId !== userId);
    await ctx.db.patch(activeSessionId, {
      participants: updatedParticipants,
    });

    // If no more participants, end the session
    if (updatedParticipants.length === 0) {
      await ctx.db.patch(activeSessionId, {
        status: 'completed',
        endTime: Date.now(),
      });
    }
  }

  return { success: true };
}

export const getActiveSession = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user || !user.activeSessionId) return null;

    const session = await ctx.db.get(user.activeSessionId);
    if (!session || session.status !== 'active') return null;

    return {
      session,
      deviceId: user.activeDeviceId,
    };
  },
});

export const takeoverDevice = mutation({
  args: {
    sessionId: v.id('sessions'),
    newDeviceId: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user) throw new Error('User not found');

    if (user.activeSessionId !== args.sessionId) {
      throw new Error('User not in this session');
    }

    // Update device ID (this will trigger device takeover logic)
    await ctx.db.patch(user._id, {
      activeDeviceId: args.newDeviceId,
    });

    return { success: true, previousDeviceId: user.activeDeviceId };
  },
});
