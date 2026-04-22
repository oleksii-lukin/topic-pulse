import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const sendSignal = mutation({
  args: {
    sessionId: v.id('sessions'),
    senderId: v.id('users'),
    receiverId: v.id('users'),
    type: v.string(),
    data: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    // Verify sender matches authenticated user
    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user || user._id !== args.senderId) {
      throw new Error('Unauthorized');
    }

    // Store the signal
    await ctx.db.insert('webrtcSignals', {
      sessionId: args.sessionId,
      senderId: args.senderId,
      receiverId: args.receiverId,
      type: args.type,
      data: args.data,
    });

    return { success: true };
  },
});

export const getSignals = query({
  args: {
    sessionId: v.id('sessions'),
    receiverId: v.id('users'),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    // Verify receiver matches authenticated user
    const user = await ctx.db
      .query('users')
      .withIndex('by_clerk_id', (q) => q.eq('clerkId', identity.subject))
      .unique();

    if (!user || user._id !== args.receiverId) {
      return [];
    }

    // Get signals for this user in this session
    const signals = await ctx.db
      .query('webrtcSignals')
      .withIndex('by_receiver', (q) => q.eq('receiverId', args.receiverId))
      .collect();

    // Filter by session and return
    return signals.filter(signal => signal.sessionId === args.sessionId);
  },
});

export const cleanupSignals = mutation({
  args: {
    sessionId: v.id('sessions'),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error('Not authenticated');

    // Clean up old signals for this session (older than 5 minutes)
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    
    const signals = await ctx.db
      .query('webrtcSignals')
      .withIndex('by_session', (q) => q.eq('sessionId', args.sessionId))
      .collect();

    for (const signal of signals) {
      const signalTime = (signal._creationTime as any) || Date.now();
      if (signalTime < fiveMinutesAgo) {
        await ctx.db.delete(signal._id);
      }
    }

    return { success: true };
  },
});
