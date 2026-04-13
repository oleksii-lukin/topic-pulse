import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./utils";

/**
 * Logic for managing holidays and weekends.
 */

// Public queries
export const list = query({
  args: { 
    from: v.optional(v.string()), // YYYY-MM-DD format
    to: v.optional(v.string()), // YYYY-MM-DD format
    type: v.optional(v.union(v.literal("holiday"), v.literal("weekend"))),
  },
  handler: async (ctx, args) => {
    let holidays;

    // Filter by type if specified
    if (args.type) {
      holidays = await ctx.db
        .query("holidays")
        .withIndex("by_type", (q) => q.eq("type", args.type!))
        .collect();
    } else {
      holidays = await ctx.db.query("holidays").collect();
    }

    const activeHolidays = holidays.filter(holiday => holiday.isActive);

    // Filter by date range if specified
    if (args.from || args.to) {
      return activeHolidays.filter(holiday => {
        if (args.from && holiday.date < args.from) return false;
        if (args.to && holiday.date > args.to) return false;
        return true;
      });
    }

    return activeHolidays;
  },
});

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const holidays = await ctx.db.query("holidays").collect();
    return holidays; // Return all holidays for debugging
  },
});

export const listRules = query({
  args: {},
  handler: async (ctx) => {
    const rules = await ctx.db.query("holidayRules").collect();
    return rules; // Return all holiday rules
  },
});

export const getByDate = query({
  args: { date: v.string() }, // YYYY-MM-DD format
  handler: async (ctx, args) => {
    const holidays = await ctx.db
      .query("holidays")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();
    
    // Return all active holidays for this date
    return holidays.filter(holiday => holiday.isActive);
  },
});

export const getById = query({
  args: { id: v.id("holidays") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Admin mutations
export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    image: v.optional(v.string()),
    date: v.string(), // YYYY-MM-DD format
    type: v.union(v.literal("holiday"), v.literal("weekend")),
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // Allow multiple holidays per date - no uniqueness check needed
    // Extract year from date for manual holidays
    const year = new Date(args.date).getFullYear();
    
    return await ctx.db.insert("holidays", {
      ...args,
      isActive: true,
      year: year,
      ruleId: undefined, // Manual holidays don't have ruleId
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("holidays"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    image: v.optional(v.string()),
    date: v.optional(v.string()),
    type: v.optional(v.union(v.literal("holiday"), v.literal("weekend"))),
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
    backgroundImage: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;

    const holiday = await ctx.db.get(id);
    if (!holiday) throw new Error("Holiday not found");

    // Allow multiple holidays per date - no date uniqueness check needed
    await ctx.db.patch(id, fields);
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("holidays") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    
    const holiday = await ctx.db.get(args.id);
    if (!holiday) throw new Error("Holiday not found");

    // Soft delete by setting isActive to false
    await ctx.db.patch(args.id, { isActive: false });
    return args.id;
  },
});

// Helper function to generate weekend entries for a month
export const generateWeekends = mutation({
  args: { 
    year: v.number(), 
    month: v.number(), // 1-12
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    backgroundColor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    
    const { year, month } = args;
    const lastDay = new Date(year, month, 0);
    
    const createdIds: string[] = [];
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month - 1, day);
      const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
      
      if (dayOfWeek === 0 || dayOfWeek === 6) { // Weekend
        const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        
        // Check if weekend already exists
        const existing = await ctx.db
          .query("holidays")
          .withIndex("by_date", (q) => q.eq("date", dateStr))
          .first();
        
        if (!existing) {
          const dayName = dayOfWeek === 0 ? "Sunday" : "Saturday";
          const createdId = await ctx.db.insert("holidays", {
            name: args.name || dayName,
            description: args.description || `Weekend - ${dayName}`,
            icon: args.icon || (dayOfWeek === 0 ? "sun" : "home"),
            date: dateStr,
            type: "weekend",
            color: args.color,
            backgroundColor: args.backgroundColor || "bg-blue-600/30",
            isActive: true,
            year: args.year,
            ruleId: undefined, // Weekends are manual, not rule-based
          });
          createdIds.push(createdId);
        }
      }
    }
    
    return createdIds;
  },
});

export const clearAll = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    
    const holidays = await ctx.db.query("holidays").collect();
    const deletedIds: string[] = [];
    
    for (const holiday of holidays) {
      // Full delete by removing the document
      await ctx.db.delete(holiday._id);
      deletedIds.push(holiday._id);
    }
    
    return {
      deleted: deletedIds.length,
      message: `All holidays cleared. Deleted ${deletedIds.length} holidays.`,
    };
  },
});
